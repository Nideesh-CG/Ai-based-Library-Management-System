from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from datetime import datetime

router = APIRouter(prefix="/audit", tags=["Audit Logs"])

# In-memory audit log
AUDIT_LOGS = [
    {"id": 1, "timestamp": "2024-03-18 14:32:10", "user": "Maria Rodriguez", "role": "Librarian", "action": "BOOK_ISSUED", "details": "Issued 'Clean Code' to Alex Johnson", "ip": "192.168.1.45"},
    {"id": 2, "timestamp": "2024-03-18 13:15:22", "user": "Robert Taylor", "role": "Admin", "action": "USER_CREATED", "details": "Created new user: Emily Davis (Student)", "ip": "192.168.1.10"},
    {"id": 3, "timestamp": "2024-03-18 11:40:05", "user": "Maria Rodriguez", "role": "Librarian", "action": "BOOK_RETURNED", "details": "Returned 'Design Patterns' by Emily Davis", "ip": "192.168.1.45"},
    {"id": 4, "timestamp": "2024-03-17 16:22:33", "user": "Robert Taylor", "role": "Admin", "action": "POLICY_UPDATED", "details": "Changed max borrow limit from 3 to 5", "ip": "192.168.1.10"},
    {"id": 5, "timestamp": "2024-03-17 10:05:18", "user": "System", "role": "System", "action": "OVERDUE_ALERT", "details": "Generated overdue notice for Lisa Wang - 'The Pragmatic Programmer'", "ip": "127.0.0.1"},
    {"id": 6, "timestamp": "2024-03-16 09:30:45", "user": "Maria Rodriguez", "role": "Librarian", "action": "BOOK_ADDED", "details": "Added 'Deep Learning' by Ian Goodfellow (4 copies)", "ip": "192.168.1.45"},
    {"id": 7, "timestamp": "2024-03-16 08:15:10", "user": "System", "role": "System", "action": "FINE_GENERATED", "details": "Auto-generated fine of $7.00 for Lisa Wang", "ip": "127.0.0.1"},
    {"id": 8, "timestamp": "2024-03-15 14:50:30", "user": "Alex Johnson", "role": "Student", "action": "BOOK_RESERVED", "details": "Reserved 'Atomic Habits' by James Clear", "ip": "192.168.1.88"},
    {"id": 9, "timestamp": "2024-03-15 11:20:00", "user": "Robert Taylor", "role": "Admin", "action": "USER_SUSPENDED", "details": "Suspended user Lisa Wang - multiple overdue books", "ip": "192.168.1.10"},
    {"id": 10, "timestamp": "2024-03-14 15:45:55", "user": "Dr. Sarah Chen", "role": "Faculty", "action": "MATERIAL_REQUEST", "details": "Requested 'Advanced Quantum Computing' textbook", "ip": "192.168.1.72"},
]

@router.get("/logs")
def get_audit_logs():
    return AUDIT_LOGS

@router.get("/logs/filter")
def filter_audit_logs(action: str = None, role: str = None, user: str = None):
    filtered = AUDIT_LOGS
    if action:
        filtered = [l for l in filtered if l["action"] == action]
    if role:
        filtered = [l for l in filtered if l["role"].lower() == role.lower()]
    if user:
        filtered = [l for l in filtered if user.lower() in l["user"].lower()]
    return filtered

@router.get("/summary")
def audit_summary():
    actions = {}
    for log in AUDIT_LOGS:
        act = log["action"]
        actions[act] = actions.get(act, 0) + 1
    return {
        "total_events": len(AUDIT_LOGS),
        "action_breakdown": actions,
        "unique_users": len(set(l["user"] for l in AUDIT_LOGS)),
        "latest_event": AUDIT_LOGS[0] if AUDIT_LOGS else None
    }
