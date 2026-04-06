"use client";
import React, { useState, useEffect } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { useAuth } from "@/context/AuthContext";

const API = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";

export default function LibrarianManagePage() {
  const { user } = useAuth();
  const [books, setBooks] = useState<any[]>([]);
  const [records, setRecords] = useState<any[]>([]);
  const [fines, setFines] = useState<any[]>([]);
  const [issueUser, setIssueUser] = useState("");
  const [issueBook, setIssueBook] = useState("");
  const [returnId, setReturnId] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`${API}/books/`).then(r=>r.json()).then(d=>setBooks(Array.isArray(d)?d:[])).catch(()=>{}),
      fetch(`${API}/borrow/records`).then(r=>r.json()).then(d=>setRecords(Array.isArray(d)?d:[])).catch(()=>{}),
      fetch(`${API}/fines/`).then(r=>r.json()).then(d=>setFines(Array.isArray(d)?d:[])).catch(()=>{}),
    ]).finally(()=>setLoading(false));
  }, []);

  const issueBookHandler = async () => {
    if(!issueUser||!issueBook){setMsg("⚠️ Select a user and book.");setTimeout(()=>setMsg(""),3000);return;}
    try {
      const res = await fetch(`${API}/borrow/issue`, { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ user:issueUser, book:issueBook }) });
      const data = await res.json();
      setRecords(prev=>[data.record,...prev]);
      setMsg(`✅ "${issueBook}" issued to ${issueUser}`);
      setIssueUser(""); setIssueBook("");
    } catch { setMsg("⚠️ Failed to issue."); }
    setTimeout(()=>setMsg(""),3000);
  };

  const returnHandler = async () => {
    if(!returnId){setMsg("⚠️ Select a record to return.");setTimeout(()=>setMsg(""),3000);return;}
    try {
      const res = await fetch(`${API}/borrow/return`, { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ borrow_id:returnId }) });
      const data = await res.json();
      setRecords(prev=>prev.map(r=>r.id===returnId?data.record:r));
      setMsg(`✅ Book returned successfully!`);
      setReturnId("");
    } catch { setMsg("⚠️ Return failed."); }
    setTimeout(()=>setMsg(""),3000);
  };

  const collectFine = async (fineId: number) => {
    try {
      const res = await fetch(`${API}/fines/pay`, { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ fine_id:fineId }) });
      const data = await res.json();
      setFines(prev=>prev.map(f=>f.id===fineId?data.fine:f));
      setMsg(`✅ ${data.message}`);
    } catch { setMsg("⚠️ Failed to collect fine."); }
    setTimeout(()=>setMsg(""),3000);
  };

  const waiveFine = async (fineId: number) => {
    try {
      const res = await fetch(`${API}/fines/waive`, { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ fine_id:fineId }) });
      const data = await res.json();
      setFines(prev=>prev.map(f=>f.id===fineId?data.fine:f));
      setMsg(`✅ ${data.message}`);
    } catch { setMsg("⚠️ Failed."); }
    setTimeout(()=>setMsg(""),3000);
  };

  const activeRecords = records.filter(r=>r.status==="Borrowed"||r.status==="Overdue");
  const unpaidFines = fines.filter(f=>f.status==="Unpaid");

  return (
    <DashboardLayout role="Librarian">
      <div className="space-y-6">
        <div><h1 className="text-3xl font-bold">🔄 Issue &amp; Return Center</h1><p className="text-muted-foreground text-sm mt-1">Managed by {user?.name||"Librarian"} • {records.length} total transactions</p></div>
        {msg&&<div className="p-3 rounded-lg text-sm font-medium" style={msg.startsWith("✅")?{background:"rgba(34,197,94,0.1)",color:"#4ade80",border:"1px solid rgba(34,197,94,0.2)"}:{background:"rgba(239,68,68,0.1)",color:"#f87171",border:"1px solid rgba(239,68,68,0.2)"}}>{msg}</div>}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Issue Book */}
          <div className="p-6 glass rounded-2xl border border-border space-y-4">
            <h2 className="text-lg font-bold">📤 Issue Book</h2>
            <input value={issueUser} onChange={e=>setIssueUser(e.target.value)} placeholder="Student/Faculty Name" className="w-full bg-muted/50 border border-border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary focus:outline-none" />
            <select value={issueBook} onChange={e=>setIssueBook(e.target.value)} className="w-full bg-muted/50 border border-border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary focus:outline-none">
              <option value="">Select a book...</option>
              {books.filter(b=>b.available_copies>0).map(b=>(<option key={b.id} value={b.title}>{b.title} ({b.available_copies} avail.)</option>))}
            </select>
            <button onClick={issueBookHandler} className="w-full text-white rounded-lg px-4 py-2 font-medium active:scale-95 transition-all" style={{background:"linear-gradient(90deg,hsl(var(--primary)),#9333ea)"}}>Issue Book</button>
          </div>

          {/* Return Book */}
          <div className="p-6 glass rounded-2xl border border-border space-y-4">
            <h2 className="text-lg font-bold">📥 Return Book</h2>
            <select value={returnId} onChange={e=>setReturnId(e.target.value)} className="w-full bg-muted/50 border border-border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary focus:outline-none">
              <option value="">Select borrow record...</option>
              {activeRecords.map(r=>(<option key={r.id} value={r.id}>{r.id}: {r.book} → {r.user} ({r.status})</option>))}
            </select>
            <button onClick={returnHandler} className="w-full text-white rounded-lg px-4 py-2 font-medium active:scale-95 transition-all" style={{background:"linear-gradient(90deg,#22c55e,#16a34a)"}}>Accept Return</button>
          </div>
        </div>

        {/* Fine Collection */}
        {unpaidFines.length>0 && (
          <div className="glass rounded-xl border border-border overflow-hidden">
            <div className="p-4 border-b border-border"><h2 className="font-bold text-lg">💰 Unpaid Fines ({unpaidFines.length})</h2></div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-muted/50 text-muted-foreground"><tr><th className="px-4 py-3">User</th><th className="px-4 py-3">Book</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Days Overdue</th><th className="px-4 py-3 text-right">Actions</th></tr></thead>
                <tbody className="divide-y divide-border">
                  {unpaidFines.map(f=>(
                    <tr key={f.id} className="hover:bg-muted/30"><td className="px-4 py-3 font-medium">{f.user}</td><td className="px-4 py-3 text-muted-foreground">{f.book}</td><td className="px-4 py-3 font-bold" style={{color:"#f87171"}}>${f.amount.toFixed(2)}</td><td className="px-4 py-3">{f.days_overdue}</td>
                    <td className="px-4 py-3 text-right space-x-2"><button onClick={()=>collectFine(f.id)} className="px-2 py-1 text-xs rounded bg-green-500/10 text-green-400 hover:bg-green-500/20">Collect</button><button onClick={()=>waiveFine(f.id)} className="px-2 py-1 text-xs rounded bg-yellow-500/10 text-yellow-400 hover:bg-yellow-500/20">Waive</button></td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Transaction History */}
        <div className="glass rounded-xl border border-border overflow-hidden">
          <div className="p-4 border-b border-border"><h2 className="font-bold text-lg">📋 Transaction History</h2></div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted/50 text-muted-foreground"><tr><th className="px-4 py-3">ID</th><th className="px-4 py-3">User</th><th className="px-4 py-3">Book</th><th className="px-4 py-3">Borrowed</th><th className="px-4 py-3">Due</th><th className="px-4 py-3">Status</th></tr></thead>
              <tbody className="divide-y divide-border">
                {loading&&<tr><td colSpan={6} className="px-4 py-6 text-center text-muted-foreground">Loading...</td></tr>}
                {records.map(r=>(
                  <tr key={r.id} className="hover:bg-muted/30 transition-colors"><td className="px-4 py-3 font-mono text-xs">{r.id}</td><td className="px-4 py-3 font-medium">{r.user}</td><td className="px-4 py-3 text-muted-foreground">{r.book}</td><td className="px-4 py-3 text-muted-foreground">{r.borrow_date}</td><td className="px-4 py-3 text-muted-foreground">{r.due_date}</td>
                  <td className="px-4 py-3"><span className={r.status==="Returned"?"px-2 py-0.5 rounded-full text-xs font-medium bg-green-500/10 text-green-400":r.status==="Overdue"?"px-2 py-0.5 rounded-full text-xs font-medium bg-red-500/10 text-red-400":"px-2 py-0.5 rounded-full text-xs font-medium bg-blue-500/10 text-blue-400"}>{r.status}</span></td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
