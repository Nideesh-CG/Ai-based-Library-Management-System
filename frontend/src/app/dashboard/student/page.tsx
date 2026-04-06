"use client";
import React, { useState, useEffect } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { useAuth } from "@/context/AuthContext";

const API = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";

export default function StudentDashboard() {
  const { user } = useAuth();
  const [interests, setInterests] = useState("");
  const [recommendations, setRecommendations] = useState("");
  const [loadingAI, setLoadingAI] = useState(false);
  const [seats, setSeats] = useState<any[]>([]);
  const [progress, setProgress] = useState<any[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`${API}/seats/`).then(r => r.json()).then(d => setSeats(Array.isArray(d) ? d : [])).catch(() => {}),
      fetch(`${API}/reading-progress/`).then(r => r.json()).then(d => setProgress(Array.isArray(d) ? d : [])).catch(() => {}),
    ]).finally(() => setLoadingData(false));
  }, []);

  const fetchRecommendations = async () => {
    if (!interests.trim()) return;
    setLoadingAI(true); setRecommendations("");
    try {
      const res = await fetch(`${API}/ai/recommend-books`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ user_history: progress.map((p: any) => p.book), current_interests: interests }) });
      if (!res.ok) throw new Error("API error");
      const data = await res.json();
      setRecommendations(data.recommendations || "No recommendations returned.");
    } catch { setRecommendations("⚠️ Could not reach AI service. Make sure the backend is running."); }
    setLoadingAI(false);
  };

  const toggleSeat = async (id: number) => {
    try {
      const res = await fetch(`${API}/seats/toggle/${id}`, { method: "POST" });
      if (!res.ok) throw new Error();
      const updated = await res.json();
      setSeats(prev => prev.map(s => s.id === id ? updated : s));
    } catch {}
  };

  const freeCount = seats.filter(s => !s.occupied).length;

  return (
    <DashboardLayout role="Student">
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-1">Welcome Back, {user?.name || "Student"} 👋</h1>
          <p className="text-muted-foreground">Discover books, track your reading, and get AI-powered suggestions.</p>
        </div>

        {/* FEATURE 1: AI Book Recommendation Engine */}
        <div className="p-6 glass rounded-2xl relative overflow-hidden border border-border">
          <div className="absolute top-0 right-0 w-64 h-64 rounded-full blur-3xl -z-10" style={{background:"hsl(var(--primary) / 0.12)"}}></div>
          <div className="flex items-center gap-3 mb-4">
            <span className="text-2xl">✨</span>
            <h2 className="text-xl font-bold">AI Book Recommendation Engine</h2>
            <span className="text-xs px-2 py-0.5 rounded-full font-mono font-bold" style={{background:"rgba(34,197,94,0.1)",color:"#4ade80",border:"1px solid rgba(34,197,94,0.2)"}}>LIVE AI</span>
          </div>
          <div className="flex gap-3 mb-4">
            <input value={interests} onChange={e => setInterests(e.target.value)} onKeyDown={e => e.key === "Enter" && fetchRecommendations()} type="text" placeholder="Enter your interests (e.g. machine learning, fiction, history...)" className="flex-1 bg-muted/50 border border-border rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-primary focus:outline-none" />
            <button onClick={fetchRecommendations} disabled={loadingAI} className="text-white rounded-xl px-5 py-2.5 font-medium transition-all active:scale-95 disabled:opacity-50 whitespace-nowrap" style={{background:"linear-gradient(to right, hsl(var(--primary)), #9333ea)"}}>
              {loadingAI ? "⏳ Thinking..." : "🔍 Get Recommendations"}
            </button>
          </div>
          {loadingAI && (
            <div className="flex items-center gap-3 text-muted-foreground text-sm py-4">
              <div className="w-4 h-4 border-2 border-t-transparent rounded-full animate-spin" style={{borderColor:"hsl(var(--primary))", borderTopColor:"transparent"}}></div>
              AI is analyzing your reading profile and generating personalized suggestions...
            </div>
          )}
          {recommendations && <div className="p-4 rounded-xl border border-border text-sm leading-relaxed whitespace-pre-wrap" style={{background:"hsl(var(--card) / 0.8)"}}>{recommendations}</div>}
          {!recommendations && !loadingAI && <p className="text-sm text-muted-foreground italic">Type your interests above and click &quot;Get Recommendations&quot; to receive AI-powered book suggestions.</p>}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* FEATURE 4: Reading Progress Tracker */}
          <div className="lg:col-span-2 p-6 glass rounded-2xl border border-border">
            <h2 className="text-xl font-bold mb-4">📖 Reading Progress Tracker</h2>
            {loadingData ? <p className="text-muted-foreground text-sm">Loading reading progress...</p> : progress.length === 0 ? <p className="text-muted-foreground text-sm">No books being tracked yet.</p> : (
              <div className="space-y-4">
                {progress.map((book: any) => {
                  const pct = Math.round((book.pages_read / book.total_pages) * 100);
                  return (
                    <div key={book.id} className="p-4 border border-border rounded-xl" style={{background:"hsl(var(--card) / 0.5)"}}>
                      <div className="flex justify-between items-start mb-2">
                        <div><h3 className="font-medium text-sm">{book.book}</h3><p className="text-xs text-muted-foreground">{book.author}</p></div>
                        <span className={book.status === "Completed" ? "text-xs px-2 py-1 rounded-full font-medium bg-green-500/10 text-green-400" : "text-xs px-2 py-1 rounded-full font-medium bg-blue-500/10 text-blue-400"}>{book.status}</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2.5 mt-1">
                        <div className="h-2.5 rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: pct === 100 ? "#22c55e" : "linear-gradient(to right, hsl(var(--primary)), #9333ea)" }}></div>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">{pct}% • {book.pages_read}/{book.total_pages} pages</p>
                      {book.notes && <p className="text-xs p-2 rounded-lg mt-2 italic text-muted-foreground" style={{background:"hsl(var(--primary) / 0.05)"}}>📝 {book.notes}</p>}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* FEATURE 2: Smart Study Seat Availability */}
          <div className="p-6 glass rounded-2xl border border-border">
            <h2 className="text-lg font-bold mb-1">🪑 Smart Study Seats</h2>
            <p className="text-xs text-muted-foreground mb-3">{freeCount}/{seats.length} available • Click to reserve</p>
            <div className="flex gap-3 text-xs mb-3">
              <span className="flex items-center gap-1"><div className="w-3 h-3 rounded-sm" style={{background:"#22c55e"}}></div>Free</span>
              <span className="flex items-center gap-1"><div className="w-3 h-3 rounded-sm" style={{background:"#ef4444"}}></div>Taken</span>
            </div>
            {loadingData ? <p className="text-muted-foreground text-xs">Loading seats...</p> : (
              <div className="grid grid-cols-5 gap-2">
                {seats.map((s: any) => (
                  <button key={s.id} onClick={() => toggleSeat(s.id)} className="aspect-square rounded-lg flex items-center justify-center text-[10px] font-bold transition-all cursor-pointer hover:scale-110 active:scale-95" style={s.occupied ? {background:"rgba(239,68,68,0.2)",color:"#f87171",border:"1px solid rgba(239,68,68,0.3)"} : {background:"rgba(34,197,94,0.2)",color:"#4ade80",border:"1px solid rgba(34,197,94,0.3)"}}>
                    {s.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
