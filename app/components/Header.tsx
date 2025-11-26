"use client";

import Link from "next/link";
import { useAuth } from "../../lib/auth-context";

export default function Header() {
  const { user, logout } = useAuth();
  return (
    <header className="w-full sticky top-0 z-10 border-b border-gray-200/80 backdrop-blur-2xl shadow-sm" style={{ background: "rgba(255, 255, 255, 0.85)" }}>
      <div className="max-w-6xl mx-auto px-6 h-18 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30 group-hover:scale-105 transition-transform">
            <span className="text-white font-bold text-base">B</span>
          </div>
          <span className="text-2xl font-bold text-transparent bg-clip-text gradient-animated" style={{ backgroundImage: "linear-gradient(135deg, var(--accent), var(--accent-2), var(--accent-3))" }}>
            BreakApp
          </span>
        </Link>
        <nav className="flex items-center gap-4 text-sm font-semibold">
          <Link href="/dashboard" className="px-4 py-2 rounded-xl hover:bg-gray-100 hover:text-accent transition-all duration-200">Dashboard</Link>
          <Link href="/reports" className="px-4 py-2 rounded-xl hover:bg-gray-100 hover:text-accent transition-all duration-200">Reportes</Link>
          <Link href="/insights" className="px-4 py-2 rounded-xl hover:bg-gray-100 hover:text-accent transition-all duration-200">Insights</Link>
          <Link href="/chat" className="px-4 py-2 rounded-xl hover:bg-gray-100 hover:text-accent transition-all duration-200">Chat IA</Link>
          {user?.role === "admin" && (
            <Link href="/admin" className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-50 to-violet-50 text-accent border border-accent/20 hover:border-accent/40 transition-all duration-200">Admin</Link>
          )}
          {user ? (
            <div className="flex items-center gap-3">
              <span className="text-sm px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-50 to-violet-50 text-accent border border-accent/20 font-semibold">
                {user.name}
              </span>
              <button
                onClick={logout}
                className="text-sm px-5 py-2 rounded-xl border-2 border-gray-200 hover:border-accent hover:bg-gray-50 transition-all duration-200 font-semibold"
              >
                Salir
              </button>
            </div>
          ) : (
            <Link href="/login" className="btn-primary text-sm px-6 py-2.5">Entrar</Link>
          )}
        </nav>
      </div>
    </header>
  );
}


