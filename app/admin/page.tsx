"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import MobileHeader from "../components/MobileHeader";
import MobileNav from "../components/MobileNav";
import { useAuth } from "../../lib/auth-context";
import { getAllSessions, getAllUsers, getOrganizationSessions, getAllEvents } from "../../lib/storage";

export default function AdminPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [selectedView, setSelectedView] = useState<"overview" | "users" | "sessions" | "events">("overview");
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [dateFilter, setDateFilter] = useState<string>("30"); // días

  useEffect(() => {
    if (!user) {
      router.push("/login");
    } else if (user.role !== "admin") {
      router.push("/dashboard");
    }
  }, [user, router]);

  const allSessions = useMemo(() => {
    const sessions = user?.organizationId 
      ? getOrganizationSessions(user.organizationId)
      : getAllSessions();
    
    const days = parseInt(dateFilter);
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
    return sessions.filter(s => s.startTs >= cutoff);
  }, [user, dateFilter]);

  const allUsers = useMemo(() => {
    const users = getAllUsers();
    if (user?.organizationId) {
      return users.filter(u => u.organizationId === user.organizationId);
    }
    return users;
  }, [user]);

  const allEvents = useMemo(() => {
    const events = getAllEvents();
    const days = parseInt(dateFilter);
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
    return events.filter(e => e.timestamp >= cutoff);
  }, [dateFilter]);

  const metrics = useMemo(() => {
    const totalSessions = allSessions.length;
    const totalFocusMinutes = allSessions.reduce((sum, s) => sum + s.focusMinutes, 0);
    const totalBreaks = allSessions.reduce((sum, s) => sum + s.breaks.length, 0);
    const avgSessionMinutes = totalSessions > 0 ? Math.round(totalFocusMinutes / totalSessions) : 0;
    const avgBreaksPerSession = totalSessions > 0 ? (totalBreaks / totalSessions).toFixed(1) : "0";
    
    // Análisis de productividad
    const sessionsWithProductivity = allSessions.filter(s => s.productivity);
    const avgProductivity = sessionsWithProductivity.length > 0
      ? (sessionsWithProductivity.reduce((sum, s) => sum + (s.productivity || 0), 0) / sessionsWithProductivity.length).toFixed(1)
      : "N/A";
    
    // Análisis de estado de ánimo
    const moodCounts = allSessions.reduce((acc, s) => {
      if (s.mood) acc[s.mood] = (acc[s.mood] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    const mostCommonMood = Object.entries(moodCounts).sort(([,a], [,b]) => b - a)[0]?.[0] || "N/A";
    
    // Usuarios más activos
    const userActivity = allSessions.reduce((acc, s) => {
      acc[s.userId] = (acc[s.userId] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    const topUsers = Object.entries(userActivity)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5);
    
    return {
      totalSessions,
      totalFocusMinutes,
      totalBreaks,
      avgSessionMinutes,
      avgBreaksPerSession,
      avgProductivity,
      mostCommonMood,
      topUsers,
      activeUsers: allUsers.length,
    };
  }, [allSessions, allUsers]);

  const userStats = useMemo(() => {
    return allUsers.map(u => {
      const userSessions = allSessions.filter(s => s.userId === u.userId);
      const totalMinutes = userSessions.reduce((sum, s) => sum + s.focusMinutes, 0);
      const avgProductivity = userSessions.filter(s => s.productivity).length > 0
        ? (userSessions.filter(s => s.productivity).reduce((sum, s) => sum + (s.productivity || 0), 0) / userSessions.filter(s => s.productivity).length).toFixed(1)
        : "N/A";
      
      const lastSession = userSessions.sort((a, b) => b.startTs - a.startTs)[0];
      const lastActive = lastSession ? new Date(lastSession.startTs).toLocaleDateString() : "N/A";
      
      return {
        userId: u.userId,
        role: u.role,
        organizationId: u.organizationId,
        sessions: userSessions.length,
        totalMinutes,
        avgProductivity,
        lastActive,
      };
    }).sort((a, b) => b.sessions - a.sessions);
  }, [allUsers, allSessions]);

  if (!user || user.role !== "admin") {
    return null;
  }

  const moodEmojis = {
    great: "😊",
    good: "🙂",
    neutral: "😐",
    tired: "😴",
    stressed: "😰",
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-gray-50 to-gray-100 pb-nav">
      <MobileHeader title="Admin" />
      <main className="px-4 py-6 mobile-scroll hide-scrollbar">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-transparent bg-clip-text gradient-animated" 
                style={{ backgroundImage: "linear-gradient(135deg, var(--accent), var(--accent-2), var(--accent-3))" }}>
              Panel de Administrador
            </h1>
            <p className="text-gray-600 mt-1">Monitoreo y análisis de actividad de {user.organizationId || "todos los usuarios"}</p>
          </div>
          
          <div className="flex gap-3 items-center">
            <label className="text-sm font-medium">
              Últimos:
              <select
                className="ml-2 px-3 py-1.5 rounded-lg border-2 border-gray-200 focus:border-accent focus:outline-none"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
              >
                <option value="7">7 días</option>
                <option value="30">30 días</option>
                <option value="90">90 días</option>
                <option value="365">1 año</option>
              </select>
            </label>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-2 mb-6 border-b border-gray-200">
          {[
            { id: "overview", label: "Resumen", icon: "📊" },
            { id: "users", label: "Usuarios", icon: "👥" },
            { id: "sessions", label: "Sesiones", icon: "⏱️" },
            { id: "events", label: "Eventos", icon: "📝" },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setSelectedView(tab.id as any)}
              className={`px-4 py-2 font-medium transition-colors ${
                selectedView === tab.id
                  ? "text-accent border-b-2 border-accent"
                  : "text-gray-600 hover:text-accent"
              }`}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        {/* Overview */}
        {selectedView === "overview" && (
          <div className="space-y-6">
            {/* Metrics Grid */}
            <div className="grid md:grid-cols-4 gap-4">
              <div className="glass p-6 card-hover">
                <div className="text-sm text-gray-600 mb-1">Usuarios Activos</div>
                <div className="text-3xl font-bold text-accent">{metrics.activeUsers}</div>
              </div>
              <div className="glass p-6 card-hover">
                <div className="text-sm text-gray-600 mb-1">Total Sesiones</div>
                <div className="text-3xl font-bold text-accent">{metrics.totalSessions}</div>
              </div>
              <div className="glass p-6 card-hover">
                <div className="text-sm text-gray-600 mb-1">Minutos de Enfoque</div>
                <div className="text-3xl font-bold text-accent">{metrics.totalFocusMinutes.toLocaleString()}</div>
              </div>
              <div className="glass p-6 card-hover">
                <div className="text-sm text-gray-600 mb-1">Total Descansos</div>
                <div className="text-3xl font-bold text-accent">{metrics.totalBreaks}</div>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {/* Performance Metrics */}
              <div className="glass p-6">
                <h3 className="text-lg font-semibold mb-4">📈 Métricas de Rendimiento</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span className="text-sm text-gray-600">Promedio por sesión</span>
                    <span className="font-semibold">{metrics.avgSessionMinutes} min</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span className="text-sm text-gray-600">Descansos por sesión</span>
                    <span className="font-semibold">{metrics.avgBreaksPerSession}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span className="text-sm text-gray-600">Productividad promedio</span>
                    <span className="font-semibold">{metrics.avgProductivity}/5</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span className="text-sm text-gray-600">Estado más común</span>
                    <span className="font-semibold">{moodEmojis[metrics.mostCommonMood as keyof typeof moodEmojis] || ""} {metrics.mostCommonMood}</span>
                  </div>
                </div>
              </div>

              {/* Top Users */}
              <div className="glass p-6">
                <h3 className="text-lg font-semibold mb-4">🏆 Usuarios Más Activos</h3>
                <div className="space-y-2">
                  {metrics.topUsers.map(([userId, count], idx) => (
                    <div key={userId} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <span className="text-lg font-bold text-accent">#{idx + 1}</span>
                        <span className="text-sm font-medium truncate max-w-[200px]">{userId}</span>
                      </div>
                      <span className="text-sm font-semibold">{count} sesiones</span>
                    </div>
                  ))}
                  {metrics.topUsers.length === 0 && (
                    <p className="text-sm text-gray-500 text-center py-4">No hay datos disponibles</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Users View */}
        {selectedView === "users" && (
          <div className="space-y-4">
            <div className="glass overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Usuario</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Rol</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Sesiones</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Min. Totales</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Productividad</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Última Actividad</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {userStats.map(stat => (
                    <tr key={stat.userId} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 text-sm font-medium truncate max-w-xs">{stat.userId}</td>
                      <td className="px-6 py-4 text-sm">
                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-gradient-to-r from-indigo-50 to-violet-50 text-accent border border-accent/20">
                          {stat.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm font-semibold">{stat.sessions}</td>
                      <td className="px-6 py-4 text-sm">{stat.totalMinutes.toLocaleString()}</td>
                      <td className="px-6 py-4 text-sm">{stat.avgProductivity}/5</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{stat.lastActive}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {userStats.length === 0 && (
                <div className="p-8 text-center text-gray-500">
                  No hay usuarios registrados en el período seleccionado
                </div>
              )}
            </div>
          </div>
        )}

        {/* Sessions View */}
        {selectedView === "sessions" && (
          <div className="space-y-4">
            <div className="glass overflow-hidden">
              <div className="max-h-[600px] overflow-y-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200 sticky top-0">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Fecha</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Usuario</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Duración</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Descansos</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Productividad</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Estado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {allSessions.sort((a, b) => b.startTs - a.startTs).map(session => (
                      <tr key={session.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {new Date(session.startTs).toLocaleString()}
                        </td>
                        <td className="px-6 py-4 text-sm font-medium truncate max-w-xs">{session.userId}</td>
                        <td className="px-6 py-4 text-sm">{session.focusMinutes} min</td>
                        <td className="px-6 py-4 text-sm">{session.breaks.length}</td>
                        <td className="px-6 py-4 text-sm">
                          {session.productivity ? `${session.productivity}/5` : "-"}
                        </td>
                        <td className="px-6 py-4 text-sm">
                          {session.mood ? `${moodEmojis[session.mood as keyof typeof moodEmojis]} ${session.mood}` : "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {allSessions.length === 0 && (
                <div className="p-8 text-center text-gray-500">
                  No hay sesiones registradas en el período seleccionado
                </div>
              )}
            </div>
          </div>
        )}

        {/* Events View */}
        {selectedView === "events" && (
          <div className="space-y-4">
            <div className="glass overflow-hidden">
              <div className="max-h-[600px] overflow-y-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200 sticky top-0">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Timestamp</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Usuario</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Tipo de Evento</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Metadata</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {allEvents.sort((a, b) => b.timestamp - a.timestamp).map(event => (
                      <tr key={event.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 text-xs text-gray-600">
                          {new Date(event.timestamp).toLocaleString()}
                        </td>
                        <td className="px-6 py-4 text-sm font-medium truncate max-w-xs">{event.userId}</td>
                        <td className="px-6 py-4 text-sm">
                          <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100">
                            {event.eventType}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-xs text-gray-500 max-w-xs truncate">
                          {event.metadata ? JSON.stringify(event.metadata) : "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {allEvents.length === 0 && (
                <div className="p-8 text-center text-gray-500">
                  No hay eventos registrados en el período seleccionado
                </div>
              )}
            </div>
          </div>
        )}
      </main>
      <MobileNav />
    </div>
  );
}

