from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List
from datetime import datetime, timedelta

router = APIRouter(prefix="/fines", tags=["Fines"])

# In-memory fines store
FINES = [
    {"id": 1, "user": "Lisa Wang", "book": "The Pragmatic Programmer", "amount": 7.00, "days_overdue": 14, "status": "Unpaid", "created": "2024-03-10"},
    {"id": 2, "user": "Alex Johnson", "book": "Design Patterns", "amount": 3.50, "days_overdue": 7, "status": "Paid", "created": "2024-02-28", "paid_date": "2024-03-05"},
    {"id": 3, "user": "Emily Davis", "book": "Atomic Habits", "amount": 5.00, "days_overdue": 10, "status": "Unpaid", "created": "2024-03-15"},
    {"id": 4, "user": "James Wilson", "book": "1984", "amount": 2.50, "days_overdue": 5, "status": "Waived", "created": "2024-02-20"},
]

class PayFineRequest(BaseModel):
    fine_id: int

@router.get("/")
def get_all_fines():
    return FINES

@router.get("/user/{user_name}")
def get_user_fines(user_name: str):
    return [f for f in FINES if f["user"].lower() == user_name.lower()]

@router.post("/pay")
def pay_fine(req: PayFineRequest):
    for f in FINES:
        if f["id"] == req.fine_id:
            if f["status"] == "Paid":
                return {"message": "Fine already paid", "fine": f}
            f["status"] = "Paid"
            f["paid_date"] = datetime.now().strftime("%Y-%m-%d")
            return {"message": f"Fine of ${f['amount']:.2f} paid successfully", "fine": f}
    raise HTTPException(status_code=404, detail="Fine not found")

@router.post("/waive")
def waive_fine(req: PayFineRequest):
    for f in FINES:
        if f["id"] == req.fine_id:
            f["status"] = "Waived"
            return {"message": "Fine waived", "fine": f}
    raise HTTPException(status_code=404, detail="Fine not found")

@router.get("/summary")
def fines_summary():
    total = sum(f["amount"] for f in FINES)
    paid = sum(f["amount"] for f in FINES if f["status"] == "Paid")
    unpaid = sum(f["amount"] for f in FINES if f["status"] == "Unpaid")
    waived = sum(f["amount"] for f in FINES if f["status"] == "Waived")
    return {"total_fines": total, "collected": paid, "outstanding": unpaid, "waived": waived, "count": len(FINES)}
