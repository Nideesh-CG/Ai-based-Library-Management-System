from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

router = APIRouter(prefix="/users", tags=["User Management"])

# Library policies (configurable by Admin)
POLICIES = {
    "max_books_per_user": 5,
    "borrow_duration_days": 14,
    "fine_per_day": 5.0,
}

# In-memory user store
USERS = [
    {"id": 1, "name": "Dr. Sarah Chen", "email": "sarah.chen@university.edu", "password": "pass123", "role": "Faculty", "status": "Active", "joined": "2024-01-15", "books_borrowed": 3},
    {"id": 2, "name": "Alex Johnson", "email": "alex.j@university.edu", "password": "pass123", "role": "Student", "status": "Active", "joined": "2024-02-20", "books_borrowed": 2},
    {"id": 3, "name": "Maria Rodriguez", "email": "m.rodriguez@university.edu", "password": "pass123", "role": "Librarian", "status": "Active", "joined": "2023-11-05", "books_borrowed": 0},
    {"id": 4, "name": "James Wilson", "email": "j.wilson@university.edu", "password": "pass123", "role": "Auditor", "status": "Active", "joined": "2023-08-12", "books_borrowed": 0},
    {"id": 5, "name": "Emily Davis", "email": "emily.d@university.edu", "password": "pass123", "role": "Student", "status": "Active", "joined": "2024-03-01", "books_borrowed": 4},
    {"id": 6, "name": "Prof. Michael Brown", "email": "m.brown@university.edu", "password": "pass123", "role": "Faculty", "status": "Active", "joined": "2023-09-30", "books_borrowed": 5},
    {"id": 7, "name": "Lisa Wang", "email": "l.wang@university.edu", "password": "pass123", "role": "Student", "status": "Suspended", "joined": "2024-01-22", "books_borrowed": 1},
    {"id": 8, "name": "Robert Taylor", "email": "r.taylor@university.edu", "password": "pass123", "role": "Admin", "status": "Active", "joined": "2023-06-15", "books_borrowed": 0},
]

class UserCreate(BaseModel):
    name: str
    email: str
    role: str = "Student"

class UserRegister(BaseModel):
    name: str
    email: str
    password: str
    role: str = "Student"

class UserLogin(BaseModel):
    email: str
    password: str

class UserUpdate(BaseModel):
    status: Optional[str] = None
    role: Optional[str] = None

class PolicyUpdate(BaseModel):
    max_books_per_user: Optional[int] = None
    borrow_duration_days: Optional[int] = None
    fine_per_day: Optional[float] = None

@router.get("/")
def get_all_users():
    # Return users without passwords
    return [{k: v for k, v in u.items() if k != "password"} for u in USERS]

@router.post("/register")
def register_user(req: UserRegister):
    # Email format validation
    if "@" not in req.email or "." not in req.email.split("@")[-1]:
        raise HTTPException(status_code=400, detail="Invalid email format")
    # Password strength
    if len(req.password) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters")
    # Duplicate check
    for u in USERS:
        if u["email"].lower() == req.email.lower():
            raise HTTPException(status_code=400, detail="An account with this email already exists")
    new_user = {
        "id": max(u["id"] for u in USERS) + 1 if USERS else 1,
        "name": req.name,
        "email": req.email,
        "password": req.password,
        "role": req.role,
        "status": "Active",
        "joined": datetime.now().strftime("%Y-%m-%d"),
        "books_borrowed": 0
    }
    USERS.append(new_user)
    safe_user = {k: v for k, v in new_user.items() if k != "password"}
    return {"message": "Registration successful!", "user": safe_user}

@router.post("/login")
def login_user(req: UserLogin):
    for u in USERS:
        if u["email"].lower() == req.email.lower():
            if u["password"] == req.password:
                if u["status"] == "Suspended":
                    raise HTTPException(status_code=403, detail="Your account has been suspended. Contact the administrator.")
                safe_user = {k: v for k, v in u.items() if k != "password"}
                return {"message": "Login successful", "user": safe_user}
            else:
                raise HTTPException(status_code=401, detail="Incorrect password")
    raise HTTPException(status_code=404, detail="No account found with this email. Please register first.")

@router.post("/")
def create_user(user: UserCreate):
    new_user = {
        "id": max(u["id"] for u in USERS) + 1 if USERS else 1,
        "name": user.name,
        "email": user.email,
        "password": "pass123",
        "role": user.role,
        "status": "Active",
        "joined": datetime.now().strftime("%Y-%m-%d"),
        "books_borrowed": 0
    }
    USERS.insert(0, new_user)
    safe_user = {k: v for k, v in new_user.items() if k != "password"}
    return safe_user

@router.put("/{user_id}")
def update_user(user_id: int, update: UserUpdate):
    for u in USERS:
        if u["id"] == user_id:
            if update.status:
                u["status"] = update.status
            if update.role:
                u["role"] = update.role
            safe_user = {k: v for k, v in u.items() if k != "password"}
            return safe_user
    raise HTTPException(status_code=404, detail="User not found")

@router.delete("/{user_id}")
def delete_user(user_id: int):
    global USERS
    before = len(USERS)
    USERS = [u for u in USERS if u["id"] != user_id]
    if len(USERS) == before:
        raise HTTPException(status_code=404, detail="User not found")
    return {"message": "User removed"}

# Library Policies
@router.get("/policies")
def get_policies():
    return POLICIES

@router.put("/policies")
def update_policies(update: PolicyUpdate):
    if update.max_books_per_user is not None:
        POLICIES["max_books_per_user"] = update.max_books_per_user
    if update.borrow_duration_days is not None:
        POLICIES["borrow_duration_days"] = update.borrow_duration_days
    if update.fine_per_day is not None:
        POLICIES["fine_per_day"] = update.fine_per_day
    return {"message": "Policies updated", "policies": POLICIES}
