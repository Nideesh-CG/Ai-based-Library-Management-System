"use client";
import React, { useState } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { useAuth } from "@/context/AuthContext";

const API = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";

export default function FacultyDashboard() {
  const { user } = useAuth();
  const [graphTopic, setGraphTopic] = useState("");
  const [graphData, setGraphData] = useState("");
  const [loadingGraph, setLoadingGraph] = useState(false);
  const [requestText, setRequestText] = useState("");
  const [requestMsg, setRequestMsg] = useState("");

  const generateGraph = async () => {
    if (!graphTopic.trim()) return;
    setLoadingGraph(true);
    setGraphData("");
    try {
      const res = await fetch(`${API}/ai/knowledge-graph`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ topic: graphTopic }) });
      if (!res.ok) throw new Error("API error");
      const data = await res.json();
      setGraphData(typeof data.graph === "string" ? data.graph : JSON.stringify(data.graph, null, 2));
    } catch {
      setGraphData("⚠️ Could not reach AI service. Make sure the backend is running on port 8000.");
    }
    setLoadingGraph(false);
  };

  const submitRequest = () => {
    if (!requestText.trim()) return;
    setRequestMsg("✅ Request submitted! The library team will review your request shortly.");
    setRequestText("");
    setTimeout(() => setRequestMsg(""), 4000);
  };

  return (
    <DashboardLayout role="Faculty">
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-1">🧪 Research Hub</h1>
          <p className="text-muted-foreground">Welcome, Prof. <span className="text-primary font-medium">{user?.name || "Professor"}</span>. Explore knowledge networks and access research tools.</p>
        </div>

        {/* FEATURE 3: Knowledge Graph Explorer */}
        <div className="p-6 glass rounded-2xl border border-border relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 rounded-full blur-3xl -z-10" style={{background:"rgba(147,51,234,0.08)"}}></div>
          <div className="flex items-center gap-3 mb-4">
            <span className="text-2xl">🧠</span>
            <h2 className="text-xl font-bold">Knowledge Graph Explorer</h2>
            <span className="text-xs px-2 py-0.5 rounded-full font-mono font-bold" style={{background:"rgba(34,197,94,0.1)",color:"#4ade80",border:"1px solid rgba(34,197,94,0.2)"}}>LIVE AI</span>
          </div>
          <div className="flex gap-3 mb-4">
            <input value={graphTopic} onChange={e => setGraphTopic(e.target.value)} onKeyDown={e => e.key === "Enter" && generateGraph()} placeholder="Enter research topic (e.g. Artificial Intelligence, Quantum Physics...)" className="flex-1 bg-muted/50 border border-border rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-primary focus:outline-none" />
            <button onClick={generateGraph} disabled={loadingGraph} className="text-white rounded-xl px-5 py-2.5 font-medium transition-all active:scale-95 disabled:opacity-50 whitespace-nowrap" style={{background:"linear-gradient(to right, hsl(var(--primary)), #9333ea)"}}>
              {loadingGraph ? "⏳ Mapping..." : "🗺️ Generate Graph"}
            </button>
          </div>
          {loadingGraph && (
            <div className="flex items-center gap-3 text-muted-foreground text-sm py-6">
              <div className="w-4 h-4 border-2 border-t-transparent rounded-full animate-spin" style={{borderColor:"#9333ea",borderTopColor:"transparent"}}></div>
              AI is mapping knowledge connections for &quot;{graphTopic}&quot;...
            </div>
          )}
          {graphData && <div className="p-4 rounded-xl border border-border text-sm leading-relaxed whitespace-pre-wrap" style={{background:"hsl(var(--card) / 0.8)"}}>{graphData}</div>}
          {!graphData && !loadingGraph && <p className="text-sm text-muted-foreground italic text-center py-6">Enter a research topic above to discover related fields, key books, and knowledge connections using AI.</p>}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 glass rounded-2xl border border-border">
            <h2 className="text-xl font-bold mb-4">📝 Request Research Materials</h2>
            {requestMsg && <div className="p-3 rounded-lg text-sm font-medium mb-3" style={{background:"rgba(34,197,94,0.1)",color:"#4ade80",border:"1px solid rgba(34,197,94,0.2)"}}>{requestMsg}</div>}
            <textarea value={requestText} onChange={e => setRequestText(e.target.value)} className="w-full h-32 bg-muted/50 border border-border rounded-xl p-3 text-sm focus:ring-2 focus:ring-primary focus:outline-none mb-3 resize-none" placeholder="Describe the materials, books, journals, or datasets you need..."></textarea>
            <button onClick={submitRequest} className="text-white px-4 py-2 rounded-lg font-medium transition-all active:scale-95" style={{background:"linear-gradient(to right, hsl(var(--primary)), #9333ea)"}}>Submit Request</button>
          </div>

          <div className="p-6 glass rounded-2xl border border-border">
            <h2 className="text-xl font-bold mb-4">📄 Digital Resources</h2>
            <div className="space-y-3">
              {[
                { name: "IEEE Xplore Digital Library", desc: "Engineering & CS papers" },
                { name: "ACM Digital Library", desc: "Computing research" },
                { name: "ArXiv Preprint Server", desc: "Open-access preprints" },
                { name: "Google Scholar Portal", desc: "Cross-discipline search" },
                { name: "PubMed Central", desc: "Biomedical literature" },
              ].map((r, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-xl border border-border text-sm hover:bg-muted/30 transition-all cursor-pointer group" style={{background:"rgba(255,255,255,0.02)"}}>
                  <div><p className="font-medium group-hover:text-primary transition-colors">{r.name}</p><p className="text-xs text-muted-foreground">{r.desc}</p></div>
                  <span className="text-primary text-xs opacity-0 group-hover:opacity-100 transition-opacity">Access →</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
