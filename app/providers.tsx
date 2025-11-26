"use client";

import React, { useEffect } from "react";
import { AuthProvider } from "../lib/auth-context";
import { seedMockData } from "../lib/mock-data";

export default function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Cargar datos mockeados si no existen
    seedMockData();
  }, []);
  
  return <AuthProvider>{children}</AuthProvider>;
}


