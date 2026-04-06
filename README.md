# 📚 AI-Powered Library Management System (LMS)

A full-stack, AI-powered Library Management System built with **Next.js 14**, **FastAPI**, and **OpenRouter AI (Google Gemini)**. The system supports **5 distinct user roles**, each with dedicated dashboards, live API-driven data, and AI-powered features.

---

## 🌟 Key Highlights

- **5 Role-Based Dashboards** — Admin, Librarian, Student, Faculty, Auditor
- **5 Unique AI Features** — Book Recommendations, Smart Seats, Knowledge Graph, Reading Tracker, Demand Prediction
- **Real-Time API Architecture** — All dashboards pull live data from 9 backend API routers
- **Glassmorphism UI** — Dark theme with glass-effect cards, gradients, and micro-animations
- **Policy Enforcement** — Borrow limits, fine auto-calculation, and configurable rules

---

## 🏗️ Tech Stack

| Layer       | Technology                                      |
|-------------|------------------------------------------------|
| Frontend    | Next.js 14 (App Router), React, TailwindCSS    |
| Backend     | Python FastAPI, Pydantic, Uvicorn              |
| AI Engine   | OpenRouter API (Google Gemini 2.0 Flash)       |
| Auth        | Custom AuthContext (localStorage + backend API) |
| Data Store  | In-memory Python data structures (no DB setup) |

---

## 📁 Project Structure

```
LMS/
├── backend/
│   ├── app/
│   │   ├── main.py                 # FastAPI entry point
│   │   ├── config.py               # Environment settings
│   │   ├── ai/
│   │   │   └── openrouter.py       # AI service (OpenRouter/Gemini)
│   │   └── routers/
│   │       ├── books.py            # Book catalog CRUD
│   │       ├── users.py            # User management + Auth + Policies
│   │       ├── borrow.py           # Issue / Return / Reservations
│   │       ├── fines.py            # Fine management (pay/waive)
│   │       ├── seats.py            # Smart study seat grid
│   │       ├── progress.py         # Reading progress tracker
│   │       ├── analytics.py        # Dashboard analytics & reports
│   │       ├── audit.py            # System audit logs
│   │       └── ai.py               # AI endpoints (recommend/chat/predict)
│   ├── .env                        # Environment variables
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── auth/
│   │   │   │   ├── login/page.tsx      # Login page
│   │   │   │   └── register/page.tsx   # Registration page
│   │   │   └── dashboard/
│   │   │       ├── admin/
│   │   │       │   ├── page.tsx            # Admin Overview
│   │   │       │   ├── users/page.tsx      # User Management
│   │   │       │   └── settings/page.tsx   # System Settings & Policies
│   │   │       ├── librarian/
│   │   │       │   ├── page.tsx            # Book Inventory
│   │   │       │   └── manage/page.tsx     # Issue / Return Center
│   │   │       ├── student/
│   │   │       │   ├── page.tsx            # Student Discover
│   │   │       │   ├── books/page.tsx      # My Books & Catalog
│   │   │       │   └── tracker/page.tsx    # Reading Progress
│   │   │       ├── faculty/
│   │   │       │   ├── page.tsx            # Research Hub
│   │   │       │   └── ai/page.tsx         # AI Research Assistant
│   │   │       └── auditor/
│   │   │           ├── page.tsx            # Analytics Dashboard
│   │   │           └── financials/page.tsx # Financial & Audit Report
│   │   ├── components/
│   │   │   └── dashboard/
│   │   │       └── DashboardLayout.tsx     # Shared sidebar layout
│   │   └── context/
│   │       └── AuthContext.tsx             # Auth provider
│   ├── .env.local                         # Frontend env
│   └── package.json
├── .env.example
├── docker-compose.yml
└── README.md
```

---

## 👥 User Roles & Responsibilities

### 1. 🔑 Administrator
Controls and manages the entire library system.

| Feature | Description |
|---------|-------------|
| System Overview | Live stats — total books, users, active borrows, overdue count |
| User Management | Full CRUD — add, remove, toggle status (Active/Suspended), change roles |
| Policy Settings | Configure max books per user, borrow duration, fine rate per day |
| Reports | Category breakdown chart, top borrowers, role distribution |
| System Status | Monitor backend, AI service, and data store connections |

### 2. 📖 Librarian
Handles the daily operations of the library.

| Feature | Description |
|---------|-------------|
| Book Inventory | Add, update, and remove books from the catalog |
| Issue Books | Issue books to users with availability/limit/fine checks |
| Accept Returns | Process returns with auto fine calculation for late books |
| Fine Management | Collect or waive unpaid fines from the dashboard |
| Transaction History | View all borrow/return records with status filters |

### 3. 🎓 Student
Primary users who borrow books for learning.

| Feature | Description |
|---------|-------------|
| Book Catalog | Search by title, author, or category with reserve button |
| Borrowed Books | View currently borrowed books with due dates |
| Reservations | Reserve unavailable books; track pending/fulfilled status |
| Fine Alerts | See unpaid fines with one-click payment |
| AI Recommendations | Get personalized book suggestions from AI |
| Smart Study Seats | Real-time 30-seat grid with click-to-toggle reservation |
| Reading Tracker | Track page-by-page progress; auto-marks "Completed" |

