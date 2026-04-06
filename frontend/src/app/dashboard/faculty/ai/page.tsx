"use client";
import React, { useState } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { useAuth } from "@/context/AuthContext";

const API = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";

export default function FacultyAIPage() {
  const { user } = useAuth();
  const userName = user?.name || "Professor";
  const [query, setQuery] = useState("");
  const [conversation, setConversation] = useState<{ role: string; content: string }[]>([
    { role: "assistant", content: `Hello, Prof. ${userName}! I'm your AI Research Assistant powered by OpenRouter. I can help with:\n\n• Literature reviews and summaries\n• Research methodology guidance\n• Citation and paper suggestions\n• Topic exploration\n\nWhat would you like to explore today?` },
  ]);
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!query.trim() || loading) return;
    const userMsg = query;
    setConversation(prev => [...prev, { role: "user", content: userMsg }]);
    setQuery("");
    setLoading(true);
    try {
      const res = await fetch(`${API}/ai/research-assistant`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: userMsg, context: "" }) });
      if (!res.ok) throw new Error("API error");
      const data = await res.json();
      setConversation(prev => [...prev, { role: "assistant", content: data.response || "No response from AI." }]);
    } catch {
      setConversation(prev => [...prev, { role: "assistant", content: "⚠️ Could not reach the AI service. Make sure the backend is running on port 8000." }]);
    }
    setLoading(false);
  };

  return (
    <DashboardLayout role="Faculty">
      <div className="space-y-6 max-w-4xl">
        <div>
          <h1 className="text-3xl font-bold">🤖 AI Research Assistant</h1>
          <p className="text-muted-foreground text-sm mt-1">Powered by OpenRouter AI • Prof. {userName}</p>
        </div>

        <div className="glass rounded-2xl border border-border flex flex-col" style={{ height: "520px" }}>
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {conversation.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className="max-w-[80%] p-4 rounded-2xl text-sm leading-relaxed" style={msg.role === "user" ? {background:"linear-gradient(to right, hsl(var(--primary)), #9333ea)", color:"white", borderBottomRightRadius:"4px"} : {background:"hsl(var(--muted) / 0.5)", border:"1px solid hsl(var(--border))", borderBottomLeftRadius:"4px"}}>
                  <div className="whitespace-pre-wrap">{msg.content}</div>
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="p-4 rounded-2xl border border-border" style={{background:"hsl(var(--muted) / 0.5)", borderBottomLeftRadius:"4px"}}>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <div className="w-3 h-3 border-2 border-t-transparent rounded-full animate-spin" style={{borderColor:"hsl(var(--primary))",borderTopColor:"transparent"}}></div>
                    AI is thinking...
                  </div>
                </div>
              </div>
            )}
          </div>
          <div className="p-4 border-t border-border flex gap-3">
            <input value={query} onChange={e => setQuery(e.target.value)} onKeyDown={e => e.key === "Enter" && handleSend()} placeholder="Ask about research topics, methodologies, papers..." className="flex-1 bg-muted/50 border border-border rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-primary focus:outline-none" />
            <button onClick={handleSend} disabled={loading} className="text-white rounded-xl px-5 py-2.5 font-medium transition-all active:scale-95 disabled:opacity-50" style={{background:"linear-gradient(to right, hsl(var(--primary)), #9333ea)"}}>Send</button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { label: "📚 Literature Review", prompt: "Help me write a comprehensive literature review on machine learning in healthcare" },
            { label: "🔬 Methodology Guide", prompt: "What research methodology should I use for an experimental study on student learning outcomes?" },
            { label: "📝 Citation Search", prompt: "Suggest key academic papers on natural language processing and transformer architectures" },
          ].map((action, i) => (
            <button key={i} onClick={() => setQuery(action.prompt)} className="p-4 glass rounded-xl border border-border text-left hover:border-primary/40 transition-colors group">
              <p className="font-medium text-sm mb-1 group-hover:text-primary transition-colors">{action.label}</p>
              <p className="text-xs text-muted-foreground line-clamp-2">{action.prompt}</p>
            </button>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
