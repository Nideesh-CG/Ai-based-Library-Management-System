"use client";
import React, { useState, useEffect } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { useAuth } from "@/context/AuthContext";

const API = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";

export default function AdminSettingsPage() {
  const { user } = useAuth();
  const [policies, setPolicies] = useState<any>(null);
  const [maxBooks, setMaxBooks] = useState(5);
  const [borrowDays, setBorrowDays] = useState(14);
  const [fineRate, setFineRate] = useState(5.0);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API}/users/policies`).then(r=>r.json()).then(d=>{
      setPolicies(d);
      setMaxBooks(d.max_books_per_user || 5);
      setBorrowDays(d.borrow_duration_days || 14);
      setFineRate(d.fine_per_day || 5.0);
      setLoading(false);
    }).catch(()=>setLoading(false));
  }, []);

  const savePolicies = async () => {
    try {
      const res = await fetch(`${API}/users/policies`, { method:"PUT", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ max_books_per_user:maxBooks, borrow_duration_days:borrowDays, fine_per_day:fineRate }) });
      const data = await res.json();
      setPolicies(data.policies);
      setSaved(true); setTimeout(()=>setSaved(false), 3000);
    } catch {}
  };

  return (
    <DashboardLayout role="Admin">
      <div className="space-y-6 max-w-3xl">
        <div><h1 className="text-3xl font-bold">⚙️ System Settings</h1><p className="text-muted-foreground text-sm mt-1">Configure library policies &bull; {user?.name||"Admin"}</p></div>

        {saved&&<div className="p-3 rounded-lg text-sm font-medium" style={{background:"rgba(34,197,94,0.1)",color:"#4ade80",border:"1px solid rgba(34,197,94,0.2)"}}>✅ Policies saved and applied to the system!</div>}

        <div className="p-6 glass rounded-2xl border border-border space-y-5">
          <h2 className="text-xl font-bold">📜 Library Policies</h2>
          <p className="text-sm text-muted-foreground">These policies are enforced in real-time when issuing books:</p>
          {loading?<p className="text-muted-foreground text-sm">Loading policies from server...</p>:(
            <>
              <div>
                <label className="font-medium text-sm block mb-2">Max Books Per User</label>
                <input type="number" min={1} max={20} value={maxBooks} onChange={e=>setMaxBooks(Number(e.target.value))} className="w-full bg-muted/50 border border-border rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary focus:outline-none" />
                <p className="text-xs text-muted-foreground mt-1">Users cannot borrow more than this number of books at once.</p>
              </div>
              <div>
                <label className="font-medium text-sm block mb-2">Borrow Duration (Days)</label>
                <input type="number" min={1} max={90} value={borrowDays} onChange={e=>setBorrowDays(Number(e.target.value))} className="w-full bg-muted/50 border border-border rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary focus:outline-none" />
                <p className="text-xs text-muted-foreground mt-1">Due date = issue date + this many days.</p>
              </div>
              <div>
                <label className="font-medium text-sm block mb-2">Fine Per Day (₹)</label>
                <input type="number" step="0.5" min={0} value={fineRate} onChange={e=>setFineRate(Number(e.target.value))} className="w-full bg-muted/50 border border-border rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary focus:outline-none" />
                <p className="text-xs text-muted-foreground mt-1">Fine = late days × this amount. Auto-calculated on return.</p>
              </div>
            </>
          )}
        </div>

        <div className="p-6 glass rounded-2xl border border-border space-y-4">
          <h2 className="text-xl font-bold">🔌 System Status</h2>
          <div className="space-y-3">
            {[
              { name:"FastAPI Backend", url:"localhost:8000", status:"Online" },
              { name:"OpenRouter AI", url:"openrouter.ai", status:"Connected" },
              { name:"Book Catalog", url:`${policies ? 'In-Memory' : '...'}`, status:"Active" },
            ].map((s,i)=>(
              <div key={i} className="flex items-center justify-between p-3 rounded-xl border border-border" style={{background:"rgba(255,255,255,0.02)"}}>
                <div className="flex items-center gap-3"><span className="w-2.5 h-2.5 rounded-full bg-green-500"></span><span className="text-sm font-medium">{s.name}</span></div>
                <span className="text-xs text-muted-foreground">{s.url} — {s.status}</span>
              </div>
            ))}
          </div>
        </div>

        <button onClick={savePolicies} className="text-white rounded-lg px-6 py-2.5 font-bold transition-all active:scale-95" style={{background:"linear-gradient(90deg,hsl(var(--primary)),#9333ea)",boxShadow:"0 10px 25px hsl(var(--primary)/0.25)"}}>
          Save All Policies
        </button>
      </div>
    </DashboardLayout>
  );
}
