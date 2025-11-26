"use client";

import { useAuth } from "../../lib/auth-context";
import { useRouter } from "next/navigation";
import { HiArrowLeft, HiLogout } from "react-icons/hi";

interface MobileHeaderProps {
  title?: string;
  showBack?: boolean;
  showProfile?: boolean;
}

export default function MobileHeader({ 
  title = "BreakApp", 
  showBack = false,
  showProfile = true 
}: MobileHeaderProps) {
  const { user, logout } = useAuth();
  const router = useRouter();
  
  return (
    <header className="sticky top-0 z-40 border-b border-gray-200/80 bg-white/90 backdrop-blur-2xl safe-top shadow-sm">
      <div className="flex items-center justify-between px-5 h-16">
        {/* Left side */}
        <div className="flex items-center gap-3">
          {showBack ? (
            <button 
              onClick={() => router.back()}
              className="tap-target tap-active -ml-2 rounded-xl hover:bg-gray-100 transition-colors"
            >
              <HiArrowLeft className="text-2xl text-gray-800" />
            </button>
          ) : (
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
                <span className="text-white font-bold text-base">B</span>
              </div>
              <h1 className="text-xl font-bold text-transparent bg-clip-text gradient-animated" 
                  style={{ backgroundImage: "linear-gradient(135deg, var(--accent), var(--accent-2))" }}>
                {title}
              </h1>
            </div>
          )}
        </div>
        
        {/* Right side */}
        {showProfile && user && (
          <div className="flex items-center gap-3">
            <div className="flex flex-col items-end hidden sm:flex">
              <span className="text-sm font-semibold text-gray-800 max-w-[120px] truncate">
                {user.name}
              </span>
              <span className="text-[11px] text-gray-500 capitalize font-medium">
                {user.role}
              </span>
            </div>
            <button
              onClick={logout}
              className="tap-target tap-active rounded-xl p-2 hover:bg-gray-100 transition-colors"
            >
              <HiLogout className="text-xl text-gray-700" />
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

