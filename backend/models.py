from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Float, Boolean
from sqlalchemy.orm import relationship
from database import Base
from datetime import datetime

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    password = Column(String)
    name = Column(String)
    role = Column(String, default="user")   # admin or user


class Book(Base):
    __tablename__ = "books"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    author = Column(String, nullable=False)
    genre = Column(String, nullable=True)
    isbn = Column(String, nullable=True)
    year = Column(Integer, nullable=True)
    total_copies = Column(Integer, default=1)
    available_copies = Column(Integer, default=1)
    serial_no = Column(String, nullable=True)
    category = Column(String, nullable=True)
    cost = Column(Float, nullable=True)
    procurement_date = Column(String, nullable=True)
    status = Column(String, default="Available")


class BorrowRecord(Base):
    __tablename__ = "borrow_records"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String, index=True)  # ✅ Changed from Integer to String
    book_id = Column(Integer, ForeignKey("books.id"))
    borrow_date = Column(DateTime)
    due_date = Column(DateTime)
    return_date = Column(DateTime, nullable=True)


class Membership(Base):
    __tablename__ = "memberships"

    id = Column(Integer, primary_key=True, index=True)
    membership_number = Column(String, unique=True, index=True)
    first_name = Column(String, nullable=False)
    last_name = Column(String, nullable=False)
    contact_name = Column(String, nullable=False)
    contact_address = Column(String, nullable=False)
    aadhar_card_no = Column(String, nullable=False)
    start_date = Column(String, nullable=False)
    end_date = Column(String, nullable=False)
    membership_type = Column(String, nullable=False)
    is_active = Column(Boolean, default=True)
    email = Column(String, nullable=True)


class Fine(Base):
    __tablename__ = "fines"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    book_name = Column(String, nullable=False)
    author = Column(String, nullable=False)
    serial_no = Column(String, nullable=False)
    issue_date = Column(String, nullable=False)
    return_date = Column(String, nullable=False)
    actual_return_date = Column(String, nullable=False)
    fine_calculated = Column(Float, nullable=False)
    fine_paid = Column(Boolean, default=False)
    remarks = Column(String, nullable=True)

    user = relationship("User")


class IssueRequest(Base):
    __tablename__ = "issue_requests"

    id = Column(Integer, primary_key=True, index=True)

    membership_id = Column(String, nullable=False)
    book_name = Column(String, nullable=False)

    # ✅ AUTO-FILLED DATE (THIS FIXES YOUR ERROR)
    requested_date = Column(
        DateTime,
        nullable=False,
        default=datetime.utcnow
    )

    fulfilled_date = Column(DateTime, nullable=True)

    status = Column(String, default="Pending")


class Movie(Base):
    __tablename__ = "movies"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    director = Column(String, nullable=True)
    genre = Column(String, nullable=True)
    year = Column(Integer, nullable=True)
    serial_no = Column(String, nullable=True)
    status = Column(String, default="Available")
    procurement_date = Column(String, nullable=True)