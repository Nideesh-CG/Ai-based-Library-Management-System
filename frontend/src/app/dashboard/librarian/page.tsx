"use client";
import React, { useState, useEffect } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { useAuth } from "@/context/AuthContext";

const API = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";

export default function LibrarianDashboard() {
  const { user } = useAuth();
  const [books, setBooks] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [newBook, setNewBook] = useState({ title: "", author: "", isbn: "", category: "General", total_copies: 1 });
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API}/books/`).then(r => r.json()).then(d => { setBooks(Array.isArray(d) ? d : []); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const filtered = books.filter(b => b.title?.toLowerCase().includes(search.toLowerCase()) || b.author?.toLowerCase().includes(search.toLowerCase()) || b.category?.toLowerCase().includes(search.toLowerCase()));

  const addBook = async () => {
    if (!newBook.title || !newBook.author) { setMsg("⚠️ Title and Author are required."); setTimeout(() => setMsg(""), 3000); return; }
    try {
      const res = await fetch(`${API}/books/`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(newBook) });
      if (!res.ok) throw new Error("Failed");
      const created = await res.json();
      setBooks([created, ...books]);
      setNewBook({ title: "", author: "", isbn: "", category: "General", total_copies: 1 });
      setShowAdd(false);
      setMsg(`✅ "${created.title}" added to catalog!`);
    } catch { setMsg("⚠️ Failed to add book. Check backend connection."); }
    setTimeout(() => setMsg(""), 3000);
  };

  const deleteBook = async (id: string) => {
    try {
      await fetch(`${API}/books/${id}`, { method: "DELETE" });
      setBooks(books.filter(b => b.id !== id));
      setMsg("🗑️ Book removed.");
      setTimeout(() => setMsg(""), 3000);
    } catch { setMsg("⚠️ Failed to delete."); }
  };

  return (
    <DashboardLayout role="Librarian">
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold">📦 Book Inventory</h1>
            <p className="text-muted-foreground text-sm mt-1">{books.length} books in catalog • Managed by {user?.name || "Librarian"}</p>
          </div>
          <button onClick={() => setShowAdd(!showAdd)} className="text-white rounded-lg px-4 py-2 font-medium transition-all active:scale-95" style={{background:"linear-gradient(to right, hsl(var(--primary)), #9333ea)"}}>+ Add New Book</button>
        </div>

        {msg && <div className="p-3 rounded-lg text-sm font-medium border" style={msg.startsWith("✅") || msg.startsWith("🗑") ? {background:"rgba(34,197,94,0.1)",color:"#4ade80",borderColor:"rgba(34,197,94,0.2)"} : {background:"rgba(239,68,68,0.1)",color:"#f87171",borderColor:"rgba(239,68,68,0.2)"}}>{msg}</div>}

        {showAdd && (
          <div className="p-6 glass rounded-2xl border border-border space-y-4" style={{borderColor:"hsl(var(--primary) / 0.3)"}}>
            <h2 className="text-lg font-bold">Add New Book</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <input value={newBook.title} onChange={e => setNewBook({ ...newBook, title: e.target.value })} placeholder="Title *" className="bg-muted/50 border border-border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary focus:outline-none" />
              <input value={newBook.author} onChange={e => setNewBook({ ...newBook, author: e.target.value })} placeholder="Author *" className="bg-muted/50 border border-border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary focus:outline-none" />
              <input value={newBook.isbn} onChange={e => setNewBook({ ...newBook, isbn: e.target.value })} placeholder="ISBN" className="bg-muted/50 border border-border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary focus:outline-none" />
              <select value={newBook.category} onChange={e => setNewBook({ ...newBook, category: e.target.value })} className="bg-muted/50 border border-border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary focus:outline-none">
                <option>General</option><option>Computer Science</option><option>Software Engineering</option><option>Science Fiction</option><option>Classic Literature</option><option>Self-Help</option><option>Mathematics</option>
              </select>
              <input type="number" min={1} value={newBook.total_copies} onChange={e => setNewBook({ ...newBook, total_copies: parseInt(e.target.value) || 1 })} placeholder="Copies" className="bg-muted/50 border border-border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary focus:outline-none" />
            </div>
            <div className="flex gap-2">
              <button onClick={addBook} className="bg-primary text-primary-foreground rounded-lg px-4 py-2 text-sm font-medium">Add Book</button>
              <button onClick={() => setShowAdd(false)} className="bg-muted text-muted-foreground rounded-lg px-4 py-2 text-sm">Cancel</button>
            </div>
          </div>
        )}

        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by title, author, or category..." className="w-full bg-muted/50 border border-border rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-primary focus:outline-none" />

        <div className="glass rounded-xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted/50 text-muted-foreground"><tr>
                <th className="px-4 py-3">Title</th><th className="px-4 py-3">Author</th><th className="px-4 py-3">Category</th><th className="px-4 py-3">ISBN</th><th className="px-4 py-3">Stock</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Actions</th>
              </tr></thead>
              <tbody className="divide-y divide-border">
                {loading && <tr><td colSpan={7} className="px-4 py-6 text-center text-muted-foreground">Loading books from API...</td></tr>}
                {!loading && filtered.length === 0 && <tr><td colSpan={7} className="px-4 py-6 text-center text-muted-foreground">No books found.</td></tr>}
                {filtered.map(b => (
                  <tr key={b.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 font-medium">{b.title}</td>
                    <td className="px-4 py-3 text-muted-foreground">{b.author}</td>
                    <td className="px-4 py-3"><span className="px-2 py-0.5 rounded-full text-xs bg-primary/10 text-primary">{b.category}</span></td>
                    <td className="px-4 py-3 text-muted-foreground font-mono text-xs">{b.isbn}</td>
                    <td className="px-4 py-3">{b.available_copies}/{b.total_copies}</td>
                    <td className="px-4 py-3"><span className={b.available_copies > 0 ? "px-2 py-0.5 rounded-full text-xs font-medium bg-green-500/10 text-green-400" : "px-2 py-0.5 rounded-full text-xs font-medium bg-red-500/10 text-red-400"}>{b.available_copies > 0 ? "Available" : "Out of Stock"}</span></td>
                    <td className="px-4 py-3 text-right"><button onClick={() => deleteBook(b.id)} className="text-red-400 hover:text-red-300 text-xs hover:underline">Delete</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
