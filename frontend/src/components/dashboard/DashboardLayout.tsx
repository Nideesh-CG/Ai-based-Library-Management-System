"use client";
import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function DashboardLayout({ children, role }: { children: React.ReactNode; role: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const userName = user?.name || "User";
  const userEmail = user?.email || "";
  const initials = userName.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);

  const links: Record<string, { name: string; href: string; icon: string }[]> = {
    Admin: [
      { name: "Overview", href: "/dashboard/admin", icon: "📊" },
      { name: "Users", href: "/dashboard/admin/users", icon: "👥" },
      { name: "Settings", href: "/dashboard/admin/settings", icon: "⚙️" },
    ],
    Librarian: [
      { name: "Inventory", href: "/dashboard/librarian", icon: "📦" },
      { name: "Issue / Return", href: "/dashboard/librarian/manage", icon: "🔄" },
    ],
    Student: [
      { name: "Discover", href: "/dashboard/student", icon: "🔍" },
      { name: "My Books", href: "/dashboard/student/books", icon: "📚" },
      { name: "Reading Tracker", href: "/dashboard/student/tracker", icon: "📈" },
    ],
    Faculty: [
      { name: "Research Hub", href: "/dashboard/faculty", icon: "🧪" },
      { name: "AI Assistant", href: "/dashboard/faculty/ai", icon: "🤖" },
    ],
    Auditor: [
      { name: "Analytics", href: "/dashboard/auditor", icon: "📉" },
      { name: "Financials", href: "/dashboard/auditor/financials", icon: "💰" },
    ],
  };

  const navLinks = links[role] || [];

  const handleLogout = () => {
    logout();
    router.push("/auth/login");
  };

  return (
    <div className="min-h-screen bg-background flex text-foreground">
      {/* Mobile overlay */}
      {sidebarOpen && <div className="fixed inset-0 bg-black/60 z-30 md:hidden" onClick={() => setSidebarOpen(false)}></div>}

      {/* Sidebar */}
      <aside className={`fixed md:sticky top-0 left-0 z-40 h-screen w-64 border-r border-border bg-card flex flex-col transition-transform duration-300 ${sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}`}>
        <div className="p-6 border-b border-border">
          <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">📚 Smart Library</h2>
          <p className="text-xs text-muted-foreground mt-1 capitalize">{role} Portal</p>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navLinks.map((link) => (
            <Link key={link.name} href={link.href} onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${pathname === link.href ? "bg-primary text-primary-foreground shadow-md shadow-primary/20" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}>
              <span>{link.icon}</span>{link.name}
            </Link>
          ))}
        </nav>

        {/* User Profile in Sidebar */}
        <div className="p-4 border-t border-border">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center text-xs font-bold text-white shadow-md">{initials}</div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{userName}</p>
              <p className="text-xs text-muted-foreground truncate">{userEmail}</p>
            </div>
          </div>
          <button onClick={handleLogout} className="w-full text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg px-3 py-1.5 transition-colors text-left">🚪 Sign Out</button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col w-full overflow-y-auto">
        {/* Top Navbar */}
        <header className="h-16 bg-card/80 backdrop-blur-md border-b border-border flex items-center justify-between px-4 md:px-6 sticky top-0 z-20">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="md:hidden p-2 hover:bg-muted rounded-lg"><span className="text-xl">☰</span></button>
          <div className="flex-1 max-w-xl mx-4 hidden md:block">
            <input type="text" placeholder="Search books, authors, topics..." className="w-full bg-muted/50 border border-border rounded-full px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary text-sm" />
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium hidden md:block">Hello, <span className="text-primary">{userName}</span></span>
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center text-xs font-bold text-white shadow-md">{initials}</div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 p-4 md:p-8">{children}</div>
      </main>
    </div>
  );
}
