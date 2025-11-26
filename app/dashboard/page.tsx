"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import MobileHeader from "../components/MobileHeader";
import MobileNav from "../components/MobileNav";
import { useAuth } from "../../lib/auth-context";
import { readLocal, writeLocal, logEvent, Activity, SessionLog, BreakLog, ActivityKind } from "../../lib/storage";
import { recommendActivity, getTopRecommendations } from "../../lib/activity-recommendations";
import { 
  HiLightningBolt, HiFire, HiHeart, HiBeaker, 
  HiTrendingUp, HiSparkles, HiCake, HiLocationMarker 
} from "react-icons/hi";

const DEFAULT_ACTIVITIES: Activity[] = [
  { id: "a1", title: "Saltar 20 veces", kind: "jumping", description: "Ejercicio cardiovascular para activar el cuerpo", durationSeconds: 60 },
  { id: "a2", title: "10 sentadillas", kind: "squats", description: "Fortalecimiento de piernas y glúteos", durationSeconds: 90 },
  { id: "a3", title: "Estirar cuello y hombros", kind: "stretch", description: "Alivio de tensión muscular", durationSeconds: 90 },
  { id: "a4", title: "Beber agua (1 vaso)", kind: "water", description: "Hidratación esencial", durationSeconds: 30 },
  { id: "a5", title: "Caminar 3 minutos", kind: "walk", description: "Movimiento activo para circular sangre", durationSeconds: 180 },
  { id: "a6", title: "Respiración profunda", kind: "breathing", description: "5 respiraciones profundas para oxigenar", durationSeconds: 60 },
  { id: "a7", title: "Descanso visual (20-20-20)", kind: "eyes_rest", description: "Mirar a 20 pies durante 20 seg cada 20 min", durationSeconds: 20 },
  { id: "a8", title: "Meditación breve", kind: "meditation", description: "Mindfulness para reducir estrés", durationSeconds: 120 },
  { id: "a9", title: "Snack saludable", kind: "snack", description: "Fruta o frutos secos para energía", durationSeconds: 180 },
  { id: "a10", title: "Ir al baño", kind: "bathroom", description: "Necesidad básica", durationSeconds: 120 },
];

const getActivityIcon = (kind: ActivityKind) => {
  const icons = {
    jumping: HiLightningBolt,
    squats: HiFire,
    stretch: HiHeart,
    water: HiBeaker,
    walk: HiLocationMarker,
    breathing: HiSparkles,
    eyes_rest: HiTrendingUp,
    meditation: HiSparkles,
    snack: HiCake,
    bathroom: HiLocationMarker,
    custom: HiSparkles,
  };
  return icons[kind] || HiSparkles;
};

const STORAGE_LOGS = "breakapp_logs_v2";

