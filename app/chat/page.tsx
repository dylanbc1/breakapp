"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Header from "../components/Header";
import { readLocal } from "../../lib/storage";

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

type ChatMessage = { id: string; role: "user" | "assistant"; content: string; ts: number };

function computeHeuristicAdvice(logs: SessionLog[]): string[] {
  const now = new Date();
  const lastMonthTs = now.getTime() - 30 * 24 * 60 * 60 * 1000;
  const lastMonth = logs.filter((l) => l.startTs >= lastMonthTs);
  if (!lastMonth.length) return [
    "No veo datos del último mes. Empieza registrando sesiones diarias para darte recomendaciones personalizadas.",
  ];

  const totalFocus = lastMonth.reduce((a, l) => a + l.focusMinutes, 0);
  const sessions = lastMonth.length;
  const avgFocus = sessions ? Math.round(totalFocus / sessions) : 0;
  const totalBreaks = lastMonth.reduce((a, l) => a + l.breaks.length, 0);
  const avgBreaks = sessions ? (totalBreaks / sessions) : 0;

  const byWeekday = new Array(7).fill(0);
  for (const l of lastMonth) {
    const d = new Date(l.startTs).getDay();
    byWeekday[d] += l.focusMinutes;
  }
  const worstDayIdx = byWeekday.indexOf(Math.min(...byWeekday));
  const weekdayNames = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

  const tips: string[] = [];
  tips.push(`En el último mes registraste ${sessions} sesiones con ${totalFocus} min de enfoque (promedio ${avgFocus} min/bloque).`);
  if (avgFocus < 40) tips.push("Eleva gradualmente tus bloques a 45–50 min para consolidar foco.");
  if (avgFocus > 70) tips.push("Bloques largos: prueba 60/5 o inserta micro-pausas visuales cada 15 min.");
  if (avgBreaks < 1) tips.push("Estás haciendo pocos descansos. Añade una actividad corta por bloque para resetear energía.");
  tips.push(`El día con menos enfoque fue ${weekdayNames[worstDayIdx]}. Agenda un bloque protegido en esa franja.`);
  tips.push("Reserva una revisión semanal (15 min) para planear objetivos y bloques del siguiente ciclo.");
  return tips;
}

