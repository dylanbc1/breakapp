"use client";

import Link from "next/link";
import { useAuth } from "../../lib/auth-context";

export default function Header() {
  const { user, logout } = useAuth();
  return (
    <header className="w-full sticky top-0 z-10 border-b border-white/10 bg-background/60 backdrop-blur">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="font-semibold text-transparent bg-clip-text" style={{ backgroundImage: "linear-gradient(135deg, var(--accent), var(--accent-2))" }}>Breakup</Link>
        <nav className="flex items-center gap-3 text-sm">
          <Link href="/dashboard" className="hover:underline decoration-accent">Dashboard</Link>
          <Link href="/reports" className="hover:underline">Reportes</Link>
          <Link href="/insights" className="hover:underline">Insights</Link>
          <Link href="/chat" className="hover:underline">Chat</Link>
          {user ? (
            <button
              onClick={logout}
              className="ml-2 btn-secondary"
            >
              Salir
            </button>
          ) : (
            <Link href="/login" className="ml-2 btn-secondary">Entrar</Link>
          )}
        </nav>
      </div>
    </header>
  );
}


