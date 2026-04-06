from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime, timedelta

router = APIRouter(prefix="/borrow", tags=["Borrow & Return"])

# In-memory store
borrow_records = [
    {"id": "BR-001", "user": "Alex Johnson", "book": "Clean Code", "borrow_date": "2024-03-01", "due_date": "2024-03-15", "status": "Borrowed"},
    {"id": "BR-002", "user": "Emily Davis", "book": "Design Patterns", "borrow_date": "2024-02-10", "due_date": "2024-02-24", "return_date": "2024-02-22", "status": "Returned"},
    {"id": "BR-003", "user": "Lisa Wang", "book": "The Pragmatic Programmer", "borrow_date": "2024-02-10", "due_date": "2024-02-24", "status": "Overdue"},
    {"id": "BR-004", "user": "Dr. Sarah Chen", "book": "Deep Learning", "borrow_date": "2024-03-05", "due_date": "2024-04-05", "status": "Borrowed"},
    {"id": "BR-005", "user": "Prof. Michael Brown", "book": "Introduction to Algorithms", "borrow_date": "2024-03-02", "due_date": "2024-04-02", "status": "Borrowed"},
]

reservations = [
    {"id": "RS-001", "user": "Alex Johnson", "book": "Atomic Habits", "reserved_date": "2024-03-15", "status": "Pending"},
    {"id": "RS-002", "user": "Emily Davis", "book": "Design Patterns", "reserved_date": "2024-03-10", "status": "Fulfilled"},
]

class BorrowRequest(BaseModel):
    user: str
    book: str

class ReturnRequest(BaseModel):
    borrow_id: str

class ReserveRequest(BaseModel):
    user: str
    book: str

@router.get("/records")
def get_borrow_records():
    return borrow_records

@router.post("/issue")
def issue_book(req: BorrowRequest):
    from app.routers.books import BOOKS
    from app.routers.users import POLICIES
    from app.routers.fines import FINES

    # Check book availability
    book_found = None
    for b in BOOKS:
        if b["title"].lower() == req.book.lower():
            book_found = b
            break
    if book_found and book_found["available_copies"] <= 0:
        raise HTTPException(status_code=400, detail=f'"{req.book}" is currently out of stock.')

    # Check borrow limit
    active_count = len([r for r in borrow_records if r["user"].lower() == req.user.lower() and r["status"] in ("Borrowed", "Overdue")])
    max_books = POLICIES.get("max_books_per_user", 5)
    if active_count >= max_books:
        raise HTTPException(status_code=400, detail=f"{req.user} has reached the borrow limit of {max_books} books.")

    # Check pending fines
    unpaid = [f for f in FINES if f["user"].lower() == req.user.lower() and f["status"] == "Unpaid"]
    if unpaid:
        total = sum(f["amount"] for f in unpaid)
        raise HTTPException(status_code=400, detail=f"{req.user} has ₹{total:.0f} in unpaid fines. Please clear fines before borrowing.")

    # Issue the book
    duration = POLICIES.get("borrow_duration_days", 14)
    record = {
        "id": f"BR-{len(borrow_records)+1:03d}",
        "user": req.user,
        "book": req.book,
        "borrow_date": datetime.now().strftime("%Y-%m-%d"),
        "due_date": (datetime.now() + timedelta(days=duration)).strftime("%Y-%m-%d"),
        "status": "Borrowed"
    }
    borrow_records.append(record)

    # Decrease available copies
    if book_found:
        book_found["available_copies"] = max(0, book_found["available_copies"] - 1)
        if book_found["available_copies"] == 0:
            book_found["status"] = "Unavailable"

    return {"message": f'"{req.book}" issued to {req.user}', "record": record}

@router.post("/return")
def return_book(req: ReturnRequest):
    from app.routers.books import BOOKS
    from app.routers.users import POLICIES
    from app.routers.fines import FINES

    for r in borrow_records:
        if r["id"] == req.borrow_id:
            return_date = datetime.now()
            r["status"] = "Returned"
            r["return_date"] = return_date.strftime("%Y-%m-%d")

            # Increase available copies
            for b in BOOKS:
                if b["title"].lower() == r["book"].lower():
                    b["available_copies"] = min(b["total_copies"], b["available_copies"] + 1)
                    b["status"] = "Available"
                    break

            # Auto-calculate fine if late
            due_date = datetime.strptime(r["due_date"], "%Y-%m-%d")
            if return_date > due_date:
                late_days = (return_date - due_date).days
                fine_rate = POLICIES.get("fine_per_day", 5.0)
                fine_amount = late_days * fine_rate
                fine = {
                    "id": max((f["id"] for f in FINES), default=0) + 1,
                    "user": r["user"],
                    "book": r["book"],
                    "amount": fine_amount,
                    "days_overdue": late_days,
                    "status": "Unpaid",
                    "created": return_date.strftime("%Y-%m-%d")
                }
                FINES.append(fine)
                return {"message": f"Book returned. Late by {late_days} days. Fine: ₹{fine_amount:.0f}", "record": r, "fine": fine}

            return {"message": "Book returned on time!", "record": r}
    raise HTTPException(status_code=404, detail="Borrow record not found")

@router.get("/reservations")
def get_reservations():
    return reservations

@router.post("/reserve")
def reserve_book(req: ReserveRequest):
    from app.routers.books import BOOKS

    # Check if book exists
    book_found = None
    for b in BOOKS:
        if b["title"].lower() == req.book.lower():
            book_found = b
            break
    if not book_found:
        raise HTTPException(status_code=404, detail="Book not found in catalog")

    # Check duplicate reservation
    for r in reservations:
        if r["user"].lower() == req.user.lower() and r["book"].lower() == req.book.lower() and r["status"] == "Pending":
            raise HTTPException(status_code=400, detail="You already have a pending reservation for this book.")

    reservation = {
        "id": f"RS-{len(reservations)+1:03d}",
        "user": req.user,
        "book": req.book,
        "reserved_date": datetime.now().strftime("%Y-%m-%d"),
        "status": "Pending"
    }
    reservations.append(reservation)
    return {"message": f'"{req.book}" reserved for {req.user}', "reservation": reservation}

@router.get("/history/{user_name}")
def get_user_history(user_name: str):
    records = [r for r in borrow_records if r["user"].lower() == user_name.lower()]
    res = [r for r in reservations if r["user"].lower() == user_name.lower()]
    return {"borrows": records, "reservations": res}
