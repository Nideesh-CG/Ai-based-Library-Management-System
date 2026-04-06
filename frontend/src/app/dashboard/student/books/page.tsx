"use client";
import React, { useState, useEffect } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { useAuth } from "@/context/AuthContext";

const API = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";

export default function StudentBooksPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState<"borrowed"|"catalog"|"reservations">("borrowed");
  const [books, setBooks] = useState<any[]>([]);
  const [records, setRecords] = useState<any[]>([]);
  const [reservations, setReservations] = useState<any[]>([]);
  const [fines, setFines] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`${API}/books/`).then(r=>r.json()).then(d=>setBooks(Array.isArray(d)?d:[])).catch(()=>{}),
      fetch(`${API}/borrow/records`).then(r=>r.json()).then(d=>setRecords(Array.isArray(d)?d:[])).catch(()=>{}),
      fetch(`${API}/borrow/reservations`).then(r=>r.json()).then(d=>setReservations(Array.isArray(d)?d:[])).catch(()=>{}),
      fetch(`${API}/fines/`).then(r=>r.json()).then(d=>setFines(Array.isArray(d)?d:[])).catch(()=>{}),
    ]).finally(()=>setLoading(false));
  }, []);

  const myBorrows = records.filter(r=>r.status==="Borrowed"||r.status==="Overdue");
  const myFines = fines.filter(f=>f.status==="Unpaid");
  const catFiltered = books.filter(b=>(b.title||"").toLowerCase().includes(search.toLowerCase())||(b.author||"").toLowerCase().includes(search.toLowerCase())||(b.category||"").toLowerCase().includes(search.toLowerCase()));

  const reserveBook = async (book: any) => {
    try {
      const res = await fetch(`${API}/borrow/reserve`, { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ user:user?.name||"Student", book:book.title }) });
      const data = await res.json();
      setReservations(prev=>[data.reservation,...prev]);
      setMsg(`✅ "${book.title}" reserved!`);
    } catch { setMsg("⚠️ Failed to reserve."); }
    setTimeout(()=>setMsg(""),3000);
  };

  const payFine = async (fineId: number) => {
    try {
      const res = await fetch(`${API}/fines/pay`, { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ fine_id:fineId }) });
      const data = await res.json();
      setFines(prev=>prev.map(f=>f.id===fineId?data.fine:f));
      setMsg(`✅ ${data.message}`);
    } catch { setMsg("⚠️ Payment failed."); }
    setTimeout(()=>setMsg(""),3000);
  };

  const tabStyle = (active: boolean) => active ? {background:"linear-gradient(90deg,hsl(var(--primary)),#9333ea)",color:"white"} : {background:"hsl(var(--muted)/0.5)",color:"hsl(var(--muted-foreground))"};

  return (
    <DashboardLayout role="Student">
      <div className="space-y-6">
        <div><h1 className="text-3xl font-bold">📚 My Books</h1><p className="text-muted-foreground text-sm mt-1">{user?.name||"Student"}&apos;s library • {myBorrows.length} borrowed</p></div>
        {msg&&<div className="p-3 rounded-lg text-sm font-medium" style={msg.startsWith("✅")?{background:"rgba(34,197,94,0.1)",color:"#4ade80",border:"1px solid rgba(34,197,94,0.2)"}:{background:"rgba(239,68,68,0.1)",color:"#f87171",border:"1px solid rgba(239,68,68,0.2)"}}>{msg}</div>}

        <div className="flex gap-2 flex-wrap">
          {(["borrowed","catalog","reservations"] as const).map(t=>(
            <button key={t} onClick={()=>setTab(t)} className="px-4 py-2 rounded-lg text-sm font-medium transition-all" style={tabStyle(tab===t)}>
              {t==="borrowed"?`📖 Borrowed (${myBorrows.length})`:t==="catalog"?`🔍 Catalog (${books.length})`:`📋 Reservations (${reservations.length})`}
            </button>
          ))}
        </div>

        {loading&&<p className="text-muted-foreground text-sm">Loading...</p>}

        {/* Fines Alert */}
        {myFines.length>0&&<div className="p-4 rounded-xl border" style={{background:"rgba(239,68,68,0.05)",borderColor:"rgba(239,68,68,0.2)"}}>
          <h3 className="font-bold text-sm mb-2" style={{color:"#f87171"}}>⚠️ Outstanding Fines ({myFines.length})</h3>
          <div className="space-y-2">
            {myFines.map(f=>(<div key={f.id} className="flex justify-between items-center text-sm"><span>{f.book} — <strong>${f.amount.toFixed(2)}</strong> ({f.days_overdue} days overdue)</span><button onClick={()=>payFine(f.id)} className="px-3 py-1 rounded-lg text-xs font-medium bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors">Pay Now</button></div>))}
          </div>
        </div>}

        {!loading&&tab==="borrowed"&&(
          <div className="space-y-3">
            {myBorrows.length===0?<div className="text-center py-10 text-muted-foreground"><p className="text-4xl mb-2">📭</p><p>No active borrows. Browse the catalog to find books!</p></div>:myBorrows.map((r,i)=>(
              <div key={i} className="p-4 glass rounded-xl border border-border flex justify-between items-center gap-4">
                <div><h3 className="font-bold">{r.book}</h3><p className="text-xs text-muted-foreground">Borrowed: {r.borrow_date} • Due: {r.due_date}</p></div>
                <span className={r.status==="Overdue"?"px-3 py-1 rounded-full text-xs font-medium bg-red-500/10 text-red-400":"px-3 py-1 rounded-full text-xs font-medium bg-blue-500/10 text-blue-400"}>{r.status}</span>
              </div>
            ))}
          </div>
        )}

        {!loading&&tab==="catalog"&&(
          <div className="space-y-4">
            <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by title, author, or category..." className="w-full bg-muted/50 border border-border rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-primary focus:outline-none" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {catFiltered.map(b=>(
                <div key={b.id} className="p-4 glass rounded-xl border border-border hover:border-primary/40 transition-all group">
                  <h3 className="font-bold text-sm group-hover:text-primary transition-colors">{b.title}</h3>
                  <p className="text-xs text-muted-foreground">{b.author}</p>
                  <span className="inline-block text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full mt-2">{b.category}</span>
                  <div className="flex justify-between items-center mt-3">
                    <span className="text-xs text-muted-foreground">{b.available_copies}/{b.total_copies} available</span>
                    <button onClick={()=>reserveBook(b)} className={b.available_copies>0?"text-xs px-3 py-1.5 rounded-lg font-medium bg-primary text-primary-foreground hover:bg-primary/90 active:scale-95 transition-all":"text-xs px-3 py-1.5 rounded-lg font-medium bg-muted text-muted-foreground cursor-not-allowed"} disabled={b.available_copies===0}>
                      {b.available_copies>0?"Reserve":"Unavailable"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {!loading&&tab==="reservations"&&(
          <div className="space-y-3">
            {reservations.length===0?<p className="text-center py-10 text-muted-foreground">No reservations yet.</p>:reservations.map((r,i)=>(
              <div key={i} className="p-4 glass rounded-xl border border-border flex justify-between items-center">
                <div><h3 className="font-bold text-sm">{r.book}</h3><p className="text-xs text-muted-foreground">Reserved: {r.reserved_date}</p></div>
                <span className={r.status==="Pending"?"px-3 py-1 rounded-full text-xs font-medium bg-yellow-500/10 text-yellow-400":"px-3 py-1 rounded-full text-xs font-medium bg-green-500/10 text-green-400"}>{r.status}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
