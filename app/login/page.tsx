"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth, UserRole } from "../../lib/auth-context";
import Link from "next/link";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<UserRole>("student");
  const [organizationId, setOrganizationId] = useState("");
  const [department, setDepartment] = useState("");

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !name) return;
    login(email, name, role, organizationId || undefined, department || undefined);
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-lg glass p-10 flex flex-col gap-6 animate-scale-in"
      >
        <div className="text-center mb-4">
          <div className="flex items-center justify-center gap-3 mb-3">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-purple-600 flex items-center justify-center shadow-xl shadow-indigo-500/30">
              <span className="text-white font-bold text-xl">B</span>
            </div>
            <Link href="/" className="text-3xl font-bold text-transparent bg-clip-text gradient-animated" 
                  style={{ backgroundImage: "linear-gradient(135deg, var(--accent), var(--accent-2), var(--accent-3))" }}>
              BreakApp
            </Link>
          </div>
          <p className="text-base text-gray-600 font-medium">Ingresa a tu cuenta</p>
          <p className="text-sm text-gray-500 mt-1">Comienza tu jornada de productividad</p>
        </div>

        <div className="space-y-5">
          <label className="block">
            <span className="text-sm font-semibold text-gray-700 mb-2 block">Nombre completo</span>
            <input
              className="modern-input"
              type="text"
              placeholder="Juan Pérez"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </label>

          <label className="block">
            <span className="text-sm font-semibold text-gray-700 mb-2 block">Correo electrónico</span>
            <input
              className="modern-input"
              type="email"
              placeholder="tu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>

          <label className="block">
            <span className="text-sm font-semibold text-gray-700 mb-2 block">Tipo de usuario</span>
            <select
              className="modern-input"
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
            >
              <option value="student">🎓 Estudiante</option>
              <option value="corporate">💼 Corporativo / Oficina</option>
              <option value="admin">👑 Administrador</option>
            </select>
          </label>

          {(role === "corporate" || role === "admin") && (
            <>
              <label className="block">
                <span className="text-sm font-semibold text-gray-700 mb-2 block">ID de Organización</span>
                <input
                  className="modern-input"
                  type="text"
                  placeholder="empresa-xyz"
                  value={organizationId}
                  onChange={(e) => setOrganizationId(e.target.value)}
                />
              </label>

              <label className="block">
                <span className="text-sm font-semibold text-gray-700 mb-2 block">Departamento / Área</span>
                <input
                  className="modern-input"
                  type="text"
                  placeholder="Tecnología, Marketing, etc."
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                />
              </label>
            </>
          )}
        </div>

        <button
          type="submit"
          className="mt-4 btn-primary w-full py-4 text-lg"
        >
          <span className="flex items-center justify-center gap-2">
            <span>Ingresar</span>
            <span className="text-xl">→</span>
          </span>
        </button>

        <div className="text-xs text-gray-600 text-center mt-4 p-4 bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl border border-gray-200">
          <p className="font-semibold mb-1 text-gray-700">🔒 Prototipo local</p>
          <p>No hay backend. Los datos se guardan localmente en tu navegador para demostración.</p>
        </div>
      </form>
    </div>
  );
}


