"use client";

import React, { useMemo, useState } from "react";
import MobileHeader from "../components/MobileHeader";
import MobileNav from "../components/MobileNav";
import { readLocal, writeLocal, SessionLog } from "../../lib/storage";
import { useAuth } from "../../lib/auth-context";

const STORAGE_LOGS = "breakapp_logs_v2";

export default function ReportsPage() {
  const { user } = useAuth();
  const [logs, setLogs] = useState<SessionLog[]>(() =>
    readLocal<SessionLog[]>(STORAGE_LOGS, [])
  );
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [selectedPeriod, setSelectedPeriod] = useState<"7" | "30" | "90">("30");

  const userLogs = useMemo(() => {
    if (!user) return [];
    return logs.filter(l => l.userId === user.email);
  }, [logs, user]);

  const filteredLogs = useMemo(() => {
    const days = parseInt(selectedPeriod);
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
    return userLogs.filter(l => l.startTs >= cutoff);
  }, [userLogs, selectedPeriod]);

  const grouped = useMemo(() => {
    const map = new Map<string, SessionLog[]>();
    for (const l of filteredLogs) {
      const arr = map.get(l.dateKey) || [];
      arr.push(l);
      map.set(l.dateKey, arr);
    }
    return Array.from(map.entries())
      .sort((a, b) => (a[0] < b[0] ? 1 : -1))
      .map(([date, items]) => ({ date, items }));
  }, [filteredLogs]);

  const stats = useMemo(() => {
    const totalSessions = filteredLogs.length;
    const totalFocusMinutes = filteredLogs.reduce((sum, l) => sum + l.focusMinutes, 0);
    const totalBreaks = filteredLogs.reduce((sum, l) => sum + l.breaks.length, 0);
    const avgProductivity = filteredLogs.filter(l => l.productivity).length > 0
      ? (filteredLogs.filter(l => l.productivity).reduce((sum, l) => sum + (l.productivity || 0), 0) / filteredLogs.filter(l => l.productivity).length).toFixed(1)
      : "N/A";
    
    const daysActive = new Set(filteredLogs.map(l => l.dateKey)).size;
    const avgSessionsPerDay = daysActive > 0 ? (totalSessions / daysActive).toFixed(1) : "0";
    
    return {
      totalSessions,
      totalFocusMinutes,
      totalBreaks,
      avgProductivity,
      daysActive,
      avgSessionsPerDay,
    };
  }, [filteredLogs]);

  const saveNote = (id: string) => {
    const next = logs.map((l) => (l.id === id ? { ...l, note: noteDrafts[id] } : l));
    setLogs(next);
    writeLocal(STORAGE_LOGS, next);
  };

  const exportToCSV = () => {
    const headers = ["Fecha", "Inicio", "Fin", "Minutos Enfoque", "Descansos", "Productividad", "Estado", "Notas"];
    const rows = filteredLogs.map(l => [
      l.dateKey,
      new Date(l.startTs).toLocaleTimeString(),
      l.endTs ? new Date(l.endTs).toLocaleTimeString() : "",
      l.focusMinutes,
      l.breaks.length,
      l.productivity || "",
      l.mood || "",
      l.note || "",
    ]);
    
    const csv = [headers, ...rows].map(row => row.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `breakapp-report-${selectedPeriod}days.csv`;
    a.click();
  };

  const moodEmojis = {
    great: "😊",
    good: "🙂",
    neutral: "😐",
    tired: "😴",
    stressed: "😰",
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-gray-50 to-gray-100 pb-nav">
      <MobileHeader title="Reportes" />
      <main className="px-4 py-6 mobile-scroll hide-scrollbar">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-transparent bg-clip-text gradient-animated" 
                style={{ backgroundImage: "linear-gradient(135deg, var(--accent), var(--accent-2))" }}>
              Reportes y Análisis
            </h1>
            <p className="text-gray-600 mt-1">Historial detallado de tus sesiones de trabajo y descanso</p>
          </div>
          
          <div className="flex gap-3 items-center">
            <select
              className="px-4 py-2 rounded-lg border-2 border-gray-200 focus:border-accent focus:outline-none font-medium"
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value as any)}
            >
              <option value="7">Últimos 7 días</option>
              <option value="30">Últimos 30 días</option>
              <option value="90">Últimos 90 días</option>
            </select>
            
            <button
              onClick={exportToCSV}
              className="btn-secondary"
              disabled={filteredLogs.length === 0}
            >
              📥 Exportar CSV
            </button>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          <div className="glass p-5 card-hover">
            <div className="text-sm text-gray-600 mb-1">Total Sesiones</div>
            <div className="text-2xl font-bold text-accent">{stats.totalSessions}</div>
          </div>
          <div className="glass p-5 card-hover">
            <div className="text-sm text-gray-600 mb-1">Min. de Enfoque</div>
            <div className="text-2xl font-bold text-accent">{stats.totalFocusMinutes}</div>
          </div>
          <div className="glass p-5 card-hover">
            <div className="text-sm text-gray-600 mb-1">Total Descansos</div>
            <div className="text-2xl font-bold text-accent">{stats.totalBreaks}</div>
          </div>
          <div className="glass p-5 card-hover">
            <div className="text-sm text-gray-600 mb-1">Días Activos</div>
            <div className="text-2xl font-bold text-accent">{stats.daysActive}</div>
          </div>
          <div className="glass p-5 card-hover">
            <div className="text-sm text-gray-600 mb-1">Sesiones/Día</div>
            <div className="text-2xl font-bold text-accent">{stats.avgSessionsPerDay}</div>
          </div>
          <div className="glass p-5 card-hover">
            <div className="text-sm text-gray-600 mb-1">Productividad</div>
            <div className="text-2xl font-bold text-accent">{stats.avgProductivity}/5</div>
          </div>
        </div>

        {/* Sessions by Day */}
        {grouped.length === 0 && (
          <div className="glass p-12 text-center">
            <div className="text-4xl mb-4">📊</div>
            <p className="text-gray-600 text-lg">No hay sesiones registradas en este período</p>
            <p className="text-gray-500 text-sm mt-2">Comienza una sesión desde el Dashboard para ver tus reportes aquí</p>
          </div>
        )}
        
        <div className="space-y-6">
          {grouped.map(({ date, items }) => {
            const dayTotal = items.reduce((sum, l) => sum + l.focusMinutes, 0);
            const dayBreaks = items.reduce((sum, l) => sum + l.breaks.length, 0);
            
            return (
              <section key={date} className="glass p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-xl font-bold">{new Date(date).toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</h2>
                    <div className="text-sm text-gray-600 mt-1">
                      {items.length} sesión{items.length !== 1 ? 'es' : ''} · {dayTotal} min de enfoque · {dayBreaks} descansos
                    </div>
                  </div>
                </div>
                
                <div className="space-y-4">
                  {items.map((l) => (
                    <div key={l.id} className="border-2 border-gray-200 rounded-xl p-5 bg-white hover:shadow-md transition-all">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <span className="text-sm font-semibold text-gray-700">
                              🕐 {new Date(l.startTs).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
                              {l.endTs && ` - ${new Date(l.endTs).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}`}
                            </span>
                            <span className="px-3 py-1 rounded-full text-xs font-medium bg-gradient-to-r from-indigo-50 to-violet-50 text-accent border border-accent/20">
                              {l.focusMinutes} min
                            </span>
                          </div>
                          
                          <div className="flex flex-wrap gap-2 text-sm">
                            <span className="text-gray-600">
                              🎯 {l.breaks.length} descanso{l.breaks.length !== 1 ? 's' : ''}
                            </span>
                            {l.productivity && (
                              <span className="text-gray-600">
                                📊 Productividad: {l.productivity}/5
                              </span>
                            )}
                            {l.mood && (
                              <span className="text-gray-600">
                                {moodEmojis[l.mood]} {l.mood}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      {l.breaks.length > 0 && (
                        <div className="mb-3 p-3 bg-gray-50 rounded-lg">
                          <div className="text-xs font-semibold text-gray-700 mb-2">Actividades realizadas:</div>
                          <div className="flex flex-wrap gap-2">
                            {l.breaks.map((b, idx) => (
                              <span key={idx} className="px-2 py-1 bg-white border border-gray-200 rounded text-xs">
                                {b.activityKind}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      <div>
                        <label className="text-xs font-semibold text-gray-700 block mb-2">
                          📝 Notas de la sesión
                        </label>
                        <textarea
                          placeholder="Agrega notas sobre esta sesión (logros, dificultades, observaciones...)"
                          className="w-full min-h-20 px-3 py-2 rounded-lg border-2 border-gray-200 focus:border-accent focus:outline-none text-sm"
                          value={noteDrafts[l.id] ?? l.note ?? ""}
                          onChange={(e) =>
                            setNoteDrafts((d) => ({ ...d, [l.id]: e.target.value }))
                          }
                        />
                        <div className="mt-2 flex justify-end">
                          <button
                            className="px-4 py-2 rounded-lg bg-accent text-white text-sm font-medium hover:shadow-md transition-all"
                            onClick={() => saveNote(l.id)}
                          >
                            💾 Guardar nota
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>

        {/* Legal Compliance Notice */}
        {filteredLogs.length > 0 && (
          <div className="mt-8 glass p-6">
            <h3 className="text-lg font-semibold mb-3">📋 Información de Cumplimiento Legal</h3>
            <div className="text-sm text-gray-600 space-y-2">
              <p>
                ✓ Todos los registros incluyen timestamps precisos, identificadores únicos y metadatos completos.
              </p>
              <p>
                ✓ Los datos se almacenan de forma persistente y pueden ser exportados en formato CSV para auditorías.
              </p>
              <p>
                ✓ Información crítica incluye: actividad del usuario, productividad, estado emocional y patrones de trabajo/descanso.
              </p>
              <p>
                ✓ Los reportes son adecuados para análisis de cumplimiento laboral, estudios de bienestar y optimización de recursos.
              </p>
            </div>
          </div>
        )}
      </main>
      <MobileNav />
    </div>
  );
}
