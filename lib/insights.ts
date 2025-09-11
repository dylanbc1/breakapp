export type Insight = { title: string; detail: string };

type SessionLog = {
  id: string;
  startTs: number;
  endTs?: number;
  focusMinutes: number;
  breaks: { ts: number; activityId: string }[];
  note?: string;
  dateKey: string; // yyyy-mm-dd
};

export function computeWeeklyInsights(logs: SessionLog[], now = new Date()): Insight[] {
  if (!logs.length) return [{ title: "Comienza a registrar", detail: "Aún no hay datos para recomendaciones." }];

  const msPerDay = 24 * 60 * 60 * 1000;
  const startOfWeek = new Date(now);
  startOfWeek.setHours(0, 0, 0, 0);
  const day = startOfWeek.getDay();
  const diffToMonday = (day + 6) % 7; // 0=Sun
  startOfWeek.setTime(startOfWeek.getTime() - diffToMonday * msPerDay);

  const endOfWeek = new Date(startOfWeek.getTime() + 7 * msPerDay);

  const inWeek = logs.filter((l) => {
    const ts = l.startTs;
    return ts >= startOfWeek.getTime() && ts < endOfWeek.getTime();
  });

  const totalSessions = inWeek.length;
  const totalBreaks = inWeek.reduce((a, l) => a + l.breaks.length, 0);
  const totalFocus = inWeek.reduce((a, l) => a + l.focusMinutes, 0);

  const byDay = new Map<string, { sessions: number; focus: number; breaks: number }>();
  for (const l of inWeek) {
    const agg = byDay.get(l.dateKey) || { sessions: 0, focus: 0, breaks: 0 };
    agg.sessions += 1;
    agg.focus += l.focusMinutes;
    agg.breaks += l.breaks.length;
    byDay.set(l.dateKey, agg);
  }

  const avgFocus = totalSessions ? totalFocus / totalSessions : 0;
  const avgBreaks = totalSessions ? totalBreaks / totalSessions : 0;

  const insights: Insight[] = [];
  insights.push({
    title: "Resumen semanal",
    detail: `${totalSessions} sesiones, ${Math.round(totalFocus)} min enfoque, ${totalBreaks} descansos.`,
  });

  if (avgFocus < 40) {
    insights.push({
      title: "Sesiones más cortas de lo ideal",
      detail: "Prueba bloques de 45–50 min si te es posible; ajusta gradualmente.",
    });
  } else if (avgFocus > 70) {
    insights.push({
      title: "Bloques largos",
      detail: "Si terminas agotado, considera reducir a 60 min y aumentar micro-descansos.",
    });
  }

  if (avgBreaks < 1) {
    insights.push({
      title: "Pocos descansos",
      detail: "Incluye al menos 1 micro-actividad por bloque para reactivar cuerpo y mente.",
    });
  }

  // Hallar el día con menos enfoque
  const worstDay = Array.from(byDay.entries()).sort((a, b) => a[1].focus - b[1].focus)[0];
  if (worstDay) {
    insights.push({
      title: "Día a reforzar",
      detail: `${worstDay[0]} tuvo menos minutos de enfoque. Agenda un bloque protegido ese día.`,
    });
  }

  return insights;
}


