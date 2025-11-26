"use client";

import React, { useMemo } from "react";
import MobileHeader from "../components/MobileHeader";
import MobileNav from "../components/MobileNav";
import { readLocal, SessionLog } from "../../lib/storage";
import { computeWeeklyInsights, type Insight } from "../../lib/insights";
import { useAuth } from "../../lib/auth-context";

const STORAGE_LOGS = "breakapp_logs_v2";

export default function InsightsPage() {
  const { user } = useAuth();
  
  const logs = useMemo(() => {
    const allLogs = readLocal<SessionLog[]>(STORAGE_LOGS, []);
    if (!user) return [];
    return allLogs.filter(l => l.userId === user.email);
  }, [user]);
  
  const insights: Insight[] = useMemo(() => computeWeeklyInsights(logs as any), [logs]);

  const weeklyStats = useMemo(() => {
    const lastWeek = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const weekLogs = logs.filter(l => l.startTs >= lastWeek);
    
    const totalSessions = weekLogs.length;
    const totalMinutes = weekLogs.reduce((sum, l) => sum + l.focusMinutes, 0);
    const totalBreaks = weekLogs.reduce((sum, l) => sum + l.breaks.length, 0);
    const daysActive = new Set(weekLogs.map(l => l.dateKey)).size;
    
    const avgProductivity = weekLogs.filter(l => l.productivity).length > 0
      ? (weekLogs.filter(l => l.productivity).reduce((sum, l) => sum + (l.productivity || 0), 0) / weekLogs.filter(l => l.productivity).length).toFixed(1)
      : "N/A";
    
    // Análisis de estado de ánimo
    const moodCounts = weekLogs.reduce((acc, l) => {
      if (l.mood) acc[l.mood] = (acc[l.mood] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    const mostCommonMood = Object.entries(moodCounts).sort(([,a], [,b]) => b - a)[0]?.[0] || "N/A";
    
    return {
      totalSessions,
      totalMinutes,
      totalBreaks,
      daysActive,
      avgProductivity,
      mostCommonMood,
      avgSessionsPerDay: daysActive > 0 ? (totalSessions / daysActive).toFixed(1) : "0",
    };
  }, [logs]);

  const moodEmojis = {
    great: "😊",
    good: "🙂",
    neutral: "😐",
    tired: "😴",
    stressed: "😰",
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-gray-50 to-gray-100 pb-nav">
      <MobileHeader title="Insights" />
      <main className="px-4 py-6 mobile-scroll hide-scrollbar">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-transparent bg-clip-text gradient-animated" 
              style={{ backgroundImage: "linear-gradient(135deg, var(--accent), var(--accent-2))" }}>
            Insights Semanales
          </h1>
          <p className="text-gray-600 mt-1">Análisis inteligente de tus patrones y recomendaciones personalizadas</p>
        </div>

        {/* Weekly Stats */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <div className="stat-card card-hover animate-slide-up">
            <div className="flex items-center justify-between mb-3">
              <div className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Sesiones</div>
              <div className="text-2xl">📊</div>
            </div>
            <div className="text-4xl font-bold bg-gradient-to-br from-indigo-600 to-violet-600 bg-clip-text text-transparent">{weeklyStats.totalSessions}</div>
            <div className="text-xs text-gray-500 mt-2 font-medium">{weeklyStats.avgSessionsPerDay}/día</div>
          </div>
          <div className="stat-card card-hover animate-slide-up" style={{ animationDelay: "0.1s" }}>
            <div className="flex items-center justify-between mb-3">
              <div className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Minutos</div>
              <div className="text-2xl">⏱️</div>
            </div>
            <div className="text-4xl font-bold bg-gradient-to-br from-cyan-600 to-blue-600 bg-clip-text text-transparent">{weeklyStats.totalMinutes}</div>
            <div className="text-xs text-gray-500 mt-2 font-medium">{weeklyStats.daysActive} días activos</div>
          </div>
          <div className="stat-card card-hover animate-slide-up" style={{ animationDelay: "0.2s" }}>
            <div className="flex items-center justify-between mb-3">
              <div className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Productividad</div>
              <div className="text-2xl">📈</div>
            </div>
            <div className="text-4xl font-bold bg-gradient-to-br from-emerald-600 to-teal-600 bg-clip-text text-transparent">{weeklyStats.avgProductivity}/5</div>
            <div className="text-xs text-gray-500 mt-2 font-medium">Promedio semanal</div>
          </div>
          <div className="stat-card card-hover animate-slide-up" style={{ animationDelay: "0.3s" }}>
            <div className="flex items-center justify-between mb-3">
              <div className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Estado</div>
              <div className="text-2xl">{moodEmojis[weeklyStats.mostCommonMood as keyof typeof moodEmojis] || "📊"}</div>
            </div>
            <div className="text-4xl font-bold bg-gradient-to-br from-pink-600 to-rose-600 bg-clip-text text-transparent capitalize">{weeklyStats.mostCommonMood}</div>
            <div className="text-xs text-gray-500 mt-2 font-medium">Más común</div>
          </div>
        </div>

        {/* Insights */}
        {insights.length === 0 ? (
          <div className="glass p-12 text-center">
            <div className="text-4xl mb-4">💡</div>
            <p className="text-gray-600 text-lg mb-2">No hay suficientes datos para generar insights</p>
            <p className="text-gray-500 text-sm">Completa al menos una semana de sesiones para recibir análisis personalizados</p>
          </div>
        ) : (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-gray-800">💡 Recomendaciones Personalizadas</h2>
            <div className="grid md:grid-cols-2 gap-5">
              {insights.map((insight, idx) => (
                <div key={idx} className="glass p-7 card-hover animate-scale-in" style={{ animationDelay: `${idx * 0.1}s` }}>
                  <div className="flex items-start gap-5">
                    <div className="text-4xl p-3 bg-gradient-to-br from-indigo-100 to-violet-100 rounded-2xl">
                      {idx === 0 ? "🎯" : idx === 1 ? "⚡" : idx === 2 ? "🏆" : "💪"}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-xl mb-3 text-gray-800">{insight.title}</h3>
                      <p className="text-sm text-gray-600 leading-relaxed">{insight.detail}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Additional Tips */}
        <div className="mt-8 glass p-8">
          <h3 className="text-xl font-bold mb-6 text-gray-800">📚 Consejos Basados en Ciencia</h3>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold text-accent mb-3">🧠 Enfoque Profundo</h4>
              <ul className="space-y-2 text-sm text-gray-700">
                <li className="flex items-start gap-2">
                  <span className="text-accent">•</span>
                  <span>Los bloques de 45-50 min optimizan la retención de información</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-accent">•</span>
                  <span>Evita multitasking: reduce productividad hasta un 40%</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-accent">•</span>
                  <span>Las primeras 2-3 horas del día son ideales para trabajo cognitivo</span>
                </li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold text-accent mb-3">🎯 Descansos Efectivos</h4>
              <ul className="space-y-2 text-sm text-gray-700">
                <li className="flex items-start gap-2">
                  <span className="text-accent">•</span>
                  <span>Movimiento físico aumenta flujo sanguíneo cerebral en 20%</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-accent">•</span>
                  <span>Regla 20-20-20: reduce fatiga visual significativamente</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-accent">•</span>
                  <span>5 minutos de actividad cada hora mejora creatividad</span>
                </li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold text-accent mb-3">💪 Bienestar</h4>
              <ul className="space-y-2 text-sm text-gray-700">
                <li className="flex items-start gap-2">
                  <span className="text-accent">•</span>
                  <span>Hidratación: mejora función cognitiva hasta 14%</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-accent">•</span>
                  <span>Respiración profunda reduce cortisol (hormona del estrés)</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-accent">•</span>
                  <span>Cambios posturales cada 30 min previenen dolores</span>
                </li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold text-accent mb-3">📊 Productividad</h4>
              <ul className="space-y-2 text-sm text-gray-700">
                <li className="flex items-start gap-2">
                  <span className="text-accent">•</span>
                  <span>Planificar el día anterior ahorra 10% de tiempo</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-accent">•</span>
                  <span>Batch similar tasks: reduce cambio de contexto</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-accent">•</span>
                  <span>Tracking consciente aumenta motivación intrínseca</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Next Steps */}
        {weeklyStats.totalSessions > 0 && (
          <div className="mt-8 glass p-8 bg-gradient-to-r from-indigo-50 to-violet-50">
            <h3 className="text-xl font-bold mb-4 text-gray-800">🚀 Próximos Pasos</h3>
            <div className="space-y-3 text-sm text-gray-700">
              {weeklyStats.totalSessions < 5 && (
                <p className="flex items-start gap-2">
                  <span className="text-accent font-bold">→</span>
                  <span>Intenta completar al menos 1 sesión diaria para establecer un hábito consistente</span>
                </p>
              )}
              {parseFloat(weeklyStats.avgProductivity) < 3 && weeklyStats.avgProductivity !== "N/A" && (
                <p className="flex items-start gap-2">
                  <span className="text-accent font-bold">→</span>
                  <span>Tu productividad está baja. Considera reducir duración de bloques o aumentar descansos</span>
                </p>
              )}
              {weeklyStats.totalBreaks < weeklyStats.totalSessions && (
                <p className="flex items-start gap-2">
                  <span className="text-accent font-bold">→</span>
                  <span>Estás haciendo pocos descansos. Intenta al menos 1 actividad por sesión</span>
                </p>
              )}
              {weeklyStats.daysActive < 5 && (
                <p className="flex items-start gap-2">
                  <span className="text-accent font-bold">→</span>
                  <span>Aumenta tu consistencia: trabaja hacia 5-6 días activos por semana</span>
                </p>
              )}
              {weeklyStats.mostCommonMood === "stressed" || weeklyStats.mostCommonMood === "tired" && (
                <p className="flex items-start gap-2">
                  <span className="text-accent font-bold">→</span>
                  <span>Tu estado emocional indica fatiga. Considera más descansos y actividades de relajación</span>
                </p>
              )}
            </div>
          </div>
        )}
      </main>
      <MobileNav />
    </div>
  );
}
