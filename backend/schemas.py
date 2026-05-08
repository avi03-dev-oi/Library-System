from pydantic import BaseModel
from datetime import datetime
from typing import Optional

# ------------ User Schemas ------------
class UserCreate(BaseModel):
    email: str
    password: str
    name: str

class UserLogin(BaseModel):
    email: str
    password: str

class UserResponse(BaseModel):
    id: int
    email: str
    name: str
    role: str

    class Config:
        from_attributes = True  # Updated from orm_mode

# ------------ Book Schemas ------------
class BookCreate(BaseModel):
    title: str
    author: str
    genre: Optional[str] = None
    isbn: Optional[str] = None
    year: Optional[int] = None
    total_copies: int
    serial_no: Optional[str] = None
    category: Optional[str] = None
    cost: Optional[float] = None
    procurement_date: Optional[str] = None

class BookUpdate(BaseModel):
    title: Optional[str] = None
    author: Optional[str] = None
    genre: Optional[str] = None
    isbn: Optional[str] = None
    year: Optional[int] = None
    total_copies: Optional[int] = None
    available_copies: Optional[int] = None
    status: Optional[str] = None

class BookResponse(BaseModel):
    id: int
    title: str
    author: str
    genre: Optional[str]
    isbn: Optional[str]
    year: Optional[int]
    total_copies: int
    available_copies: Optional[int] = 0  # Made optional with default
    serial_no: Optional[str]
    category: Optional[str]
    cost: Optional[float]
    procurement_date: Optional[str]
    status: Optional[str] = "Available"  # Made optional with default

    class Config:
        from_attributes = True  # Updated from orm_mode

# ------------ Borrow Record Schemas ------------
class BorrowRecordResponse(BaseModel):
    id: int
    user_id: str  # ✅ Changed to string to accept membership numbers
    book_id: int
    borrow_date: datetime
    due_date: datetime
    return_date: Optional[datetime]

    class Config:
        from_attributes = True

    class Config:
        from_attributes = True  # Updated from orm_mode

# ------------ Membership Schemas ------------
class MembershipCreate(BaseModel):
    first_name: str
    last_name: str
    contact_name: str
    contact_address: str
    aadhar_card_no: str
    start_date: str
    end_date: str
    membership_type: str

class MembershipUpdate(BaseModel):
    membership_number: str
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    extension_type: Optional[str] = None
    remove: Optional[bool] = False

class MembershipResponse(BaseModel):
    id: int
    membership_number: str
    first_name: str
    last_name: str
    contact_name: str
    contact_address: str
    aadhar_card_no: str
    start_date: str
    end_date: str
    membership_type: str
    is_active: bool

    class Config:
        from_attributes = True  # Updated from orm_mode

# ------------ Fine Schemas ------------
class FineCreate(BaseModel):
    book_name: str
    author: str
    serial_no: str
    issue_date: str
    return_date: str
    actual_return_date: str
    fine_calculated: float
    fine_paid: bool
    remarks: Optional[str] = None

class FineResponse(BaseModel):
    id: int
    user_id: int
    book_name: str
    author: str
    serial_no: str
    issue_date: str
    return_date: str
    actual_return_date: str
    fine_calculated: float
    fine_paid: bool
    remarks: Optional[str]
    
    class Config:
        from_attributes = True  # Updated from orm_mode

# ------------ Movie Schemas ------------
class MovieCreate(BaseModel):
    title: str
    director: Optional[str] = None
    genre: Optional[str] = None
    year: Optional[int] = None
    serial_no: Optional[str] = None
    procurement_date: Optional[str] = None

class MovieResponse(BaseModel):
    id: int
    title: str
    director: Optional[str]
    genre: Optional[str]
    year: Optional[int]
    serial_no: Optional[str]
    status: str
    procurement_date: Optional[str]

    class Config:
        from_attributes = True  # Updated from orm_mode

# ------------ Issue Request Schemas ------------
class IssueRequestCreate(BaseModel):
    book_name: str

class IssueRequestResponse(BaseModel):
    id: int
    membership_id: str
    book_name: str
    requested_date: str
    fulfilled_date: Optional[str]
    status: str

    class Config:
        from_attributes = True  # Updated from orm_mode