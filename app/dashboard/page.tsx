"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Header from "../components/Header";
import { useAuth } from "../../lib/auth-context";
import { readLocal, writeLocal } from "../../lib/storage";

type Activity = {
  id: string;
  title: string;
  kind: "jumping" | "squats" | "stretch" | "water" | "walk" | "custom";
};

const DEFAULT_ACTIVITIES: Activity[] = [
  { id: "a1", title: "Saltar 20 veces", kind: "jumping" },
  { id: "a2", title: "5 sentadillas", kind: "squats" },
  { id: "a3", title: "Estirar cuello y hombros (1 min)", kind: "stretch" },
  { id: "a4", title: "Beber agua", kind: "water" },
  { id: "a5", title: "Caminar 2 minutos", kind: "walk" },
];

type SessionLog = {
  id: string;
  startTs: number;
  endTs?: number;
  focusMinutes: number;
  breaks: { ts: number; activityId: string }[];
  note?: string;
  dateKey: string; // yyyy-mm-dd
};

const STORAGE_LOGS = "breakup_logs_v1";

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
  ]);
  const [isRunning, setIsRunning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(workMinutes * 60);
  const [onBreak, setOnBreak] = useState(false);
  const [currentSession, setCurrentSession] = useState<SessionLog | null>(null);
  const tickRef = useRef<number | null>(null);

  // Auto recommend based on mode + target
  useEffect(() => {
    // Heuristics: study → 45/10 for <=180, otherwise 50/10; work → 50/10 or 60/5 for >240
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
        try { new Audio("/vercel.svg"); } catch {}
      } else {
        setOnBreak(false);
        setSecondsLeft(workMinutes * 60);
      }
    }
  }, [secondsLeft, isRunning, onBreak, breakMinutes, workMinutes]);

  const startTimer = () => {
    setIsRunning(true);
    setOnBreak(false);
    setSecondsLeft(workMinutes * 60);
    const today = new Date();
    const dateKey = today.toISOString().slice(0, 10);
    setCurrentSession({
      id: String(Date.now()),
      startTs: Date.now(),
      focusMinutes: workMinutes,
      breaks: [],
      dateKey,
    });
  };

  const stopTimer = () => {
    setIsRunning(false);
    setOnBreak(false);
    if (tickRef.current) window.clearInterval(tickRef.current);
    if (currentSession) {
      const finished: SessionLog = { ...currentSession, endTs: Date.now() };
      const logs = readLocal<SessionLog[]>(STORAGE_LOGS, []);
      writeLocal(STORAGE_LOGS, [finished, ...logs]);
      setCurrentSession(null);
    }
  };

  const recordBreakWithActivity = (activityId: string) => {
    if (!currentSession) return;
    const updated: SessionLog = {
      ...currentSession,
      breaks: [...currentSession.breaks, { ts: Date.now(), activityId }],
    };
    setCurrentSession(updated);
  };

  const timeFmt = useMemo(() => {
    const m = Math.floor(secondsLeft / 60);
    const s = secondsLeft % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  }, [secondsLeft]);

  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-5xl mx-auto px-4 py-6 grid gap-6">
        <section className="glass p-4">
          <h2 className="text-xl font-semibold">Cronómetro inteligente</h2>
          <div className="mt-3 grid sm:grid-cols-4 gap-4 items-end">
            <label className="text-sm">
              Modo
              <select
                className="mt-1 w-full px-3 py-2 rounded-md bg-black/10 border border-white/10"
                value={mode}
                onChange={(e) => setMode(e.target.value as any)}
              >
                <option value="study">Estudio</option>
                <option value="work">Trabajo</option>
              </select>
            </label>
            <label className="text-sm">
              Objetivo diario (min)
              <input
                type="number"
                min={30}
                max={600}
                value={targetMinutes}
                onChange={(e) => setTargetMinutes(parseInt(e.target.value || "0"))}
                className="mt-1 w-full px-3 py-2 rounded-md bg-black/10 border border-white/10"
              />
            </label>
            <label className="text-sm">
              Minutos de enfoque
              <input
                type="number"
                min={5}
                max={120}
                value={workMinutes}
                onChange={(e) => setWorkMinutes(parseInt(e.target.value || "0"))}
                className="mt-1 w-full px-3 py-2 rounded-md bg-black/10 border border-white/10"
              />
            </label>
            <label className="text-sm">
              Minutos de descanso
              <input
                type="number"
                min={1}
                max={60}
                value={breakMinutes}
                onChange={(e) => setBreakMinutes(parseInt(e.target.value || "0"))}
                className="mt-1 w-full px-3 py-2 rounded-md bg-black/10 border border-white/10"
              />
            </label>
            <div className="flex gap-2">
              {!isRunning ? (
                <button
                  onClick={startTimer}
                  className="h-10 px-4 btn-primary"
                >
                  Iniciar
                </button>
              ) : (
                <button
                  onClick={stopTimer}
                  className="h-10 px-4 btn-secondary"
                >
                  Detener
                </button>
              )}
            </div>
          </div>
          <div className="mt-6 text-center">
            <div className="inline-flex items-center justify-center px-6 py-4 rounded-2xl text-6xl font-mono text-background" style={{
              backgroundImage: "linear-gradient(135deg, var(--accent), var(--accent-2))",
              boxShadow: "0 15px 60px rgba(124,58,237,0.35)"
            }}>
              {onBreak ? "Descanso" : "Enfoque"} · {timeFmt}
            </div>
          </div>
        </section>

        <section className="glass p-4">
          <h3 className="font-semibold">Actividades durante el descanso</h3>
          <div className="mt-2 flex flex-wrap gap-2">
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
                  className={`px-3 py-1 rounded-md border ${
                    active ? "btn-primary text-background" : "border-white/20 bg-white/10"
                  }`}
                >
                  {a.title}
                </button>
              );
            })}
          </div>
          {onBreak && (
            <div className="mt-4">
              <p className="opacity-80 text-sm">Marca una actividad realizada:</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {DEFAULT_ACTIVITIES.filter((a) => selectedActivities.includes(a.id)).map(
                  (a) => (
                    <button
                      key={a.id}
                      onClick={() => recordBreakWithActivity(a.id)}
                      className="px-3 py-1 rounded-md btn-secondary hover:opacity-90"
                    >
                      {a.title}
                    </button>
                  )
                )}
              </div>
            </div>
          )}
        </section>

        <section className="glass p-4">
          <h3 className="font-semibold">Consejos</h3>
          <ul className="mt-2 text-sm list-disc pl-5 space-y-1 opacity-90">
            <li>
              {mode === "study"
                ? "Para estudiar, mantén bloques de 45–50 min y repaso al final."
                : "Para trabajo, prioriza 50–60 min con pausas cortas y agenda tareas por prioridad."}
            </li>
            <li>
              {targetMinutes <= 120
                ? "Objetivo corto: busca consistencia diaria antes de aumentar tiempo."
                : targetMinutes <= 240
                ? "Objetivo medio: divide en 3–4 bloques para mantener energía."
                : "Objetivo alto: inserta micro-actividades físicas en cada bloque para sostener el ritmo."}
            </li>
            <li>
              {workMinutes >= 60
                ? "Bloques largos: añade una pausa visual de 20–30s cada 15 min."
                : "Bloques moderados: usa checklist breve para mantener foco al retomar."}
            </li>
          </ul>
        </section>
      </main>
    </div>
  );
}


