"use client";
import React, { useState, useEffect } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { useAuth } from "@/context/AuthContext";

const API = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";

export default function AdminUsersPage() {
  const { user } = useAuth();
  const [users, setUsers] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [showAdd, setShowAdd] = useState(false);
  const [newUser, setNewUser] = useState({ name: "", email: "", role: "Student" });
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API}/users/`).then(r=>r.json()).then(d=>{setUsers(Array.isArray(d)?d:[]);setLoading(false);}).catch(()=>setLoading(false));
  }, []);

  const filtered = users.filter(u => {
    const matchSearch = (u.name||"").toLowerCase().includes(search.toLowerCase()) || (u.email||"").toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === "All" || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  const addUser = async () => {
    if (!newUser.name || !newUser.email) { setMsg("⚠️ Name and Email required."); setTimeout(()=>setMsg(""),3000); return; }
    try {
      const res = await fetch(`${API}/users/`, { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(newUser) });
      const created = await res.json();
      setUsers([created, ...users]);
      setNewUser({ name: "", email: "", role: "Student" }); setShowAdd(false);
      setMsg(`✅ ${created.name} added!`);
    } catch { setMsg("⚠️ Failed to add user."); }
    setTimeout(()=>setMsg(""),3000);
  };

  const removeUser = async (id: number) => {
    try {
      await fetch(`${API}/users/${id}`, { method: "DELETE" });
      setUsers(users.filter(u=>u.id!==id));
      setMsg("🗑️ User removed."); setTimeout(()=>setMsg(""),3000);
    } catch {}
  };

  const toggleStatus = async (id: number) => {
    const u = users.find(u=>u.id===id);
    if(!u) return;
    const newStatus = u.status === "Active" ? "Suspended" : "Active";
    try {
      const res = await fetch(`${API}/users/${id}`, { method:"PUT", headers:{"Content-Type":"application/json"}, body:JSON.stringify({status:newStatus}) });
      const updated = await res.json();
      setUsers(users.map(u=>u.id===id?updated:u));
    } catch {}
  };

  return (
    <DashboardLayout role="Admin">
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div><h1 className="text-3xl font-bold">👥 User Management</h1><p className="text-muted-foreground text-sm mt-1">{users.length} registered users • Managed by {user?.name||"Admin"}</p></div>
          <button onClick={()=>setShowAdd(!showAdd)} className="text-white rounded-lg px-4 py-2 font-medium active:scale-95 transition-all" style={{background:"linear-gradient(90deg,hsl(var(--primary)),#9333ea)"}}>+ Add User</button>
        </div>
        {msg && <div className="p-3 rounded-lg text-sm font-medium" style={msg.startsWith("✅")||msg.startsWith("🗑")?{background:"rgba(34,197,94,0.1)",color:"#4ade80",border:"1px solid rgba(34,197,94,0.2)"}:{background:"rgba(239,68,68,0.1)",color:"#f87171",border:"1px solid rgba(239,68,68,0.2)"}}>{msg}</div>}
        {showAdd && (
          <div className="p-6 glass rounded-2xl border border-border space-y-4" style={{borderColor:"hsl(var(--primary)/0.3)"}}>
            <h2 className="text-lg font-bold">Add New User</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <input value={newUser.name} onChange={e=>setNewUser({...newUser,name:e.target.value})} placeholder="Full Name *" className="bg-muted/50 border border-border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary focus:outline-none" />
              <input value={newUser.email} onChange={e=>setNewUser({...newUser,email:e.target.value})} placeholder="Email *" className="bg-muted/50 border border-border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary focus:outline-none" />
              <select value={newUser.role} onChange={e=>setNewUser({...newUser,role:e.target.value})} className="bg-muted/50 border border-border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary focus:outline-none"><option>Student</option><option>Faculty</option><option>Librarian</option><option>Auditor</option><option>Admin</option></select>
            </div>
            <div className="flex gap-2"><button onClick={addUser} className="bg-primary text-primary-foreground rounded-lg px-4 py-2 text-sm font-medium">Create</button><button onClick={()=>setShowAdd(false)} className="bg-muted text-muted-foreground rounded-lg px-4 py-2 text-sm">Cancel</button></div>
          </div>
        )}
        <div className="flex flex-col md:flex-row gap-4">
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search users..." className="flex-1 bg-muted/50 border border-border rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-primary focus:outline-none" />
          <select value={roleFilter} onChange={e=>setRoleFilter(e.target.value)} className="bg-muted/50 border border-border rounded-lg px-4 py-2 text-sm"><option value="All">All Roles</option><option>Admin</option><option>Librarian</option><option>Student</option><option>Faculty</option><option>Auditor</option></select>
        </div>
        <div className="glass rounded-xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted/50 text-muted-foreground"><tr><th className="px-4 py-3">User</th><th className="px-4 py-3">Email</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Joined</th><th className="px-4 py-3 text-right">Actions</th></tr></thead>
              <tbody className="divide-y divide-border">
                {loading&&<tr><td colSpan={6} className="px-4 py-6 text-center text-muted-foreground">Loading users from API...</td></tr>}
                {!loading&&filtered.length===0&&<tr><td colSpan={6} className="px-4 py-6 text-center text-muted-foreground">No users found.</td></tr>}
                {filtered.map(u=>(
                  <tr key={u.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 font-medium flex items-center gap-3"><div className="w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0" style={{background:"linear-gradient(135deg,hsl(var(--primary)),#9333ea)"}}>{(u.name||"").split(" ").map((n:string)=>n[0]).join("").slice(0,2)}</div>{u.name}</td>
                    <td className="px-4 py-3 text-muted-foreground">{u.email}</td>
                    <td className="px-4 py-3"><span className="px-2 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary">{u.role}</span></td>
                    <td className="px-4 py-3"><button onClick={()=>toggleStatus(u.id)} className={u.status==="Active"?"px-2 py-0.5 rounded-full text-xs font-medium cursor-pointer bg-green-500/10 text-green-400 border border-green-500/20 hover:bg-green-500/20":u.status==="Suspended"?"px-2 py-0.5 rounded-full text-xs font-medium cursor-pointer bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20":"px-2 py-0.5 rounded-full text-xs font-medium bg-yellow-500/10 text-yellow-400"}>{u.status}</button></td>
                    <td className="px-4 py-3 text-muted-foreground">{u.joined}</td>
                    <td className="px-4 py-3 text-right"><button onClick={()=>removeUser(u.id)} className="text-red-400 hover:text-red-300 text-xs hover:underline">Remove</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
