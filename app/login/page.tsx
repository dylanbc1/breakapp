"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../lib/auth-context";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    login(email, name);
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-sm glass p-6 flex flex-col gap-4"
      >
        <h1 className="text-2xl font-semibold text-transparent bg-clip-text" style={{ backgroundImage: "linear-gradient(135deg, var(--accent), var(--accent-2))" }}>Breakup · Ingresar</h1>
        <label className="text-sm">
          Correo
          <input
            className="mt-1 w-full px-3 py-2 rounded-md bg-black/10 border border-white/10 focus:outline-none"
            type="email"
            placeholder="tunay@ejemplo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>
        <label className="text-sm">
          Nombre
          <input
            className="mt-1 w-full px-3 py-2 rounded-md bg-black/10 border border-white/10 focus:outline-none"
            type="text"
            placeholder="Tu nombre (opcional)"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <button
          type="submit"
          className="mt-2 h-10 btn-primary"
        >
          Entrar
        </button>
        <p className="text-xs opacity-70">
          No hay backend. Guardamos tu sesión localmente en tu navegador.
        </p>
      </form>
    </div>
  );
}