export default function ChatPage() {
  const logs = useMemo(() => readLocal<SessionLog[]>(STORAGE_LOGS, []), []);
  const seededAdvice = useMemo(() => computeHeuristicAdvice(logs), [logs]);
  const metrics = useMemo(() => {
    const now = new Date();
    const lastMonthTs = now.getTime() - 30 * 24 * 60 * 60 * 1000;
    const lastMonth = logs.filter((l) => l.startTs >= lastMonthTs);
    const sessions = lastMonth.length;
    const totalFocus = lastMonth.reduce((a, l) => a + l.focusMinutes, 0);
    const avgFocus = sessions ? Math.round(totalFocus / sessions) : 0;
    const totalBreaks = lastMonth.reduce((a, l) => a + l.breaks.length, 0);
    const avgBreaks = sessions ? +(totalBreaks / sessions).toFixed(1) : 0;
    const days = new Set(lastMonth.map((l) => l.dateKey)).size;
    const byWeekday = new Array(7).fill(0);
    for (const l of lastMonth) byWeekday[new Date(l.startTs).getDay()] += l.focusMinutes;
    const weekdayNames = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
    const worstDayIdx = byWeekday.indexOf(Math.min(...byWeekday));
    const worstDay = worstDayIdx >= 0 ? weekdayNames[worstDayIdx] : "—";
    return { sessions, totalFocus, avgFocus, totalBreaks, avgBreaks, days, worstDay };
  }, [logs]);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "m1",
      role: "user",
      content: "¿Cómo puedo mejorar mi día a día para rendir más y tener más tiempo libre?",
      ts: Date.now() - 10000,
    },
    {
      id: "m2",
      role: "assistant",
      content:
        "Gracias por la pregunta. Puedo ayudarte a mejorar de forma medible combinando bloques de enfoque inteligentes, micro-descansos activos y una rutina semanal sostenible.\n\n" +
        "Trabajaré con tus propios datos locales (sesiones, minutos y descansos) para priorizar las palancas con mayor retorno: consistencia diaria, calidad del foco y recuperación breve pero efectiva. A continuación te daré un diagnóstico y un plan accionable tras tu primer mensaje, con metas claras y señales de progreso.",
      ts: Date.now() - 8000,
    },
  ]);
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    // Keep the scroll anchored to the bottom inside the chat container
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    } else {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages.length]);

  const send = () => {
    if (!input.trim()) return;
    const userMsg: ChatMessage = { id: String(Date.now()), role: "user", content: input.trim(), ts: Date.now() };
    setMessages((m) => [...m, userMsg]);
    setInput("");

    // Simulated AI reply based on last 30 days
    setTimeout(() => {
      const bullets = seededAdvice.map((t) => `• ${t}`).join("\n");
      const diag = `Diagnóstico (últimos 30 días)\n` +
        `• Sesiones: ${metrics.sessions}\n` +
        `• Minutos de enfoque totales: ${metrics.totalFocus}\n` +
        `• Promedio por bloque: ${metrics.avgFocus} min\n` +
        `• Descansos por bloque: ${metrics.avgBreaks}\n` +
        `• Días con actividad: ${metrics.days}\n` +
        `• Día a reforzar: ${metrics.worstDay}`;

      const opportunities = `Oportunidades clave\n` +
        `• Consolidar un bloque estándar (45–50 min) y hacerlo repetible.\n` +
        `• Incluir una micro-actividad física en cada descanso para elevar energía.\n` +
        `• Blindar el día con menor enfoque (${metrics.worstDay}) con un bloque protegido.`;

      const plan = `Plan de la semana (simple y accionable)\n` +
        `• Lunes–Viernes: 3–4 bloques de enfoque estándar.\n` +
        `• Descansos: 5–10 min con 1 micro-actividad (sentadillas, agua, estirar).\n` +
        `• Fin de día: 5 min para cerrar pendientes y planear el primer bloque de mañana.`;

      const habits = `Micro-hábitos que multiplican resultados\n` +
        `• Inicio automático: abre tu checklist del bloque al sentarte.\n` +
        `• Retoma rápido: al volver del descanso, escribe la próxima acción en 1 línea.\n` +
        `• Energía: bebe agua y mira lejos 20s cada ~15 min (pausa visual).`;

      const risks = `Riesgos y mitigaciones\n` +
        `• Interrupciones: pon modo no molestar durante los bloques y agrupa respuestas.\n` +
        `• Bloques muy largos: si superas 70 min de media, añade micro-pausas.
• Baja consistencia: si haces < 3 días por semana, reduce objetivo y prioriza rutina.`;

      const kpis = `Indicadores de éxito (progreso visible)\n` +
        `• +20–30% en minutos de enfoque totales semanales.\n` +
        `• ≥ 1 micro-descanso por bloque.\n` +
        `• Disminuir la varianza del peor día (especialmente ${metrics.worstDay}).`;

      const assistant: ChatMessage = {
        id: String(Date.now() + 1),
        role: "assistant",
        content:
          `Según tus registros locales, te comparto un plan concreto para optimizar foco, descansos y tiempo libre.\n\n` +
          `${diag}\n\n` +
          `${opportunities}\n\n` +
          `${plan}\n\n` +
          `${habits}\n\n` +
          `${kpis}\n\n` +
          `Recomendaciones personalizadas adicionales\n${bullets}\n\n` +
          `Siguiente paso: agenda hoy tu primer bloque de 45–50 min y marca una micro-actividad en el descanso. Mañana revisamos resultados y ajustamos.`,
        ts: Date.now() + 1,
      };
      setMessages((m) => [...m, assistant]);
    }, 500);
  };

  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-5xl mx-auto px-4 py-6 grid gap-4">
        <h1 className="text-2xl font-semibold">Chat de IA (simulado)</h1>
        <div ref={containerRef} className="glass p-4 h-[60vh] overflow-y-auto grid content-start gap-3">
          {messages.map((msg) => (
            <div key={msg.id} className={`max-w-[80%] px-4 py-2 rounded-2xl ${
              msg.role === "assistant"
                ? "self-start bg-white/10 border border-white/15"
                : "self-end text-background"}`}
                style={msg.role === "user" ? { backgroundImage: "linear-gradient(135deg, var(--accent), var(--accent-2))" } : {}}>
              <div className="text-xs opacity-70 mb-1">{msg.role === "assistant" ? "IA" : "Tú"}</div>
              <div className="whitespace-pre-wrap text-sm">{msg.content}</div>
            </div>
          ))}
          <div ref={endRef} />
        </div>
        <div className="flex gap-2">
          <input
            className="flex-1 px-3 py-2 rounded-md bg-black/10 border border-white/10"
            placeholder="Pregúntale cómo optimizar tu día, hábitos o tiempo libre"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" ? send() : undefined}
          />
          <button className="btn-primary" onClick={send}>Enviar</button>
        </div>
        <div className="opacity-80 text-xs">
          Respuestas simuladas usando tus registros locales. No se envían datos a servidores.
        </div>
      </main>
    </div>
  );
}


