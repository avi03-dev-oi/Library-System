from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from typing import List

import models
import schemas
import auth
from database import get_db, engine

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Library Management System")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

security = HTTPBearer()

def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    token = credentials.credentials
    user_id = auth.verify_token(token)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user

# ============ AUTH ENDPOINTS ============
@app.post("/api/auth/register", response_model=schemas.UserResponse)
def register(user: schemas.UserCreate, db: Session = Depends(get_db)):
    exists = db.query(models.User).filter(models.User.email == user.email).first()
    if exists:
        raise HTTPException(status_code=400, detail="Email already registered")

    new_user = models.User(
        email=user.email,
        password=auth.hash_password(user.password),
        name=user.name,
        role="user"
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user

@app.post("/api/auth/login")
def login(user: schemas.UserLogin, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.email == user.email).first()
    if not db_user or not auth.verify_password(user.password, db_user.password):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    token = auth.create_token(db_user.id)
    return {
        "token": token,
        "user": {
            "id": db_user.id,
            "email": db_user.email,
            "name": db_user.name,
            "role": db_user.role
        }
    }

# ============ BOOKS ENDPOINTS ============
@app.get("/api/books", response_model=List[schemas.BookResponse])
def get_books(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    return db.query(models.Book).all()

@app.post("/api/books", response_model=schemas.BookResponse)
def create_book(book: schemas.BookCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")

    new_book = models.Book(
        title=book.title,
        author=book.author,
        genre=book.genre,
        isbn=book.isbn,
        year=book.year,
        total_copies=book.total_copies,
        available_copies=book.total_copies,
        serial_no=book.serial_no,
        category=book.category,
        cost=book.cost,
        procurement_date=book.procurement_date,
        status="Available"
    )
    db.add(new_book)
    db.commit()
    db.refresh(new_book)
    return new_book

@app.put("/api/books/{book_id}", response_model=schemas.BookResponse)
def update_book(book_id: int, book: schemas.BookUpdate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")

    db_book = db.query(models.Book).filter(models.Book.id == book_id).first()
    if not db_book:
        raise HTTPException(status_code=404, detail="Book not found")

    for key, value in book.dict(exclude_unset=True).items():
        setattr(db_book, key, value)

    db.commit()
    db.refresh(db_book)
    return db_book

@app.delete("/api/books/{book_id}")
def delete_book(book_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")

    book = db.query(models.Book).filter(models.Book.id == book_id).first()
    if not book:
        raise HTTPException(status_code=404, detail="Not found")

    db.delete(book)
    db.commit()
    return {"message": "Book deleted"}

# ============ BORROW/RETURN ENDPOINTS ============
@app.post("/api/borrow/{book_id}")
def borrow(book_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    book = db.query(models.Book).filter(models.Book.id == book_id).first()
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    if book.available_copies <= 0:
        raise HTTPException(status_code=400, detail="No copies available")

    borrow_record = models.BorrowRecord(
        user_id=current_user.id,
        book_id=book_id,
        borrow_date=datetime.utcnow(),
        due_date=datetime.utcnow() + timedelta(days=14)
    )
    book.available_copies -= 1
    db.add(borrow_record)
    db.commit()
    return {"message": "Book borrowed successfully"}

@app.post("/api/return/{book_id}")
def return_book(book_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    membership_no=db.query(models.Membership).filter(
        models.Membership.email==current_user.email
    ).first()
    record = db.query(models.BorrowRecord).filter(
        models.BorrowRecord.user_id == membership_no.membership_number,
        models.BorrowRecord.book_id == book_id,
        models.BorrowRecord.return_date == None
    ).first()

    if not record:
        raise HTTPException(status_code=404, detail="Not borrowed")

    book = db.query(models.Book).filter(models.Book.id == book_id).first()
    record.return_date = datetime.utcnow()
    book.available_copies += 1
    if book.status == "Not Available":
        book.status = "Available"
    if record.due_date < record.return_date:
        delay_days = (record.return_date - record.due_date).days
        fine_amount = delay_days * 5  # ₹5 per day
        fine = models.Fine(
            user_id=membership_no.membership_number,
            book_name=book.title,
            author=book.author,
            serial_no=book.serial_no,
            issue_date=record.borrow_date,
            return_date=record.due_date,
            actual_return_date=record.return_date,
            fine_calculated=fine_amount,
            fine_paid=False,
            remarks=f"Delayed by {delay_days} days"
        )
        db.add(fine)
    db.commit()
    return {"message": "Returned successfully"}

@app.get("/api/history")
def history(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    """
    Get borrow history. Handles both integer user_ids and string membership_ids.
    """
    if current_user.role == "admin":
        records = db.query(models.BorrowRecord).all()
    else:
        # Match by either user ID or membership number
        records = db.query(models.BorrowRecord).filter(
            (models.BorrowRecord.user_id == str(current_user.id)) |
            (models.BorrowRecord.user_id == current_user.id)
        ).all()
    
    # Convert all to consistent string format
    result = []
    for record in records:
        result.append({
            "id": record.id,
            "user_id": str(record.user_id),  # Convert everything to string
            "book_id": record.book_id,
            "borrow_date": record.borrow_date.isoformat(),
            "due_date": record.due_date.isoformat(),
            "return_date": record.return_date.isoformat() if record.return_date else None
        })
    
    return result

@app.get("/api/borrowed")
def get_borrowed(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    membership = db.query(models.Membership).filter(
        models.Membership.email == current_user.email
    ).first()

    if not membership:
        raise HTTPException(status_code=404, detail="Membership not found")

    records = (
        db.query(models.BorrowRecord, models.Book)
        .join(models.Book, models.Book.id == models.BorrowRecord.book_id)
        .filter(
            models.BorrowRecord.user_id == membership.membership_number,
            models.BorrowRecord.return_date == None
        )
        .all()
    )

    result = []
    for record, book in records:
        result.append({
            "id": record.id,
            "user_id": record.user_id,
            "book_id": book.id,
            "book_title": book.title,
            "borrow_date": record.borrow_date.isoformat(),
            "due_date": record.due_date.isoformat(),
            "return_date": None
        })

    return result

# ============ MEMBERSHIPS ENDPOINTS ============
@app.post("/api/memberships", response_model=schemas.MembershipResponse)
def create_membership(membership: schemas.MembershipCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")

    count = db.query(models.Membership).count()
    membership_number = f"MEM{count + 1:06d}"

    new_membership = models.Membership(
        membership_number=membership_number,
        first_name=membership.first_name,
        last_name=membership.last_name,
        contact_name=membership.contact_name,
        contact_address=membership.contact_address,
        aadhar_card_no=membership.aadhar_card_no,
        start_date=membership.start_date,
        end_date=membership.end_date,
        membership_type=membership.membership_type,
        is_active=True
    )
    db.add(new_membership)
    db.commit()
    db.refresh(new_membership)
    return new_membership

@app.get("/api/memberships", response_model=List[schemas.MembershipResponse])
def get_memberships(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")
    return db.query(models.Membership).all()

@app.put("/api/memberships/{membership_id}")
def update_membership(membership_id: int, membership: schemas.MembershipUpdate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")

    db_membership = db.query(models.Membership).filter(models.Membership.id == membership_id).first()
    if not db_membership:
        raise HTTPException(status_code=404, detail="Membership not found")

    if membership.remove:
        db_membership.is_active = False
    else:
        if membership.start_date:
            db_membership.start_date = membership.start_date
        if membership.end_date:
            db_membership.end_date = membership.end_date
        if membership.extension_type:
            db_membership.membership_type = membership.extension_type

    db.commit()
    db.refresh(db_membership)
    return db_membership

# ============ FINES ENDPOINTS ============
@app.post("/api/fines")
def create_fine(
    fine: schemas.FineCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    # 1. Get membership using logged-in user's email
    membership = db.query(models.Membership).filter(
        models.Membership.email == current_user.email
    ).first()

    if not membership:
        raise HTTPException(status_code=404, detail="Membership not found")

    membership_no = membership.membership_number  # VARCHAR user_id

    # 2. Fetch borrow record
    borrow = db.query(models.BorrowRecord).filter(
        models.BorrowRecord.user_id == membership_no,
        models.BorrowRecord.serial_no == fine.serial_no
    ).first()

    if not borrow:
        raise HTTPException(status_code=404, detail="Borrow record not found")

    # 3. Calculate fine (₹5 per day delay)
    due_date = datetime.fromisoformat(borrow.due_date)
    actual_return_date = datetime.fromisoformat(fine.actual_return_date)

    delay_days = (actual_return_date - due_date).days
    delay_days = max(delay_days, 0)

    fine_amount = delay_days * 5

    # 4. Create fine record
    new_fine = models.Fine(
        user_id=membership_no,
        book_name=fine.book_name,
        author=fine.author,
        serial_no=fine.serial_no,
        issue_date=borrow.borrow_date,
        return_date=borrow.due_date,
        actual_return_date=fine.actual_return_date,
        fine_calculated=fine_amount,
        fine_paid=False,
        remarks=f"Delayed by {delay_days} days" if delay_days > 0 else "Returned on time"
    )

    db.add(new_fine)

    # 5. Update borrow record as returned
    borrow.return_date = fine.actual_return_date

    db.commit()

    return {
        "message": "Fine recorded successfully",
        "delay_days": delay_days,
        "fine_amount": fine_amount
    }
@app.get("/api/fines")
def get_user_fines(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    # 1. Get membership via logged-in user's email
    membership = db.query(models.Membership).filter(
        models.Membership.email == current_user.email
    ).first()

    if not membership:
        raise HTTPException(status_code=404, detail="Membership not found")

    membership_no = membership.membership_number

    # 2. Fetch fines for this user
    fines = db.query(models.Fine).filter(
        models.Fine.user_id == membership_no
    ).all()

    # 3. Response formatting
    result = []
    for fine in fines:
        result.append({
            "id": fine.id,
            "user_id": fine.user_id,
            "book_name": fine.book_name,
            "author": fine.author,
            "serial_no": fine.serial_no,
            "issue_date": fine.issue_date,
            "return_date": fine.return_date,
            "actual_return_date": fine.actual_return_date,
            "fine_calculated": fine.fine_calculated,
            "fine_paid": fine.fine_paid,
            "remarks": fine.remarks
        })

    return result

@app.get("/api/fines", response_model=List[schemas.FineResponse])
def get_fines(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    if current_user.role == "admin":
        return db.query(models.Fine).all()
    return db.query(models.Fine).filter(models.Fine.user_id == current_user.id).all()

# ============ MOVIES ENDPOINTS ============
@app.post("/api/movies", response_model=schemas.MovieResponse)
def create_movie(movie: schemas.MovieCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")

    new_movie = models.Movie(**movie.dict())
    db.add(new_movie)
    db.commit()
    db.refresh(new_movie)
    return new_movie

@app.get("/api/movies", response_model=List[schemas.MovieResponse])
def get_movies(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    return db.query(models.Movie).all()

# ============ ISSUE REQUESTS ENDPOINTS ============
@app.post("/api/issue-requests")
def create_issue_request(request: schemas.IssueRequestCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    new_request = models.IssueRequest(
        membership_id=request.membership_id,
        book_name=request.book_name,
        requested_date=datetime.utcnow().strftime("%Y-%m-%d"),
        status="pending"
    )
    db.add(new_request)
    db.commit()
    return {"message": "Issue request created successfully"}

@app.get("/api/issue-requests", response_model=List[schemas.IssueRequestResponse])
def get_issue_requests(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")
    
    records = db.query(models.IssueRequest).all()
    
    # Convert datetime to string if needed
    result = []
    for record in records:
        record_dict = {
            "id": record.id,
            "membership_id": record.membership_id,
            "book_name": record.book_name,
            "requested_date": record.requested_date.strftime("%Y-%m-%d") if isinstance(record.requested_date, datetime) else record.requested_date,
            "fulfilled_date": record.fulfilled_date,
            "status": record.status
        }
        result.append(schemas.IssueRequestResponse(**record_dict))
    
    return result

# ============ REPORTS ENDPOINTS ============
@app.get("/api/reports/overdue")
def get_overdue_returns(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")
    
    overdue = db.query(models.BorrowRecord).filter(
        models.BorrowRecord.return_date == None,
        models.BorrowRecord.due_date < datetime.utcnow()
    ).all()
    result = []
    for record in overdue:
        result.append({
            "id": record.id,
            "user_id": record.user_id,
            "book_id": record.book_id,
            "borrow_date": record.borrow_date.isoformat(),
            "due_date": record.due_date.isoformat(),
            "return_date": record.return_date,
            "fine": ((datetime.utcnow() - record.due_date).days) * 5  # ₹5 per day
        })


    return result

@app.get("/api/reports/active-issues")
def get_active_issues(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")
    
    active = db.query(models.BorrowRecord).filter(
        models.BorrowRecord.return_date == None
    ).all()
    return active
@app.get("/api/public/books")
def public_books(db: Session = Depends(get_db)):
    """
    Returns a compact list of books and unique authors for front-end dropdowns.
    Example response:
    {
      "books": [{"id": 1, "bookName": "Harry Potter"}, ...],
      "authors": ["J.K. Rowling", "Paulo Coelho", ...]
    }
    """
    # Fetch all books (you can add filters later if needed)
    db_books = db.query(models.Book).all()

    # Compact representation for the UI
    books = [{"id": b.id, "bookName": b.title, "author": b.author} for b in db_books]

    # Unique authors (preserve order)
    seen = set()
    authors = []
    for b in db_books:
        if b.author and b.author not in seen:
            seen.add(b.author)
            authors.append(b.author)

    return {"books": books, "authors": authors}
@app.get("/api/public/search")
def search_books(q: str, db: Session = Depends(get_db)):
    """
    Live search: matches title OR author.
    """
    results = (
        db.query(models.Book)
        .filter(
            models.Book.title.ilike(f"%{q}%") |
            models.Book.author.ilike(f"%{q}%")
        )
        .all()
    )

    response = [
        {
            "id": b.id,
            "title": b.title,
            "author": b.author,
            "serial_no": b.serial_no,
            "available": b.available_copies > 0
        }
        for b in results
    ]

    return {"results": response}
@app.post("/api/issue-book")
def issue_book(membership_number: str, book_id: int, issue_date: str, return_date: str, remarks: str = "", db: Session = Depends(get_db)):

    # Convert strings to datetime
    issue_dt = datetime.strptime(issue_date, "%Y-%m-%d")
    return_dt = datetime.strptime(return_date, "%Y-%m-%d")


    # Fetch book
    book = db.query(models.Book).filter(models.Book.id == book_id).first()
    if not book:
        return {"error": "Book not found"}

    if book.available_copies <= 0:
        return {"error": "Book is not available"}

    # Create borrow record
    borrow = models.BorrowRecord(
        user_id=membership_number,
        book_id=book_id,
        borrow_date=issue_dt,
        due_date=return_dt,
        return_date=None
    )
    db.add(borrow)

    # Reduce availability
    book.available_copies -= 1
    #If no copies left, update status
    if book.available_copies == 0:
        book.status = "Not Available"
    db.commit()

    return {"message": "Book issued successfully", "record_id": borrow.id}

@app.get("/api/validate-user/{membership_number}")
def validate_user(membership_number: str, db: Session = Depends(get_db)):
    user = (
        db.query(models.Membership)
        .filter(models.Membership.membership_number == membership_number)
        .first()
    )

    if not user:
        raise HTTPException(status_code=404, detail="Invalid Membership Number")

    return {
        "valid": True,
        "name": f"{user.first_name} {user.last_name}"
    }
@app.get("/api/public/search")
def search_books(q: str, db: Session = Depends(get_db)):
    results = (
        db.query(models.Book)
        .filter(
            models.Book.title.ilike(f"%{q}%") |
            models.Book.author.ilike(f"%{q}%")
        )
        .all()
    )

    response = [
        {
            "id": b.id,
            "title": b.title,
            "author": b.author,
            "serial_no": b.serial_no,
            # ✅ Availability is now driven by STATUS
            "available": b.status == "Available"
        }
        for b in results
    ]

    return {"results": response}

@app.get("/api/MembershipRequests")
async def get_membership_requests(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")

    # Fetch pending membership requests (is_active = False)
    requests = db.query(models.Membership)\
                 .filter(models.Membership.is_active == False)\
                 .all()

    return requests

@app.post("/api/approve-membership/{membership_id}")
async def approve_membership(membership_id: int, db: Session = Depends(get_db),
                                current_user: models.User = Depends(get_current_user)):
        if current_user.role != "admin":
            raise HTTPException(status_code=403, detail="Not authorized")
        membership = db.query(models.Membership).filter(models.Membership.id == membership_id).first()
        if not membership:
            raise HTTPException(status_code=404, detail="Membership not found")
        membership.is_active = True
        db.commit()
        return HTTPException(status_code=200, detail="Membership approved successfully")

@app.post("/api/reject-membership/{membership_id}")
async def reject_membership(membership_id: int, db: Session = Depends(get_db),
                                current_user: models.User = Depends(get_current_user)):
        if current_user.role != "admin":
            raise HTTPException(status_code=403, detail="Not authorized")
        membership = await db.query(models.Membership).filter(models.Membership.id == membership_id).first()
        if not membership:
            raise HTTPException(status_code=404, detail="Membership not found")
        db.delete(membership)
        db.commit()
        return HTTPException(status_code=200, detail="Membership rejected and deleted successfully")
@app.post("/api/sendmembershiprequest")
#membership request from user side, if not user then 404, entered email will be from User model. get email from current_user get current_user from token
async def send_membership_request(membership: schemas.MembershipCreate, db: Session = Depends(get_db),
                            current_user: models.User = Depends(get_current_user)):
    existing_membership = db.query(models.Membership).filter(
        models.Membership.email == current_user.email).first()
    if existing_membership:
        raise HTTPException(status_code=400, detail="Membership request already exists")
    membership_no= generate_membership_number(db)
    new_membership = models.Membership(
        membership_number=membership_no,
        first_name=membership.first_name,
        last_name=membership.last_name,
        contact_name=membership.contact_name,
        contact_address=membership.contact_address,
        aadhar_card_no=membership.aadhar_card_no,
        start_date=membership.start_date,
        end_date=membership.end_date,
        membership_type=membership.membership_type,
        is_active=False,  # Set to False until approved by admin
        email=current_user.email
    )
    db.add(new_membership)
    db.commit()
    db.refresh(new_membership)
    return {"message": "Membership request sent successfully"}

#check if membership request accepted or not
@app.get("/api/checkmembershipstatus")
def check_membership_status(db: Session = Depends(get_db),
                            current_user: models.User = Depends(get_current_user)):
    membership = db.query(models.Membership).filter(
        models.Membership.email == current_user.email).first()
    if not membership:
        raise HTTPException(status_code=404, detail="No membership request found")
    return {"is_active": membership.is_active}

#Now if membership exists user can do issue book request, add it to issue_requests table
@app.post("/api/issue-book-request")
def issue_book_request(
    data: schemas.IssueRequestCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    membership = db.query(models.Membership).filter(
        models.Membership.email == current_user.email,
        models.Membership.is_active == True
    ).first()

    if not membership:
        raise HTTPException(status_code=400, detail="No active membership found")

    new_request = models.IssueRequest(
        membership_id=membership.membership_number,
        book_name=data.book_name,
        status="Pending"
    )

    db.add(new_request)
    db.commit()

    return {"message": "Issue request submitted successfully"}

#issue request acception and store them into borrow records
@app.post("/api/approve-issue-request/{request_id}")
async def approve_issue_request(request_id: int, db: Session = Depends(get_db),
                                current_user: models.User = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")
    issue_request = await db.query(models.IssueRequest).filter(models.IssueRequest.id == request_id).first()
    if not issue_request:
        raise HTTPException(status_code=404, detail="Issue request not found")

    # Fetch the book by name
    book = await db.query(models.Book).filter(models.Book.title == issue_request.book_name).first()
    if not book or book.available_copies <= 0:
        raise HTTPException(status_code=400, detail="Book not available")

    # Create borrow record
    borrow_record = models.BorrowRecord(
        user_id=issue_request.membership_id,
        book_id=book.id,
        borrow_date=datetime.utcnow(),
        due_date=datetime.utcnow() + timedelta(days=14)
    )
    db.add(borrow_record)

    # Update book availability
    book.available_copies -= 1
    if book.available_copies == 0:
        book.status = "Not Available"

    # Update issue request status
    issue_request.status = "fulfilled"
    issue_request.fulfilled_date = datetime.utcnow().strftime("%Y-%m-%d")

    db.commit()
    return {"message": "Issue request approved and book issued successfully"}

def generate_membership_number(db: Session) -> str:
    count = db.query(models.Membership).count()
    membership_number = f"MEM{count + 1:06d}"
    return membership_number

@app.get("/api/reports/overdue")
def get_overdue_returns(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")

    results = (
        db.query(
            models.Fine,
            models.Membership
        )
        .join(models.Membership, models.Membership.membership_number == models.Fine.user_id)
        .filter(
            models.Fine.fine_calculated > 0
        )
        .all()
    )

    response = []
    for fine, member in results:
        response.append({
            "member_name": f"{member.first_name} {member.last_name}",
            "membership_no": fine.user_id,
            "book_name": fine.book_name,
            "due_date": fine.return_date,
            "actual_return_date": fine.actual_return_date,
            "fine_amount": fine.fine_calculated,
            "fine_paid": fine.fine_paid
        })

    return response
@app.put("/api/fines/{fine_id}/pay")
def mark_fine_paid(
    fine_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin only")

    fine = db.query(models.Fine).filter(models.Fine.id == fine_id).first()
    if not fine:
        raise HTTPException(status_code=404, detail="Fine not found")

    fine.fine_paid = True
    db.commit()

    return {"message": "Fine marked as paid"}
@app.post("/api/issue-requests/{request_id}/{action}")
def handle_issue_request(
    request_id: int,
    action: str,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")

    req = db.query(models.IssueRequest).filter(
        models.IssueRequest.id == request_id
    ).first()

    if not req:
        raise HTTPException(status_code=404, detail="Issue request not found")

    if req.status != "pending":
        # ✅ RETURN — DO NOT RAISE
        return {
            "message": "Request already processed",
            "status": req.status
        }

    if action == "approve":
        req.status = "approved"
        req.fulfilled_date = datetime.utcnow().strftime("%Y-%m-%d")

    elif action == "reject":
        req.status = "rejected"
        req.fulfilled_date = datetime.utcnow().strftime("%Y-%m-%d")

    else:
        raise HTTPException(status_code=400, detail="Invalid action")

    db.commit()

    return {
        "message": f"Issue request {action}d successfully",
        "id": req.id,
        "status": req.status
    }
@app.get("/api/books/count")
def get_books_count(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")

    count = db.query(models.Book).count()
    return {"total_books": count}