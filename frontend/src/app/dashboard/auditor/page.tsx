"use client";
import React, { useState, useEffect } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { useAuth } from "@/context/AuthContext";

const API = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";

export default function AuditorDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [finesSummary, setFinesSummary] = useState<any>(null);
  const [auditSummary, setAuditSummary] = useState<any>(null);
  const [demandTopics, setDemandTopics] = useState("Machine Learning, Data Structures, Quantum Computing");
  const [predictions, setPredictions] = useState("");
  const [loadingAI, setLoadingAI] = useState(false);

  useEffect(() => {
    fetch(`${API}/analytics/summary`).then(r=>r.json()).then(setStats).catch(()=>{});
    fetch(`${API}/fines/summary`).then(r=>r.json()).then(setFinesSummary).catch(()=>{});
    fetch(`${API}/audit/summary`).then(r=>r.json()).then(setAuditSummary).catch(()=>{});
  }, []);

  const runPrediction = async () => {
    if(!demandTopics.trim()) return;
    setLoadingAI(true); setPredictions("");
    try {
      const topics = demandTopics.split(",").map(t=>t.trim()).filter(Boolean);
      const res = await fetch(`${API}/ai/demand-prediction`, { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ topics }) });
      if(!res.ok) throw new Error();
      const data = await res.json();
      setPredictions(data.predictions||"No predictions returned.");
    } catch { setPredictions("⚠️ Could not reach AI service."); }
    setLoadingAI(false);
  };

  return (
    <DashboardLayout role="Auditor">
      <div className="space-y-8">
        <div><h1 className="text-3xl font-bold mb-1">📊 Audit &amp; Compliance Dashboard</h1><p className="text-muted-foreground">Welcome, <span className="text-primary font-medium">{user?.name||"Auditor"}</span>. Verify transactions, monitor compliance, and run AI forecasting.</p></div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 glass rounded-2xl border border-blue-500/30" style={{background:"linear-gradient(135deg,rgba(59,130,246,0.15),transparent)"}}><div className="flex items-center gap-2 mb-1"><span>📚</span><p className="text-xs text-muted-foreground">Total Books</p></div><h3 className="text-2xl font-bold">{stats?.total_books??'...'}</h3></div>
          <div className="p-5 glass rounded-2xl border border-green-500/30" style={{background:"linear-gradient(135deg,rgba(34,197,94,0.15),transparent)"}}><div className="flex items-center gap-2 mb-1"><span>💰</span><p className="text-xs text-muted-foreground">Fines Collected</p></div><h3 className="text-2xl font-bold" style={{color:"#4ade80"}}>${finesSummary?.collected?.toFixed(2)??'...'}</h3></div>
          <div className="p-5 glass rounded-2xl border border-red-500/30" style={{background:"linear-gradient(135deg,rgba(239,68,68,0.15),transparent)"}}><div className="flex items-center gap-2 mb-1"><span>⚠️</span><p className="text-xs text-muted-foreground">Outstanding</p></div><h3 className="text-2xl font-bold" style={{color:"#f87171"}}>${finesSummary?.outstanding?.toFixed(2)??'...'}</h3></div>
          <div className="p-5 glass rounded-2xl border border-purple-500/30" style={{background:"linear-gradient(135deg,rgba(147,51,234,0.15),transparent)"}}><div className="flex items-center gap-2 mb-1"><span>📋</span><p className="text-xs text-muted-foreground">Audit Events</p></div><h3 className="text-2xl font-bold">{auditSummary?.total_events??'...'}</h3></div>
        </div>

        {/* Audit Summary */}
        {auditSummary && (
          <div className="p-6 glass rounded-2xl border border-border">
            <h2 className="text-xl font-bold mb-4">🔍 Activity Breakdown</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {Object.entries(auditSummary.action_breakdown||{}).map(([action, count]: any) => (
                <div key={action} className="p-3 rounded-xl border border-border text-center" style={{background:"rgba(255,255,255,0.02)"}}>
                  <p className="text-lg font-bold text-primary">{count}</p>
                  <p className="text-[10px] text-muted-foreground mt-1">{action.replace(/_/g," ")}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* FEATURE 5: AI Demand Prediction */}
        <div className="p-6 glass rounded-2xl border border-border relative overflow-hidden">
          <div className="absolute bottom-0 left-0 w-80 h-80 rounded-full blur-3xl -z-10" style={{background:"rgba(59,130,246,0.08)"}}></div>
          <div className="flex items-center gap-3 mb-4">
            <span className="text-2xl">🔮</span><h2 className="text-xl font-bold">AI Book Demand Prediction</h2>
            <span className="text-xs px-2 py-0.5 rounded-full font-mono font-bold" style={{background:"rgba(34,197,94,0.1)",color:"#4ade80",border:"1px solid rgba(34,197,94,0.2)"}}>LIVE AI</span>
          </div>
          <div className="flex gap-3 mb-4">
            <input value={demandTopics} onChange={e=>setDemandTopics(e.target.value)} onKeyDown={e=>e.key==="Enter"&&runPrediction()} placeholder="Topics separated by commas..." className="flex-1 bg-muted/50 border border-border rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-primary focus:outline-none" />
            <button onClick={runPrediction} disabled={loadingAI} className="text-white rounded-xl px-5 py-2.5 font-medium active:scale-95 disabled:opacity-50 whitespace-nowrap transition-all" style={{background:"linear-gradient(90deg,hsl(var(--primary)),#9333ea)"}}>{loadingAI?"⏳ Predicting...":"🔮 Run Prediction"}</button>
          </div>
          {loadingAI&&<div className="flex items-center gap-3 text-muted-foreground text-sm py-4"><div className="w-4 h-4 border-2 border-t-transparent rounded-full animate-spin" style={{borderColor:"#3b82f6",borderTopColor:"transparent"}}></div>AI is analyzing demand patterns...</div>}
          {predictions&&<div className="p-4 rounded-xl border border-border text-sm leading-relaxed whitespace-pre-wrap" style={{background:"hsl(var(--card)/0.8)"}}>{predictions}</div>}
          {!predictions&&!loadingAI&&<p className="text-sm text-muted-foreground italic">Enter topics above and click Run Prediction to get AI-powered demand forecasts.</p>}
        </div>
      </div>
    </DashboardLayout>
  );
}
