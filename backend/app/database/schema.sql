-- Supabase SQL init script
-- Use this script in Supabase SQL Editor to initialize tables

CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY REFERENCES auth.users(id),
    email TEXT UNIQUE NOT NULL,
    full_name TEXT,
    role TEXT CHECK (role IN ('Admin', 'Librarian', 'Student', 'Faculty', 'Auditor')) DEFAULT 'Student',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS books (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    author TEXT NOT NULL,
    isbn TEXT UNIQUE,
    published_year INT,
    copies_total INT DEFAULT 1,
    copies_available INT DEFAULT 1,
    cover_image_url TEXT,
    description TEXT,
    topics TEXT[],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS borrow_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    book_id UUID REFERENCES books(id),
    borrow_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    due_date TIMESTAMP WITH TIME ZONE,
    return_date TIMESTAMP WITH TIME ZONE,
    status TEXT CHECK (status IN ('Borrowed', 'Returned', 'Overdue')) DEFAULT 'Borrowed'
);

CREATE TABLE IF NOT EXISTS reservations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    book_id UUID REFERENCES books(id),
    reservation_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    status TEXT CHECK (status IN ('Pending', 'Approved', 'Cancelled', 'Fulfilled')) DEFAULT 'Pending'
);

CREATE TABLE IF NOT EXISTS reading_progress (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    book_id UUID REFERENCES books(id),
    pages_read INT DEFAULT 0,
    total_pages INT,
    status TEXT CHECK (status IN ('Reading', 'Completed', 'Abandoned')) DEFAULT 'Reading',
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
