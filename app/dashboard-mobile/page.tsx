"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import MobileHeader from "../components/MobileHeader";
import MobileNav from "../components/MobileNav";
import { useAuth } from "../../lib/auth-context";
import { readLocal, writeLocal, logEvent, Activity, SessionLog, BreakLog } from "../../lib/storage";

const DEFAULT_ACTIVITIES: Activity[] = [
  { id: "a1", title: "Saltar 20 veces", kind: "jumping", description: "Ejercicio cardiovascular", durationSeconds: 60 },
  { id: "a2", title: "10 sentadillas", kind: "squats", description: "Fortalecimiento", durationSeconds: 90 },
  { id: "a3", title: "Estiramientos", kind: "stretch", description: "Alivio de tensión", durationSeconds: 90 },
  { id: "a4", title: "Beber agua", kind: "water", description: "Hidratación", durationSeconds: 30 },
  { id: "a5", title: "Caminar 3 min", kind: "walk", description: "Movimiento activo", durationSeconds: 180 },
  { id: "a6", title: "Respiración", kind: "breathing", description: "Oxigenar", durationSeconds: 60 },
  { id: "a7", title: "Descanso visual", kind: "eyes_rest", description: "20-20-20", durationSeconds: 20 },
  { id: "a8", title: "Meditación", kind: "meditation", description: "Mindfulness", durationSeconds: 120 },
];

const STORAGE_LOGS = "breakapp_logs_v2";

