from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import get_settings
from app.routers import books, ai, analytics, borrow, seats, progress, users, fines, audit

settings = get_settings()

app = FastAPI(
    title="Library Management System API",
    description="Backend API for AI-Powered Library Management System",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(books.router)
app.include_router(ai.router)
app.include_router(analytics.router)
app.include_router(borrow.router)
app.include_router(seats.router)
app.include_router(progress.router)
app.include_router(users.router)
app.include_router(fines.router)
app.include_router(audit.router)

@app.get("/")
def read_root():
    return {"message": "Welcome to the Smart Library Management System API", "status": "online"}