### 4. 👩‍🏫 Faculty / Staff
Use the library for teaching and research purposes.

| Feature | Description |
|---------|-------------|
| AI Knowledge Graph | Enter a topic → AI generates a research map with subtopics and related books |
| AI Research Assistant | Live chat with AI for literature reviews, methodology guidance, citations |
| Material Requests | Request new books for the library collection |
| Digital Resources | Access journals and reference materials |

### 5. 🔍 Auditor
Ensures the library system is transparent, accurate, and policy-compliant.

| Feature | Description |
|---------|-------------|
| Analytics Overview | Live stats from all system modules |
| Fine Records | View all fines with status (Paid / Unpaid / Waived) |
| Audit Logs | Full system event log with action filtering |
| Activity Breakdown | Visual breakdown of all system actions |
| AI Demand Prediction | AI forecasts 30-day book demand with confidence levels |

---

## 🤖 5 Unique AI Features

All AI features are powered by **OpenRouter API** using the **Google Gemini 2.0 Flash** model.

### 1. AI Book Recommendation Engine (Student)
- **Endpoint**: `POST /ai/recommend-books`
- Student enters interests (e.g., "machine learning, fiction")
- AI analyzes reading history + interests
- Returns 3 personalized book recommendations with reasons

### 2. Smart Study Seat Availability (Student)
- **Endpoint**: `GET /seats/` + `POST /seats/toggle/{seat_id}`
- 30 seats across 3 zones (A, B, C)
- Real-time grid: 🟢 Green = Available, 🔴 Red = Occupied
- Click to reserve or release instantly

### 3. AI Knowledge Graph Explorer (Faculty)
- **Endpoint**: `POST /ai/knowledge-graph`
- Faculty enters a research topic (e.g., "Quantum Physics")
- AI generates a knowledge map with subtopics, relationships, and key books
- Helps researchers discover related fields

### 4. Reading Progress Tracker (Student)
- **Endpoint**: `GET /reading-progress/` + `POST /reading-progress/update`
- Students track pages read vs. total pages per book
- Progress bars update in real-time
- Automatically marks book as "Completed" when finished

### 5. AI Book Demand Prediction (Auditor)
- **Endpoint**: `POST /ai/demand-prediction`
- Auditor enters book topics (comma-separated)
- AI predicts 30-day demand trends with confidence levels and reasoning
- Helps libraries plan acquisitions and manage inventory

---

## 🔧 Backend API Reference

### Books (`/books/`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/books/` | Get all books |
| POST | `/books/` | Add a new book |
| GET | `/books/{book_id}` | Get book by ID |
| DELETE | `/books/{book_id}` | Delete a book |

### Users (`/users/`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/users/` | Get all users |
| POST | `/users/register` | Register new user (with validation) |
| POST | `/users/login` | Login with email & password |
| POST | `/users/` | Admin: create a user |
| PUT | `/users/{user_id}` | Update user status/role |
| DELETE | `/users/{user_id}` | Remove user |
| GET | `/users/policies` | Get library policies |
| PUT | `/users/policies` | Update policies |

### Borrow & Return (`/borrow/`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/borrow/records` | Get all borrow records |
| POST | `/borrow/issue` | Issue a book (checks availability, limits, fines) |
| POST | `/borrow/return` | Return a book (auto-calculates fine if late) |
| GET | `/borrow/reservations` | Get all reservations |
| POST | `/borrow/reserve` | Reserve a book |
| GET | `/borrow/history/{user}` | Get user's borrow history |

### Fines (`/fines/`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/fines/` | Get all fines |
| GET | `/fines/user/{name}` | Get user's fines |
| POST | `/fines/pay` | Pay a fine |
| POST | `/fines/waive` | Waive a fine |
| GET | `/fines/summary` | Get fine summary (collected/outstanding/waived) |

### Study Seats (`/seats/`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/seats/` | Get all 30 seats with status |
| POST | `/seats/toggle/{seat_id}` | Toggle seat availability |

### Reading Progress (`/reading-progress/`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/reading-progress/` | Get all reading progress |
| POST | `/reading-progress/update` | Update pages read |

### Analytics (`/analytics/`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/analytics/summary` | Dashboard stats (live from all modules) |
| GET | `/analytics/reports` | Category breakdown, top borrowers, role dist. |

### Audit (`/audit/`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/audit/logs` | Get all audit events |
| GET | `/audit/logs/filter` | Filter by action/role/user |
| GET | `/audit/summary` | Audit summary with action breakdown |

### AI (`/ai/`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/ai/recommend-books` | AI book recommendations |
| POST | `/ai/research-assistant` | AI research chat |
| POST | `/ai/demand-prediction` | AI demand forecasting |
| POST | `/ai/knowledge-graph` | AI knowledge map generation |

---