export default function DashboardMobilePage() {
  const { user } = useAuth();
  const router = useRouter();
  const [workMinutes, setWorkMinutes] = useState<number>(25);
  const [breakMinutes, setBreakMinutes] = useState<number>(5);
  const [selectedActivities, setSelectedActivities] = useState<string[]>([
    DEFAULT_ACTIVITIES[1].id,
    DEFAULT_ACTIVITIES[3].id,
  ]);
  const [isRunning, setIsRunning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(workMinutes * 60);
  const [onBreak, setOnBreak] = useState(false);
  const [currentSession, setCurrentSession] = useState<SessionLog | null>(null);
  const [showActivities, setShowActivities] = useState(false);
  const tickRef = useRef<number | null>(null);

  useEffect(() => {
    if (!user) router.push("/login");
  }, [user, router]);

  useEffect(() => {
    if (!isRunning) return;
    tickRef.current = window.setInterval(() => {
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => {
      if (tickRef.current) window.clearInterval(tickRef.current);
    };
  }, [isRunning]);

  useEffect(() => {
    if (!isRunning) return;
    if (secondsLeft === 0) {
      if (!onBreak) {
        setOnBreak(true);
        setSecondsLeft(breakMinutes * 60);
        if (currentSession && user) {
          logEvent({
            userId: user.email,
            eventType: "break_start",
            sessionId: currentSession.id,
          });
        }
      } else {
        setOnBreak(false);
        setSecondsLeft(workMinutes * 60);
        if (currentSession && user) {
          logEvent({
            userId: user.email,
            eventType: "break_end",
            sessionId: currentSession.id,
          });
        }
      }
    }
  }, [secondsLeft, isRunning, onBreak, breakMinutes, workMinutes, currentSession, user]);

  const startTimer = () => {
    if (!user) return;
    setIsRunning(true);
    setOnBreak(false);
    setSecondsLeft(workMinutes * 60);
    const today = new Date();
    const dateKey = today.toISOString().slice(0, 10);
    const newSession: SessionLog = {
      id: `session_${Date.now()}`,
      userId: user.email,
      userRole: user.role,
      organizationId: user.organizationId,
      startTs: Date.now(),
      focusMinutes: workMinutes,
      breaks: [],
      dateKey,
    };
    setCurrentSession(newSession);
    
    logEvent({
      userId: user.email,
      eventType: "session_start",
      sessionId: newSession.id,
    });
  };

  const stopTimer = () => {
    if (!user) return;
    setIsRunning(false);
    setOnBreak(false);
    if (tickRef.current) window.clearInterval(tickRef.current);
    if (currentSession) {
      const finished: SessionLog = { 
        ...currentSession, 
        endTs: Date.now(),
      };
      const logs = readLocal<SessionLog[]>(STORAGE_LOGS, []);
      writeLocal(STORAGE_LOGS, [finished, ...logs]);
      
      logEvent({
        userId: user.email,
        eventType: "session_end",
        sessionId: currentSession.id,
      });
      
      setCurrentSession(null);
    }
  };

  const recordBreakWithActivity = (activityId: string) => {
    if (!currentSession || !user) return;
    const activity = DEFAULT_ACTIVITIES.find(a => a.id === activityId);
    if (!activity) return;

    const breakLog: BreakLog = {
      ts: Date.now(),
      activityId,
      activityKind: activity.kind,
      durationSeconds: activity.durationSeconds,
      completed: true,
    };

    const updated: SessionLog = {
      ...currentSession,
      breaks: [...currentSession.breaks, breakLog],
    };
    setCurrentSession(updated);
    
    logEvent({
      userId: user.email,
      eventType: "activity_completed",
      sessionId: currentSession.id,
      metadata: { activityId, activityKind: activity.kind },
    });
  };

  const timeFmt = useMemo(() => {
    const m = Math.floor(secondsLeft / 60);
    const s = secondsLeft % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  }, [secondsLeft]);

  const progress = useMemo(() => {
    const total = onBreak ? breakMinutes * 60 : workMinutes * 60;
    return ((total - secondsLeft) / total) * 100;
  }, [secondsLeft, onBreak, workMinutes, breakMinutes]);

  const todayStats = useMemo(() => {
    if (!user) return { sessions: 0, totalMinutes: 0, breaks: 0 };
    const today = new Date().toISOString().slice(0, 10);
    const logs = readLocal<SessionLog[]>(STORAGE_LOGS, []);
    const todaySessions = logs.filter(l => l.dateKey === today && l.userId === user.email);
    
    return {
      sessions: todaySessions.length,
      totalMinutes: todaySessions.reduce((sum, s) => sum + s.focusMinutes, 0),
      breaks: todaySessions.reduce((sum, s) => sum + s.breaks.length, 0),
    };
  }, [user, isRunning]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-gray-50 to-gray-100 pb-nav">
      <MobileHeader title="BreakApp" />
      
      <main className="px-4 py-6 space-y-6 mobile-scroll">
        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white rounded-2xl p-4 card-mobile">
            <div className="text-2xl mb-1">📊</div>
            <div className="text-2xl font-bold text-accent">{todayStats.sessions}</div>
            <div className="text-xs text-gray-600">Sesiones</div>
          </div>
          <div className="bg-white rounded-2xl p-4 card-mobile">
            <div className="text-2xl mb-1">⏱️</div>
            <div className="text-2xl font-bold text-accent">{todayStats.totalMinutes}</div>
            <div className="text-xs text-gray-600">Minutos</div>
          </div>
          <div className="bg-white rounded-2xl p-4 card-mobile">
            <div className="text-2xl mb-1">🎯</div>
            <div className="text-2xl font-bold text-accent">{todayStats.breaks}</div>
            <div className="text-xs text-gray-600">Descansos</div>
          </div>
        </div>

        {/* Main Timer */}
        <div className="bg-white rounded-3xl p-8 card-mobile">
          <div className="text-center mb-6">
            <div className={`inline-block w-64 h-64 rounded-full flex flex-col items-center justify-center relative ${
              onBreak 
                ? "bg-gradient-to-br from-cyan-400 to-pink-400" 
                : "bg-gradient-to-br from-indigo-500 to-violet-500"
            }`}>
              {/* Progress Ring */}
              <svg className="absolute inset-0 w-full h-full -rotate-90">
                <circle
                  cx="128"
                  cy="128"
                  r="120"
                  fill="none"
                  stroke="rgba(255,255,255,0.3)"
                  strokeWidth="8"
                />
                <circle
                  cx="128"
                  cy="128"
                  r="120"
                  fill="none"
                  stroke="white"
                  strokeWidth="8"
                  strokeDasharray={`${2 * Math.PI * 120}`}
                  strokeDashoffset={`${2 * Math.PI * 120 * (1 - progress / 100)}`}
                  strokeLinecap="round"
                  className="transition-all duration-1000"
                />
              </svg>
              
              <div className="z-10 text-white">
                <div className="text-sm font-semibold mb-2 uppercase tracking-wide">
                  {onBreak ? "⏸️ Descanso" : "🎯 Enfoque"}
                </div>
                <div className="text-6xl font-mono font-bold mb-2">
                  {timeFmt}
                </div>
                <div className="text-sm opacity-90">
                  {Math.round(progress)}%
                </div>
              </div>
            </div>
          </div>

          {/* Controls */}
          {!isRunning ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-2">Enfoque (min)</label>
                  <select
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 font-bold text-center tap-active"
                    value={workMinutes}
                    onChange={(e) => setWorkMinutes(parseInt(e.target.value))}
                  >
                    <option value={15}>15</option>
                    <option value={25}>25</option>
                    <option value={30}>30</option>
                    <option value={45}>45</option>
                    <option value={50}>50</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-2">Descanso (min)</label>
                  <select
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 font-bold text-center tap-active"
                    value={breakMinutes}
                    onChange={(e) => setBreakMinutes(parseInt(e.target.value))}
                  >
                    <option value={5}>5</option>
                    <option value={10}>10</option>
                    <option value={15}>15</option>
                  </select>
                </div>
              </div>
              <button
                onClick={startTimer}
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-indigo-500 to-violet-500 text-white font-bold text-lg shadow-lg tap-active"
              >
                ▶️ Iniciar Sesión
              </button>
            </div>
          ) : (
            <button
              onClick={stopTimer}
              className="w-full py-4 rounded-2xl bg-white border-2 border-gray-300 text-gray-800 font-bold text-lg tap-active"
            >
              ⏹️ Detener
            </button>
          )}
        </div>

        {/* Activities during break */}
        {onBreak && isRunning && (
          <div className="bg-gradient-to-br from-cyan-50 to-pink-50 rounded-3xl p-6 border-2 border-cyan-200 card-mobile">
            <h3 className="font-bold text-lg mb-4 text-center">🎯 ¡Momento de descansar!</h3>
            <div className="grid grid-cols-2 gap-3">
              {DEFAULT_ACTIVITIES.filter((a) => selectedActivities.includes(a.id)).map((a) => (
                <button
                  key={a.id}
                  onClick={() => recordBreakWithActivity(a.id)}
                  className="p-4 rounded-xl bg-white border-2 border-gray-200 tap-active text-left"
                >
                  <div className="font-semibold text-sm mb-1">{a.title}</div>
                  <div className="text-xs text-gray-500">{a.durationSeconds}s</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Activity Selection */}
        <div className="bg-white rounded-3xl p-6 card-mobile">
          <button
            onClick={() => setShowActivities(!showActivities)}
            className="w-full flex items-center justify-between tap-active"
          >
            <h3 className="font-bold text-lg">🎯 Mis Actividades</h3>
            <span className="text-2xl">{showActivities ? "▼" : "▶"}</span>
          </button>
          
          {showActivities && (
            <div className="mt-4 grid grid-cols-2 gap-3">
              {DEFAULT_ACTIVITIES.map((a) => {
                const active = selectedActivities.includes(a.id);
                return (
                  <button
                    key={a.id}
                    onClick={() =>
                      setSelectedActivities((prev) =>
                        prev.includes(a.id)
                          ? prev.filter((x) => x !== a.id)
                          : [...prev, a.id]
                      )
                    }
                    className={`p-4 rounded-xl border-2 text-left tap-active transition-all ${
                      active 
                        ? "border-accent bg-gradient-to-br from-indigo-50 to-violet-50" 
                        : "border-gray-200"
                    }`}
                  >
                    <div className="font-semibold text-sm mb-1">{a.title}</div>
                    <div className="text-xs text-gray-500">{a.description}</div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </main>
      
      <MobileNav />
    </div>
  );
}

