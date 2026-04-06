"use client";
import React, { useState, useEffect } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { useAuth } from "@/context/AuthContext";

const API = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";

export default function StudentTrackerPage() {
  const { user } = useAuth();
  const [progress, setProgress] = useState<any[]>([]);
  const [pageInputs, setPageInputs] = useState<Record<number, string>>({});
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API}/reading-progress/`).then(r => r.json()).then(d => { setProgress(Array.isArray(d) ? d : []); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const handleUpdate = async (id: number) => {
    const pages = parseInt(pageInputs[id] || "0");
    if (!pages || pages <= 0) return;
    try {
      const res = await fetch(`${API}/reading-progress/update`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, pages_read: pages }) });
      if (!res.ok) throw new Error();
      const data = await res.json();
      if (data.data) {
        setProgress(prev => prev.map(p => p.id === id ? data.data : p));
        setMsg(`✅ ${data.message}`);
        setPageInputs(prev => ({ ...prev, [id]: "" }));
      }
    } catch { setMsg("⚠️ Failed to update."); }
    setTimeout(() => setMsg(""), 3000);
  };

  const totalPages = progress.reduce((s, b) => s + (b.pages_read || 0), 0);
  const completed = progress.filter(b => b.status === "Completed").length;

  return (
    <DashboardLayout role="Student">
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">📊 Reading Tracker — {user?.name || "Student"}</h1>
        <p className="text-muted-foreground">Track your reading journey and update progress in real time.</p>

        {msg && <div className="p-3 rounded-lg text-sm font-medium" style={{background:"rgba(34,197,94,0.1)",color:"#4ade80",border:"1px solid rgba(34,197,94,0.2)"}}>{msg}</div>}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 glass rounded-xl border border-border text-center"><p className="text-3xl font-bold text-primary">{progress.length}</p><p className="text-xs text-muted-foreground mt-1">Books In Progress</p></div>
          <div className="p-4 glass rounded-xl border border-border text-center"><p className="text-3xl font-bold" style={{color:"#4ade80"}}>{totalPages}</p><p className="text-xs text-muted-foreground mt-1">Total Pages Read</p></div>
          <div className="p-4 glass rounded-xl border border-border text-center"><p className="text-3xl font-bold" style={{color:"#a855f7"}}>{completed}</p><p className="text-xs text-muted-foreground mt-1">Books Completed</p></div>
        </div>

        {loading && <p className="text-muted-foreground text-sm">Loading reading data...</p>}

        <div className="space-y-4">
          {progress.map((book: any) => {
            const pct = book.total_pages > 0 ? Math.round((book.pages_read / book.total_pages) * 100) : 0;
            return (
              <div key={book.id} className="p-5 glass rounded-2xl border border-border space-y-3">
                <div className="flex justify-between items-start">
                  <div><h3 className="font-bold">{book.book}</h3><p className="text-sm text-muted-foreground">{book.author}</p></div>
                  <span className="text-sm font-bold text-primary">{pct}%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-3">
                  <div className="h-3 rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: "linear-gradient(to right, hsl(var(--primary)), #9333ea)" }}></div>
                </div>
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>{book.pages_read} / {book.total_pages} pages</span>
                  <span>{book.total_pages - book.pages_read} remaining</span>
                </div>
                {book.notes && <p className="text-xs p-2 rounded-lg italic text-muted-foreground" style={{background:"hsl(var(--primary) / 0.05)"}}>📝 {book.notes}</p>}
                <div className="flex gap-2 items-center">
                  <input value={pageInputs[book.id] || ""} onChange={e => setPageInputs(prev => ({ ...prev, [book.id]: e.target.value }))} type="number" placeholder="Update to page #" className="bg-muted/50 border border-border rounded-lg px-3 py-1.5 text-sm w-44 focus:ring-2 focus:ring-primary focus:outline-none" />
                  <button onClick={() => handleUpdate(book.id)} className="bg-primary text-primary-foreground rounded-lg px-4 py-1.5 text-sm font-medium hover:bg-primary/90 transition-all active:scale-95">Update</button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </DashboardLayout>
  );
}
