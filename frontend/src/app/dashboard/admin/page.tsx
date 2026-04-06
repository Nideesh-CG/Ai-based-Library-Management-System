"use client";
import React, { useEffect, useState } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { useAuth } from "@/context/AuthContext";

const API = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [reports, setReports] = useState<any>(null);
  const [books, setBooks] = useState<any[]>([]);

  useEffect(() => {
    fetch(`${API}/analytics/summary`).then(r=>r.json()).then(setStats).catch(()=>{});
    fetch(`${API}/analytics/reports`).then(r=>r.json()).then(setReports).catch(()=>{});
    fetch(`${API}/books/`).then(r=>r.json()).then(d=>setBooks(Array.isArray(d)?d:[])).catch(()=>{});
  }, []);

  return (
    <DashboardLayout role="Admin">
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-1">System Overview</h1>
          <p className="text-muted-foreground">Welcome, <span className="text-primary font-medium">{user?.name||"Admin"}</span> — manage users, policies, and monitor the entire library system.</p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 glass rounded-2xl border border-blue-500/30" style={{background:"linear-gradient(135deg,rgba(59,130,246,0.15),transparent)"}}>
            <div className="flex items-center gap-2 mb-2"><span>📚</span><p className="text-sm text-muted-foreground">Total Books</p></div>
            <h3 className="text-3xl font-bold">{stats?.total_books??'...'}</h3>
          </div>
          <div className="p-5 glass rounded-2xl border border-purple-500/30" style={{background:"linear-gradient(135deg,rgba(147,51,234,0.15),transparent)"}}>
            <div className="flex items-center gap-2 mb-2"><span>👥</span><p className="text-sm text-muted-foreground">Total Users</p></div>
            <h3 className="text-3xl font-bold">{stats?.total_users??'...'}</h3>
          </div>
          <div className="p-5 glass rounded-2xl border border-green-500/30" style={{background:"linear-gradient(135deg,rgba(34,197,94,0.15),transparent)"}}>
            <div className="flex items-center gap-2 mb-2"><span>📖</span><p className="text-sm text-muted-foreground">Active Borrows</p></div>
            <h3 className="text-3xl font-bold">{stats?.active_borrowings??'...'}</h3>
          </div>
          <div className="p-5 glass rounded-2xl border border-red-500/30" style={{background:"linear-gradient(135deg,rgba(239,68,68,0.15),transparent)"}}>
            <div className="flex items-center gap-2 mb-2"><span>⚠️</span><p className="text-sm text-muted-foreground">Overdue</p></div>
            <h3 className="text-3xl font-bold">{stats?.overdue_books??'...'}</h3>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Category Breakdown */}
          <div className="p-6 glass rounded-2xl border border-border">
            <h2 className="text-xl font-bold mb-4">📊 Books by Category</h2>
            {reports?.category_breakdown ? (
              <div className="space-y-3">
                {Object.entries(reports.category_breakdown).map(([cat, count]: any) => (
                  <div key={cat} className="flex items-center gap-3">
                    <span className="text-sm font-medium w-40 truncate">{cat}</span>
                    <div className="flex-1 bg-muted rounded-full h-3">
                      <div className="h-3 rounded-full" style={{width:`${(count/Math.max(...Object.values(reports.category_breakdown) as number[]))*100}%`, background:"linear-gradient(90deg,hsl(var(--primary)),#9333ea)"}}></div>
                    </div>
                    <span className="text-sm text-muted-foreground w-8 text-right">{count as number}</span>
                  </div>
                ))}
              </div>
            ) : <p className="text-muted-foreground text-sm">Loading...</p>}
          </div>

          {/* Top Borrowers */}
          <div className="p-6 glass rounded-2xl border border-border">
            <h2 className="text-xl font-bold mb-4">🏆 Top Borrowers</h2>
            {reports?.top_borrowers ? (
              <div className="space-y-3">
                {reports.top_borrowers.map((b: any, i: number) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-xl border border-border" style={{background:"rgba(255,255,255,0.02)"}}>
                    <span className="text-lg font-bold w-7" style={{color:i===0?"#facc15":i===1?"#94a3b8":"#cd7f32"}}>{i+1}</span>
                    <div className="flex-1"><p className="font-medium text-sm">{b.user}</p></div>
                    <span className="text-sm font-bold text-primary">{b.count} books</span>
                  </div>
                ))}
              </div>
            ) : <p className="text-muted-foreground text-sm">Loading...</p>}
          </div>
        </div>

        {/* Book Inventory */}
        <div className="glass rounded-xl border border-border overflow-hidden">
          <div className="p-4 border-b border-border"><h2 className="font-bold text-lg">📦 Book Inventory</h2></div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted/50 text-muted-foreground"><tr><th className="px-4 py-3">Title</th><th className="px-4 py-3">Author</th><th className="px-4 py-3">Category</th><th className="px-4 py-3">Stock</th><th className="px-4 py-3">Status</th></tr></thead>
              <tbody className="divide-y divide-border">
                {books.map((b,i)=>(<tr key={i} className="hover:bg-muted/30 transition-colors"><td className="px-4 py-3 font-medium">{b.title}</td><td className="px-4 py-3 text-muted-foreground">{b.author}</td><td className="px-4 py-3"><span className="px-2 py-0.5 rounded-full text-xs bg-primary/10 text-primary">{b.category}</span></td><td className="px-4 py-3">{b.available_copies}/{b.total_copies}</td><td className="px-4 py-3"><span className={b.available_copies>0?"px-2 py-0.5 rounded-full text-xs font-medium bg-green-500/10 text-green-400":"px-2 py-0.5 rounded-full text-xs font-medium bg-red-500/10 text-red-400"}>{b.available_copies>0?"Available":"Out of Stock"}</span></td></tr>))}
                {books.length===0&&<tr><td colSpan={5} className="px-4 py-6 text-center text-muted-foreground">Loading...</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
