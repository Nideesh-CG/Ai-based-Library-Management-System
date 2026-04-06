"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

const API = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [role, setRole] = useState("Student");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { login } = useAuth();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Client-side validation
    if (!name.trim()) { setError("Full name is required."); return; }
    if (!email.includes("@") || !email.split("@")[1]?.includes(".")) { setError("Please enter a valid email address."); return; }
    if (password.length < 6) { setError("Password must be at least 6 characters."); return; }
    if (password !== confirm) { setError("Passwords do not match."); return; }

    setLoading(true);
    try {
      const res = await fetch(`${API}/users/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.detail || "Registration failed.");
        setLoading(false);
        return;
      }
      // Auto-login after successful registration
      login(data.user.name, data.user.email, data.user.role);
      router.push(`/dashboard/${data.user.role.toLowerCase()}`);
    } catch {
      setError("Could not connect to the server. Make sure the backend is running.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background relative overflow-hidden p-4">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-purple-500/5 to-background"></div>
      <div className="absolute top-20 right-20 w-72 h-72 bg-primary/10 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-20 left-20 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse"></div>

      <div className="relative z-10 w-full max-w-md p-8 glass rounded-2xl border border-border shadow-2xl">
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-gradient-to-br from-primary to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-primary/30">
            <span className="text-2xl font-bold text-white">📚</span>
          </div>
          <h1 className="text-2xl font-bold">Create Account</h1>
          <p className="text-muted-foreground text-sm mt-1">Register to join the university library</p>
        </div>

        {error && <div className="p-3 rounded-lg text-sm mb-4" style={{background:"rgba(239,68,68,0.1)",color:"#f87171",border:"1px solid rgba(239,68,68,0.2)"}}>{error}</div>}

        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-1 block">Full Name *</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)} required className="w-full bg-input/50 border border-border rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-primary focus:outline-none transition-all" placeholder="John Doe" />
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">University Email *</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required className="w-full bg-input/50 border border-border rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-primary focus:outline-none transition-all" placeholder="john@university.edu" />
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">Password * <span className="text-muted-foreground font-normal">(min 6 chars)</span></label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} required className="w-full bg-input/50 border border-border rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-primary focus:outline-none transition-all" placeholder="••••••••" />
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">Confirm Password *</label>
            <input type="password" value={confirm} onChange={e => setConfirm(e.target.value)} required className="w-full bg-input/50 border border-border rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-primary focus:outline-none transition-all" placeholder="••••••••" />
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">Role</label>
            <select className="w-full bg-input/50 border border-border rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-primary focus:outline-none transition-all" value={role} onChange={e => setRole(e.target.value)}>
              <option value="Student">Student</option>
              <option value="Faculty">Faculty / Staff</option>
              <option value="Librarian">Librarian</option>
              <option value="Auditor">Library Auditor</option>
              <option value="Admin">Administrator</option>
            </select>
          </div>
          <button type="submit" disabled={loading} className="w-full text-white font-bold rounded-lg px-4 py-3 transition-all active:scale-[0.98] disabled:opacity-50" style={{background:"linear-gradient(90deg,hsl(var(--primary)),#9333ea)",boxShadow:"0 10px 25px hsl(var(--primary) / 0.25)"}}>
            {loading ? "Creating Account..." : "Register"}
          </button>
          <div className="text-center text-sm text-muted-foreground mt-4">
            Already have an account? <Link href="/auth/login" className="text-primary hover:underline">Log In</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
