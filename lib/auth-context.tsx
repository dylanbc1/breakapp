"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

export type UserRole = "student" | "corporate" | "admin";

export type User = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  organizationId?: string; // Para agrupar usuarios de la misma organización
  department?: string; // Departamento o área
  joinedAt: number;
};

type AuthContextValue = {
  user: User | null;
  login: (email: string, name: string, role: UserRole, organizationId?: string, department?: string) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const STORAGE_KEY = "breakapp_user_v2";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setUser(JSON.parse(raw));
    } catch {}
  }, []);

  const login = (email: string, name: string, role: UserRole, organizationId?: string, department?: string) => {
    const nextUser: User = {
      id: email,
      email,
      name,
      role,
      organizationId,
      department,
      joinedAt: Date.now(),
    };
    setUser(nextUser);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextUser));
    } catch {}
  };

  const logout = () => {
    setUser(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
  };

  const value = useMemo(() => ({ user, login, logout }), [user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}


