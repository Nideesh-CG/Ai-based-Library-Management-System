from fastapi import APIRouter
from typing import Dict, Any
from app.routers.books import BOOKS
from app.routers.borrow import borrow_records, reservations
from app.routers.users import USERS
from app.routers.fines import FINES

router = APIRouter(prefix="/analytics", tags=["Analytics"])

@router.get("/summary")
def get_dashboard_summary():
    active_borrows = len([r for r in borrow_records if r["status"] == "Borrowed"])
    overdue = len([r for r in borrow_records if r["status"] == "Overdue"])
    total_fines = sum(f["amount"] for f in FINES if f["status"] == "Unpaid")
    return {
        "total_books": len(BOOKS),
        "total_users": len(USERS),
        "active_borrowings": active_borrows,
        "overdue_books": overdue,
        "total_reservations": len([r for r in reservations if r["status"] == "Pending"]),
        "outstanding_fines": total_fines,
        "categories": list(set(b["category"] for b in BOOKS)),
    }

@router.get("/reports")
def get_reports():
    """Admin reports: borrowing by category, top borrowers, etc."""
    # Category breakdown
    category_counts = {}
    for b in BOOKS:
        cat = b["category"]
        category_counts[cat] = category_counts.get(cat, 0) + b["total_copies"]

    # Top borrowers
    borrower_counts = {}
    for r in borrow_records:
        borrower_counts[r["user"]] = borrower_counts.get(r["user"], 0) + 1
    top_borrowers = sorted(borrower_counts.items(), key=lambda x: x[1], reverse=True)[:5]

    # Role distribution
    role_counts = {}
    for u in USERS:
        role_counts[u["role"]] = role_counts.get(u["role"], 0) + 1

    return {
        "category_breakdown": category_counts,
        "top_borrowers": [{"user": u, "count": c} for u, c in top_borrowers],
        "role_distribution": role_counts,
        "total_transactions": len(borrow_records),
    }
