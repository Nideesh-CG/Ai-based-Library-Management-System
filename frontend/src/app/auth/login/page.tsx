"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

const API = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { login } = useAuth();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email || !password) { setError("Email and password are required."); return; }

    setLoading(true);
    try {
      const res = await fetch(`${API}/users/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.detail || "Login failed.");
        setLoading(false);
        return;
      }
      login(data.user.name, data.user.email, data.user.role);
      router.push(`/dashboard/${data.user.role.toLowerCase()}`);
    } catch {
      setError("Could not connect to the server. Make sure the backend is running on port 8000.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-purple-500/5 to-background"></div>
      <div className="absolute top-20 left-20 w-72 h-72 bg-primary/10 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-20 right-20 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse"></div>

      <div className="relative z-10 w-full max-w-md p-8 glass rounded-2xl border border-border shadow-2xl">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-primary to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-primary/30">
            <span className="text-2xl font-bold text-white">📚</span>
          </div>
          <h1 className="text-2xl font-bold">Smart Library System</h1>
          <p className="text-muted-foreground text-sm mt-1">Sign in to your account</p>
        </div>

        {error && <div className="p-3 rounded-lg text-sm mb-4" style={{background:"rgba(239,68,68,0.1)",color:"#f87171",border:"1px solid rgba(239,68,68,0.2)"}}>{error}</div>}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-1 block">Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required className="w-full bg-input/50 border border-border rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-primary focus:outline-none transition-all placeholder:text-muted-foreground/50" placeholder="you@university.edu" />
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} required className="w-full bg-input/50 border border-border rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-primary focus:outline-none transition-all placeholder:text-muted-foreground/50" placeholder="••••••••" />
          </div>
          <button type="submit" disabled={loading} className="w-full text-white font-bold rounded-lg px-4 py-3 shadow-lg transition-all mt-2 active:scale-[0.98] disabled:opacity-50" style={{background:"linear-gradient(90deg,hsl(var(--primary)),#9333ea)",boxShadow:"0 10px 25px hsl(var(--primary) / 0.25)"}}>
            {loading ? "Signing in..." : "Sign In"}
          </button>
          <div className="text-center text-sm text-muted-foreground mt-4">
            Don&apos;t have an account? <Link href="/auth/register" className="text-primary hover:underline">Register</Link>
          </div>
        </form>

        <div className="mt-6 p-3 rounded-lg border border-border text-xs text-muted-foreground" style={{background:"rgba(255,255,255,0.02)"}}>
          <p className="font-medium mb-1">Demo Accounts (password: pass123)</p>
          <p>• alex.j@university.edu (Student)</p>
          <p>• sarah.chen@university.edu (Faculty)</p>
          <p>• m.rodriguez@university.edu (Librarian)</p>
          <p>• j.wilson@university.edu (Auditor)</p>
          <p>• r.taylor@university.edu (Admin)</p>
        </div>
      </div>
    </div>
  );
}
