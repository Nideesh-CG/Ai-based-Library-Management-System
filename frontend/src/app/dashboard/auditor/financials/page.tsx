"use client";
import React, { useState, useEffect } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { useAuth } from "@/context/AuthContext";

const API = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";

export default function AuditorFinancialsPage() {
  const { user } = useAuth();
  const [fines, setFines] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [finesSummary, setFinesSummary] = useState<any>(null);
  const [logFilter, setLogFilter] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`${API}/fines/`).then(r=>r.json()).then(d=>setFines(Array.isArray(d)?d:[])).catch(()=>{}),
      fetch(`${API}/audit/logs`).then(r=>r.json()).then(d=>setLogs(Array.isArray(d)?d:[])).catch(()=>{}),
      fetch(`${API}/fines/summary`).then(r=>r.json()).then(setFinesSummary).catch(()=>{}),
    ]).finally(()=>setLoading(false));
  }, []);

  const filteredLogs = logFilter ? logs.filter(l => l.action === logFilter) : logs;
  const uniqueActions = Array.from(new Set(logs.map(l=>l.action)));

  return (
    <DashboardLayout role="Auditor">
      <div className="space-y-6">
        <div><h1 className="text-3xl font-bold">💰 Financial &amp; Audit Report</h1><p className="text-muted-foreground text-sm mt-1">Reviewed by {user?.name||"Auditor"}</p></div>

        {/* Fine Summary */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 glass rounded-xl border border-green-500/30"><p className="text-xs text-muted-foreground">Fines Collected</p><h3 className="text-2xl font-bold mt-1" style={{color:"#4ade80"}}>${finesSummary?.collected?.toFixed(2)??'...'}</h3></div>
          <div className="p-4 glass rounded-xl border border-red-500/30"><p className="text-xs text-muted-foreground">Outstanding</p><h3 className="text-2xl font-bold mt-1" style={{color:"#f87171"}}>${finesSummary?.outstanding?.toFixed(2)??'...'}</h3></div>
          <div className="p-4 glass rounded-xl border border-yellow-500/30"><p className="text-xs text-muted-foreground">Waived</p><h3 className="text-2xl font-bold mt-1" style={{color:"#facc15"}}>${finesSummary?.waived?.toFixed(2)??'...'}</h3></div>
          <div className="p-4 glass rounded-xl border border-blue-500/30"><p className="text-xs text-muted-foreground">Total Fines</p><h3 className="text-2xl font-bold mt-1 text-primary">${finesSummary?.total_fines?.toFixed(2)??'...'}</h3></div>
        </div>

        {/* All Fines */}
        <div className="glass rounded-xl border border-border overflow-hidden">
          <div className="p-4 border-b border-border"><h2 className="font-bold text-lg">📋 Fine Records</h2></div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted/50 text-muted-foreground"><tr><th className="px-4 py-3">ID</th><th className="px-4 py-3">User</th><th className="px-4 py-3">Book</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Days Overdue</th><th className="px-4 py-3">Status</th></tr></thead>
              <tbody className="divide-y divide-border">
                {fines.map(f=>(
                  <tr key={f.id} className="hover:bg-muted/30"><td className="px-4 py-3 font-mono text-xs">F-{String(f.id).padStart(3,'0')}</td><td className="px-4 py-3 font-medium">{f.user}</td><td className="px-4 py-3 text-muted-foreground">{f.book}</td><td className="px-4 py-3 font-bold" style={{color:"#f87171"}}>${f.amount.toFixed(2)}</td><td className="px-4 py-3">{f.days_overdue}</td>
                  <td className="px-4 py-3"><span className={f.status==="Paid"?"px-2 py-0.5 rounded-full text-xs font-medium bg-green-500/10 text-green-400":f.status==="Unpaid"?"px-2 py-0.5 rounded-full text-xs font-medium bg-red-500/10 text-red-400":"px-2 py-0.5 rounded-full text-xs font-medium bg-yellow-500/10 text-yellow-400"}>{f.status}</span></td></tr>
                ))}
                {loading&&<tr><td colSpan={6} className="px-4 py-6 text-center text-muted-foreground">Loading...</td></tr>}
              </tbody>
            </table>
          </div>
        </div>

        {/* Audit Logs */}
        <div className="glass rounded-xl border border-border overflow-hidden">
          <div className="p-4 border-b border-border flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
            <h2 className="font-bold text-lg">📜 System Audit Logs</h2>
            <select value={logFilter} onChange={e=>setLogFilter(e.target.value)} className="bg-muted/50 border border-border rounded-lg px-3 py-1.5 text-sm">
              <option value="">All Actions</option>
              {uniqueActions.map(a=>(<option key={a} value={a}>{a.replace(/_/g," ")}</option>))}
            </select>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted/50 text-muted-foreground"><tr><th className="px-4 py-3">Timestamp</th><th className="px-4 py-3">User</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Action</th><th className="px-4 py-3">Details</th></tr></thead>
              <tbody className="divide-y divide-border">
                {filteredLogs.map(l=>(
                  <tr key={l.id} className="hover:bg-muted/30 transition-colors"><td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">{l.timestamp}</td><td className="px-4 py-3 font-medium">{l.user}</td><td className="px-4 py-3"><span className="px-2 py-0.5 rounded-full text-xs bg-primary/10 text-primary">{l.role}</span></td>
                  <td className="px-4 py-3"><span className="px-2 py-0.5 rounded text-xs font-mono bg-muted">{l.action}</span></td><td className="px-4 py-3 text-muted-foreground text-xs">{l.details}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
