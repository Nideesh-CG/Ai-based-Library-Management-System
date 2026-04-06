from fastapi import APIRouter
from pydantic import BaseModel
from typing import List
import random

router = APIRouter(prefix="/seats", tags=["Smart Study Seats"])

# Generate 30 seats with random availability
seats = [{"id": i+1, "label": f"S{i+1}", "zone": "A" if i < 10 else "B" if i < 20 else "C", "occupied": random.choice([True, False])} for i in range(30)]

@router.get("/")
def get_seats():
    return seats

@router.post("/toggle/{seat_id}")
def toggle_seat(seat_id: int):
    for s in seats:
        if s["id"] == seat_id:
            s["occupied"] = not s["occupied"]
            return s
    return {"error": "Seat not found"}
