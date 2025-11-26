"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "../../lib/auth-context";
import { HiHome, HiDocumentText, HiLightBulb, HiChatAlt2, HiShieldCheck } from "react-icons/hi";

export default function MobileNav() {
  const pathname = usePathname();
  const { user } = useAuth();
  
  const isActive = (path: string) => pathname === path;
  
  const navItems = [
    { path: "/dashboard", icon: HiHome, label: "Inicio" },
    { path: "/reports", icon: HiDocumentText, label: "Reportes" },
    { path: "/insights", icon: HiLightBulb, label: "Insights" },
    { path: "/chat", icon: HiChatAlt2, label: "Chat" },
  ];
  
  // Add admin tab if user is admin
  if (user?.role === "admin") {
    navItems.push({ path: "/admin", icon: HiShieldCheck, label: "Admin" });
  }
  
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-gray-200/80 bg-white/95 backdrop-blur-2xl safe-bottom shadow-lg">
      <div className="flex justify-around items-center px-2 py-3">
        {navItems.map((item) => {
          const active = isActive(item.path);
          const Icon = item.icon;
          return (
            <Link
              key={item.path}
              href={item.path}
              className={`flex flex-col items-center justify-center min-w-[72px] py-2.5 px-4 rounded-2xl transition-all duration-300 relative group ${
                active 
                  ? "bg-gradient-to-br from-indigo-500 to-violet-500 scale-105 shadow-lg shadow-indigo-500/30" 
                  : "hover:bg-gray-50 active:scale-95"
              }`}
            >
              {active && (
                <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-white animate-pulse" />
              )}
              <Icon className={`text-2xl mb-1 transition-all duration-300 ${
                active 
                  ? "text-white scale-110" 
                  : "text-gray-600 group-hover:text-accent group-hover:scale-105"
              }`} />
              <span className={`text-[11px] font-semibold transition-colors ${
                active ? "text-white" : "text-gray-600 group-hover:text-accent"
              }`}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

