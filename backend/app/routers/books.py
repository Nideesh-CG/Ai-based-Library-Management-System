from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional

router = APIRouter(prefix="/books", tags=["Books"])

# In-memory book catalog
BOOKS = [
    {"id": "1", "title": "Clean Code", "author": "Robert C. Martin", "isbn": "978-0132350884", "category": "Software Engineering", "total_copies": 6, "available_copies": 3, "status": "Available"},
    {"id": "2", "title": "The Pragmatic Programmer", "author": "David Thomas", "isbn": "978-0135957059", "category": "Software Engineering", "total_copies": 4, "available_copies": 1, "status": "Available"},
    {"id": "3", "title": "Design Patterns", "author": "Gang of Four", "isbn": "978-0201633610", "category": "Software Engineering", "total_copies": 3, "available_copies": 0, "status": "Unavailable"},
    {"id": "4", "title": "Dune", "author": "Frank Herbert", "isbn": "978-0441013593", "category": "Science Fiction", "total_copies": 5, "available_copies": 4, "status": "Available"},
    {"id": "5", "title": "1984", "author": "George Orwell", "isbn": "978-0451524935", "category": "Classic Literature", "total_copies": 5, "available_copies": 2, "status": "Available"},
    {"id": "6", "title": "Atomic Habits", "author": "James Clear", "isbn": "978-0735211292", "category": "Self-Help", "total_copies": 10, "available_copies": 0, "status": "Unavailable"},
    {"id": "7", "title": "Project Hail Mary", "author": "Andy Weir", "isbn": "978-0593135204", "category": "Science Fiction", "total_copies": 3, "available_copies": 3, "status": "Available"},
    {"id": "8", "title": "Deep Learning", "author": "Ian Goodfellow", "isbn": "978-0262035613", "category": "Computer Science", "total_copies": 4, "available_copies": 2, "status": "Available"},
    {"id": "9", "title": "Introduction to Algorithms", "author": "Cormen et al.", "isbn": "978-0262033848", "category": "Computer Science", "total_copies": 6, "available_copies": 1, "status": "Available"},
    {"id": "10", "title": "The Art of War", "author": "Sun Tzu", "isbn": "978-1599869773", "category": "Classic Literature", "total_copies": 3, "available_copies": 3, "status": "Available"},
]

class BookCreate(BaseModel):
    title: str
    author: str
    isbn: str = ""
    category: str = "General"
    total_copies: int = 1

@router.get("/")
def get_all_books():
    return BOOKS

@router.post("/")
def create_book(book: BookCreate):
    new_book = {
        "id": str(len(BOOKS) + 1),
        "title": book.title,
        "author": book.author,
        "isbn": book.isbn,
        "category": book.category,
        "total_copies": book.total_copies,
        "available_copies": book.total_copies,
        "status": "Available"
    }
    BOOKS.insert(0, new_book)
    return new_book

@router.delete("/{book_id}")
def delete_book(book_id: str):
    global BOOKS
    BOOKS = [b for b in BOOKS if b["id"] != book_id]
    return {"message": "Book deleted"}

@router.get("/{book_id}")
def get_book(book_id: str):
    for b in BOOKS:
        if b["id"] == book_id:
            return b
    raise HTTPException(status_code=404, detail="Book not found")
