from fastapi import APIRouter
from pydantic import BaseModel
from typing import List

router = APIRouter(prefix="/reading-progress", tags=["Reading Progress"])

progress_data = [
    {"id": 1, "user": "Alex Johnson", "book": "Clean Code", "author": "Robert C. Martin", "total_pages": 300, "pages_read": 180, "status": "Reading", "notes": "Great insights on naming conventions."},
    {"id": 2, "user": "Alex Johnson", "book": "Design Patterns", "author": "Gang of Four", "total_pages": 340, "pages_read": 85, "status": "Reading", "notes": ""},
    {"id": 3, "user": "Alex Johnson", "book": "Introduction to Algorithms", "author": "Cormen et al.", "total_pages": 1292, "pages_read": 200, "status": "Reading", "notes": "Focusing on graph algorithms."},
]

class UpdateProgress(BaseModel):
    id: int
    pages_read: int

@router.get("/")
def get_progress():
    return progress_data

@router.post("/update")
def update_progress(req: UpdateProgress):
    for p in progress_data:
        if p["id"] == req.id:
            p["pages_read"] = min(req.pages_read, p["total_pages"])
            if p["pages_read"] >= p["total_pages"]:
                p["status"] = "Completed"
            return {"message": f"Progress updated for '{p['book']}'", "data": p}
    return {"error": "Record not found"}