export default function DashboardPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [mode, setMode] = useState<"study" | "work">("study");
  const [targetMinutes, setTargetMinutes] = useState<number>(120);
  const [workMinutes, setWorkMinutes] = useState<number>(50);
  const [breakMinutes, setBreakMinutes] = useState<number>(10);
  const [selectedActivities, setSelectedActivities] = useState<string[]>([
    DEFAULT_ACTIVITIES[1].id,
    DEFAULT_ACTIVITIES[3].id,
    DEFAULT_ACTIVITIES[6].id,
  ]);
  const [isRunning, setIsRunning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(workMinutes * 60);
  const [onBreak, setOnBreak] = useState(false);
  const [currentSession, setCurrentSession] = useState<SessionLog | null>(null);
  const [productivity, setProductivity] = useState<number | undefined>(undefined);
  const [mood, setMood] = useState<"great" | "good" | "neutral" | "tired" | "stressed" | undefined>(undefined);
  const tickRef = useRef<number | null>(null);

  // Auto recommend based on mode + target
  useEffect(() => {
    if (mode === "study") {
      if (targetMinutes <= 180) {
        setWorkMinutes(45);
        setBreakMinutes(10);
      } else {
        setWorkMinutes(50);
        setBreakMinutes(10);
      }
    } else {
      if (targetMinutes > 240) {
        setWorkMinutes(60);
        setBreakMinutes(5);
      } else {
        setWorkMinutes(50);
        setBreakMinutes(10);
      }
    }
  }, [mode, targetMinutes]);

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
      metadata: { mode, workMinutes, breakMinutes },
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
        productivity,
        mood,
      };
      const logs = readLocal<SessionLog[]>(STORAGE_LOGS, []);
      writeLocal(STORAGE_LOGS, [finished, ...logs]);
      
      logEvent({
        userId: user.email,
        eventType: "session_end",
        sessionId: currentSession.id,
        metadata: { 
          totalBreaks: currentSession.breaks.length,
          productivity,
          mood,
        },
      });
      
      setCurrentSession(null);
      setProductivity(undefined);
      setMood(undefined);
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

  // Obtener sesiones recientes para recomendaciones
  const recentSessions = useMemo(() => {
    if (!user) return [];
    const logs = readLocal<SessionLog[]>(STORAGE_LOGS, []);
    return logs
      .filter(l => l.userId === user.email)
      .sort((a, b) => b.startTs - a.startTs)
      .slice(0, 10);
  }, [user]);

  // Calcular recomendación actual
  const recommendation = useMemo(() => {
    if (!onBreak || !isRunning) return null;
    const selected = DEFAULT_ACTIVITIES.filter(a => selectedActivities.includes(a.id));
    return recommendActivity(selected, currentSession, recentSessions);
  }, [onBreak, isRunning, selectedActivities, currentSession, recentSessions]);

  // Top 3 recomendaciones
  const topRecommendations = useMemo(() => {
    if (!onBreak || !isRunning) return [];
    const selected = DEFAULT_ACTIVITIES.filter(a => selectedActivities.includes(a.id));
    return getTopRecommendations(selected, currentSession, recentSessions, 3);
  }, [onBreak, isRunning, selectedActivities, currentSession, recentSessions]);

  const activityCategories = useMemo(() => {
    return {
      physical: DEFAULT_ACTIVITIES.filter(a => ["jumping", "squats", "stretch", "walk"].includes(a.kind)),
      wellness: DEFAULT_ACTIVITIES.filter(a => ["water", "breathing", "meditation", "snack"].includes(a.kind)),
      rest: DEFAULT_ACTIVITIES.filter(a => ["eyes_rest", "bathroom"].includes(a.kind)),
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-gray-50 to-gray-100 pb-nav">
      <MobileHeader title="Dashboard" />
      <main className="px-4 py-6 space-y-6 mobile-scroll hide-scrollbar">
        {/* Today's Stats */}
        <div className="grid md:grid-cols-3 gap-4">
          <div className="stat-card card-hover animate-slide-up">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Sesiones</div>
              <div className="text-2xl">📊</div>
            </div>
            <div className="text-4xl font-bold bg-gradient-to-br from-indigo-600 to-violet-600 bg-clip-text text-transparent">{todayStats.sessions}</div>
            <div className="text-xs text-gray-500 mt-1">Hoy</div>
          </div>
          <div className="stat-card card-hover animate-slide-up" style={{ animationDelay: "0.1s" }}>
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Enfoque</div>
              <div className="text-2xl">⏱️</div>
            </div>
            <div className="text-4xl font-bold bg-gradient-to-br from-cyan-600 to-blue-600 bg-clip-text text-transparent">{todayStats.totalMinutes}</div>
            <div className="text-xs text-gray-500 mt-1">Minutos</div>
          </div>
          <div className="stat-card card-hover animate-slide-up" style={{ animationDelay: "0.2s" }}>
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Descansos</div>
              <div className="text-2xl">🎯</div>
            </div>
            <div className="text-4xl font-bold bg-gradient-to-br from-pink-600 to-rose-600 bg-clip-text text-transparent">{todayStats.breaks}</div>
            <div className="text-xs text-gray-500 mt-1">Activos</div>
          </div>
        </div>

        {/* Main Timer Section */}
        <section className="glass p-6">
          <h2 className="text-2xl font-bold mb-6 text-transparent bg-clip-text gradient-animated" 
              style={{ backgroundImage: "linear-gradient(135deg, var(--accent), var(--accent-2))" }}>
            Cronómetro Inteligente
          </h2>
          
          <div className="grid md:grid-cols-4 gap-4 mb-6">
            <label className="text-sm font-medium">
              Modo
              <select
                className="mt-2 w-full px-4 py-2.5 rounded-lg border-2 border-gray-200 focus:border-accent focus:outline-none"
                value={mode}
                onChange={(e) => setMode(e.target.value as any)}
                disabled={isRunning}
              >
                <option value="study">🎓 Estudio</option>
                <option value="work">💼 Trabajo</option>
              </select>
            </label>
            <label className="text-sm font-medium">
              Objetivo diario (min)
              <input
                type="number"
                min={30}
                max={600}
                value={targetMinutes}
                onChange={(e) => setTargetMinutes(parseInt(e.target.value || "0"))}
                className="mt-2 w-full px-4 py-2.5 rounded-lg border-2 border-gray-200 focus:border-accent focus:outline-none"
                disabled={isRunning}
              />
            </label>
            <label className="text-sm font-medium">
              Minutos de enfoque
              <input
                type="number"
                min={5}
                max={120}
                value={workMinutes}
                onChange={(e) => setWorkMinutes(parseInt(e.target.value || "0"))}
                className="mt-2 w-full px-4 py-2.5 rounded-lg border-2 border-gray-200 focus:border-accent focus:outline-none"
                disabled={isRunning}
              />
            </label>
            <label className="text-sm font-medium">
              Minutos de descanso
              <input
                type="number"
                min={1}
                max={60}
                value={breakMinutes}
                onChange={(e) => setBreakMinutes(parseInt(e.target.value || "0"))}
                className="mt-2 w-full px-4 py-2.5 rounded-lg border-2 border-gray-200 focus:border-accent focus:outline-none"
                disabled={isRunning}
              />
            </label>
          </div>

          {/* Timer Display */}
          <div className="text-center mb-8">
            <div className="timer-display inline-block p-10 gradient-animated animate-scale-in" 
                 style={{ 
                   backgroundImage: onBreak 
                     ? "linear-gradient(135deg, var(--accent-3) 0%, var(--accent-4) 100%)" 
                     : "linear-gradient(135deg, var(--accent) 0%, var(--accent-2) 100%)"
                 }}>
              <div className="flex items-center justify-center gap-2 mb-3">
                <span className="text-lg">{onBreak ? "⏸️" : "🎯"}</span>
                <span className="text-sm font-bold text-white/95 uppercase tracking-wider">
                  {onBreak ? "Descanso Activo" : "Modo Enfoque"}
                </span>
              </div>
              <div className="text-8xl font-mono font-bold text-white mb-4 drop-shadow-lg" style={{ textShadow: "0 4px 12px rgba(0,0,0,0.2)" }}>
                {timeFmt}
              </div>
              {/* Enhanced Progress Bar */}
              <div className="progress-bar w-72 mx-auto">
                <div 
                  className="progress-bar-fill transition-all duration-1000 ease-out"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="mt-4 text-xs text-white/80 font-medium">
                {Math.round(progress)}% completado
              </div>
            </div>
          </div>

          <div className="flex gap-4 justify-center">
            {!isRunning ? (
              <button
                onClick={startTimer}
                className="btn-primary px-10 py-4 text-lg"
              >
                <span className="flex items-center gap-2">
                  <span className="text-xl">▶️</span>
                  <span>Iniciar Sesión</span>
                </span>
              </button>
            ) : (
              <button
                onClick={stopTimer}
                className="btn-secondary px-10 py-4 text-lg"
              >
                <span className="flex items-center gap-2">
                  <span className="text-xl">⏹️</span>
                  <span>Detener y Guardar</span>
                </span>
              </button>
            )}
          </div>
        </section>

        {/* Activities Section */}
        <section className="glass p-6">
          <h3 className="text-xl font-semibold mb-4">🎯 Actividades de Descanso</h3>
          <p className="text-sm text-gray-600 mb-6">
            Selecciona las actividades que quieres realizar durante tus descansos. Variedad = mejor recuperación.
          </p>
          
          <div className="space-y-6">
            {/* Physical Activities */}
            <div>
              <h4 className="text-sm font-semibold text-gray-700 mb-3">💪 Actividad Física</h4>
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-3">
                {activityCategories.physical.map((a) => {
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
                      className={`activity-card ${active ? "active" : ""}`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`p-2 rounded-xl ${active ? "bg-white/80" : "bg-gray-100"}`}>
                          {React.createElement(getActivityIcon(a.kind), { 
                            className: `text-xl ${active ? "text-accent" : "text-gray-600"}` 
                          })}
                        </div>
                        <div className="flex-1">
                          <div className="font-bold mb-1 text-gray-800">{a.title}</div>
                          <div className="text-xs text-gray-600 leading-relaxed">{a.description}</div>
                          <div className={`text-xs mt-2 font-semibold ${active ? "text-accent" : "text-gray-500"}`}>
                            ~{a.durationSeconds}s
                          </div>
                        </div>
                        {active && (
                          <div className="w-5 h-5 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center">
                            <span className="text-white text-xs">✓</span>
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Wellness Activities */}
            <div>
              <h4 className="text-sm font-semibold text-gray-700 mb-3">🧘 Bienestar</h4>
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-3">
                {activityCategories.wellness.map((a) => {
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
                      className={`activity-card ${active ? "active" : ""}`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`p-2 rounded-xl ${active ? "bg-white/80" : "bg-gray-100"}`}>
                          {React.createElement(getActivityIcon(a.kind), { 
                            className: `text-xl ${active ? "text-accent" : "text-gray-600"}` 
                          })}
                        </div>
                        <div className="flex-1">
                          <div className="font-bold mb-1 text-gray-800">{a.title}</div>
                          <div className="text-xs text-gray-600 leading-relaxed">{a.description}</div>
                          <div className={`text-xs mt-2 font-semibold ${active ? "text-accent" : "text-gray-500"}`}>
                            ~{a.durationSeconds}s
                          </div>
                        </div>
                        {active && (
                          <div className="w-5 h-5 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center">
                            <span className="text-white text-xs">✓</span>
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Rest Activities */}
            <div>
              <h4 className="text-sm font-semibold text-gray-700 mb-3">😌 Descanso</h4>
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-3">
                {activityCategories.rest.map((a) => {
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
                      className={`activity-card ${active ? "active" : ""}`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`p-2 rounded-xl ${active ? "bg-white/80" : "bg-gray-100"}`}>
                          {React.createElement(getActivityIcon(a.kind), { 
                            className: `text-xl ${active ? "text-accent" : "text-gray-600"}` 
                          })}
                        </div>
                        <div className="flex-1">
                          <div className="font-bold mb-1 text-gray-800">{a.title}</div>
                          <div className="text-xs text-gray-600 leading-relaxed">{a.description}</div>
                          <div className={`text-xs mt-2 font-semibold ${active ? "text-accent" : "text-gray-500"}`}>
                            ~{a.durationSeconds}s
                          </div>
                        </div>
                        {active && (
                          <div className="w-5 h-5 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center">
                            <span className="text-white text-xs">✓</span>
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Active Break Actions - Recomendación Inteligente */}
          {onBreak && isRunning && recommendation && (
            <div className="mt-6 space-y-4">
              {/* Recomendación Principal */}
              <div className="p-8 bg-gradient-to-br from-indigo-500 via-violet-500 to-purple-600 rounded-3xl border-2 border-indigo-400/50 shadow-2xl animate-scale-in">
                <div className="flex items-start gap-5 mb-6">
                  <div className="p-4 bg-white/20 backdrop-blur-sm rounded-3xl shadow-lg">
                    {React.createElement(getActivityIcon(recommendation.activity.kind), { 
                      className: "text-4xl text-white" 
                    })}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-2xl">{recommendation.priority === "high" ? "⭐" : "💡"}</span>
                      <span className="text-white/90 text-xs font-bold uppercase tracking-wider">
                        {recommendation.priority === "high" ? "Altamente recomendado" : "Sugerencia"}
                      </span>
                    </div>
                    <h3 className="text-white font-bold text-2xl mb-2 drop-shadow-md">
                      {recommendation.activity.title}
                    </h3>
                    <p className="text-white/95 text-sm leading-relaxed">
                      {recommendation.reason}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => recordBreakWithActivity(recommendation.activity.id)}
                  className="w-full py-5 rounded-2xl bg-white text-indigo-600 font-bold text-lg shadow-xl hover:shadow-2xl hover:scale-[1.02] transition-all duration-300 tap-active"
                >
                  <span className="flex items-center justify-center gap-2">
                    <span className="text-xl">✓</span>
                    <span>Realizar esta actividad ({recommendation.activity.durationSeconds}s)</span>
                  </span>
                </button>
              </div>

              {/* Otras opciones */}
              {topRecommendations.length > 1 && (
                <div className="p-6 bg-white rounded-3xl border-2 border-gray-200">
                  <h4 className="font-semibold text-gray-800 mb-3">Otras opciones disponibles</h4>
                  <div className="grid md:grid-cols-2 gap-3">
                    {topRecommendations.slice(1).map((rec) => {
                      const Icon = getActivityIcon(rec.activity.kind);
                      return (
                        <button
                          key={rec.activity.id}
                          onClick={() => recordBreakWithActivity(rec.activity.id)}
                          className="p-4 rounded-xl bg-gray-50 border-2 border-gray-200 hover:border-accent transition-all text-left tap-active"
                        >
                          <div className="flex items-center gap-3 mb-2">
                            <Icon className="text-xl text-accent" />
                            <div className="font-semibold text-sm">{rec.activity.title}</div>
                          </div>
                          <div className="text-xs text-gray-600">{rec.reason}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Ver todas las actividades */}
              <details className="p-4 bg-gray-50 rounded-2xl border-2 border-gray-200">
                <summary className="font-semibold text-gray-700 cursor-pointer tap-active">
                  Ver todas mis actividades configuradas
                </summary>
                <div className="mt-3 grid md:grid-cols-3 gap-2">
                  {DEFAULT_ACTIVITIES.filter((a) => selectedActivities.includes(a.id)).map((a) => {
                    const Icon = getActivityIcon(a.kind);
                    return (
                      <button
                        key={a.id}
                        onClick={() => recordBreakWithActivity(a.id)}
                        className="px-3 py-2 rounded-lg bg-white border border-gray-200 hover:border-accent transition-all text-left text-sm tap-active"
                      >
                        <div className="flex items-center gap-2">
                          <Icon className="text-lg text-gray-600" />
                          <span className="font-medium">{a.title}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </details>
            </div>
          )}
        </section>

        {/* Session Feedback */}
        {isRunning && (
          <section className="glass p-6">
            <h3 className="text-xl font-semibold mb-4">📝 Evalúa tu sesión</h3>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="text-sm font-medium block mb-3">¿Cómo te sientes?</label>
                <div className="flex gap-2">
                  {[
                    { value: "great", label: "😊 Excelente" },
                    { value: "good", label: "🙂 Bien" },
                    { value: "neutral", label: "😐 Normal" },
                    { value: "tired", label: "😴 Cansado" },
                    { value: "stressed", label: "😰 Estresado" },
                  ].map(m => (
                    <button
                      key={m.value}
                      onClick={() => setMood(m.value as any)}
                      className={`px-3 py-2 rounded-lg text-sm transition-all ${
                        mood === m.value
                          ? "bg-accent text-white shadow-md"
                          : "bg-gray-100 hover:bg-gray-200"
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>
              
              <div>
                <label className="text-sm font-medium block mb-3">Productividad (1-5)</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map(n => (
                    <button
                      key={n}
                      onClick={() => setProductivity(n)}
                      className={`w-12 h-12 rounded-lg text-lg font-bold transition-all ${
                        productivity === n
                          ? "bg-accent text-white shadow-md"
                          : "bg-gray-100 hover:bg-gray-200"
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Tips */}
        <section className="glass p-6">
          <h3 className="text-lg font-semibold mb-3">💡 Consejos Personalizados</h3>
          <ul className="space-y-2 text-sm text-gray-700">
            <li className="flex items-start gap-2">
              <span className="text-accent font-bold">✓</span>
              <span>
                {mode === "study"
                  ? "Para estudiar, mantén bloques de 45–50 min con repasos activos al final."
                  : "Para trabajo, prioriza 50–60 min con pausas estratégicas y bloqueo de interrupciones."}
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-accent font-bold">✓</span>
              <span>
                {targetMinutes <= 120
                  ? "Objetivo corto: busca consistencia diaria antes de aumentar tiempo."
                  : targetMinutes <= 240
                  ? "Objetivo medio: divide en 3–4 bloques para mantener energía."
                  : "Objetivo alto: inserta micro-actividades físicas en cada bloque para sostener el ritmo."}
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-accent font-bold">✓</span>
              <span>Varía tus actividades de descanso: combina ejercicio físico con relajación mental.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-accent font-bold">✓</span>
              <span>Regla 20-20-20: cada 20 min, mira algo a 20 pies (6m) durante 20 segundos.</span>
            </li>
          </ul>
        </section>
      </main>
      <MobileNav />
    </div>
  );
}