## ⚙️ Complete Working Logic

### 1. User Registration
1. User opens the LMS → clicks **Register**
2. Enters name, email, password, and selects role
3. System validates: email format, password ≥ 6 chars, duplicate email check
4. User saved → auto-login → redirected to role dashboard

### 2. Login Authentication
1. User enters email and password
2. Backend verifies credentials against stored users
3. If correct → session created → redirected to role dashboard
4. If suspended → error shown ("Account suspended")
5. If wrong password or unregistered → appropriate error shown

### 3. Book Management (Librarian)
- Add books with title, author, category, ISBN, copies
- Update or remove books from catalog
- Stock (available_copies) auto-adjusts on issue/return

### 4. Book Borrowing
System checks **3 conditions** before issuing:
1. **Book availability** — must have `available_copies > 0`
2. **Borrow limit** — user cannot exceed `max_books_per_user` (default: 5)
3. **Pending fines** — user must clear all unpaid fines first

### 5. Book Return & Auto Fine
- On return, system checks if `return_date > due_date`
- If late: **Fine = late_days × fine_per_day** (default: ₹5/day)
- Fine record auto-created in the system
- Book `available_copies` incremented back

### 6. Policy Management (Admin)
Configurable policies enforced system-wide:
| Policy | Default | Effect |
|--------|---------|--------|
| Max Books Per User | 5 | Borrow limit |
| Borrow Duration | 14 days | Due date calculation |
| Fine Per Day | ₹5.00 | Late return penalty |

### 7. Logout
- Session cleared from localStorage
- User redirected to login page

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** 18+ (for frontend)
- **Python** 3.10+ (for backend)
- **OpenRouter API Key** (for AI features) — get one at [openrouter.ai](https://openrouter.ai)

### 1. Clone the Repository
```bash
git clone <repository-url>
cd LMS
```

### 2. Backend Setup
```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate (Windows)
venv\Scripts\activate

# Activate (macOS/Linux)
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### 3. Configure Environment Variables
Create `backend/.env`:
```env
OPENROUTER_API_KEY=your_openrouter_api_key_here
FRONTEND_URL=http://localhost:3000
BACKEND_URL=http://localhost:8000
```

Create `frontend/.env.local`:
```env
NEXT_PUBLIC_BACKEND_URL=http://localhost:8000
```

### 4. Frontend Setup
```bash
cd frontend
npm install
```

### 5. Run the Application
**Terminal 1 — Backend:**
```bash
cd backend
venv\Scripts\activate
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
```

### 6. Open in Browser
- **Frontend**: http://localhost:3000
- **API Docs**: http://localhost:8000/docs (Swagger UI)

---

## 🔑 Demo Accounts

All demo accounts use the password: `pass123`

| Email | Role | Name |
|-------|------|------|
| `alex.j@university.edu` | Student | Alex Johnson |
| `emily.d@university.edu` | Student | Emily Davis |
| `sarah.chen@university.edu` | Faculty | Dr. Sarah Chen |
| `m.brown@university.edu` | Faculty | Prof. Michael Brown |
| `m.rodriguez@university.edu` | Librarian | Maria Rodriguez |
| `j.wilson@university.edu` | Auditor | James Wilson |
| `r.taylor@university.edu` | Admin | Robert Taylor |

Or register a new account through the **Register** page.

---

## 📊 System Architecture Diagram

```
┌──────────────────────────────────────────────────────────┐
│                    FRONTEND (Next.js 14)                 │
│                    http://localhost:3000                  │
├──────────┬───────────┬──────────┬──────────┬────────────┤
│  Admin   │ Librarian │ Student  │ Faculty  │  Auditor   │
│Dashboard │ Dashboard │Dashboard │Dashboard │ Dashboard  │
└────┬─────┴─────┬─────┴────┬─────┴────┬─────┴─────┬──────┘
     │           │          │          │           │
     └───────────┴──────────┼──────────┴───────────┘
                            │ HTTP REST API
     ┌──────────────────────┴──────────────────────┐
     │             BACKEND (FastAPI)               │
     │            http://localhost:8000             │
     ├─────────────────────────────────────────────┤
     │  /books   /users   /borrow  /fines  /seats  │
     │  /reading-progress  /analytics  /audit  /ai  │
     ├─────────────────────────────────────────────┤
     │           In-Memory Data Store              │
     │     (Books, Users, Borrows, Fines, etc.)    │
     ├─────────────────────────────────────────────┤
     │        OpenRouter AI (Gemini 2.0 Flash)     │
     │  Recommendations│Knowledge Graph│Predictions │
     └─────────────────────────────────────────────┘
```

---

## 📝 License

This project is developed for educational/academic purposes.

---

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/) — React framework
- [FastAPI](https://fastapi.tiangolo.com/) — Python API framework
- [TailwindCSS](https://tailwindcss.com/) — Utility-first CSS
- [OpenRouter](https://openrouter.ai/) — AI model gateway
- [Google Gemini](https://deepmind.google/technologies/gemini/) — AI model
