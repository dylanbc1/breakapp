import { Activity, SessionLog, ActivityKind } from "./storage";

export interface ActivityRecommendation {
  activity: Activity;
  reason: string;
  priority: "high" | "medium" | "low";
}

/**
 * Sistema de recomendación inteligente de actividades
 */
export function recommendActivity(
  availableActivities: Activity[],
  currentSession: SessionLog | null,
  recentSessions: SessionLog[]
): ActivityRecommendation {
  
  // Analizar actividades recientes
  const recentActivityKinds = new Set<ActivityKind>();
  const activityCounts = new Map<ActivityKind, number>();
  
  if (currentSession) {
    currentSession.breaks.forEach(b => recentActivityKinds.add(b.activityKind));
  }
  
  recentSessions.slice(0, 5).forEach(session => {
    session.breaks.forEach(b => {
      activityCounts.set(b.activityKind, (activityCounts.get(b.activityKind) || 0) + 1);
    });
  });
  
  // Calcular tiempo desde inicio de sesión
  const sessionDuration = currentSession 
    ? (Date.now() - currentSession.startTs) / 1000 / 60 // en minutos
    : 0;
  
  // Número de breaks en sesión actual
  const breaksCount = currentSession?.breaks.length || 0;
  
  // Sistema de scoring para cada actividad
  const scores = availableActivities.map(activity => {
    let score = 50; // Base score
    let reason = "";
    let priority: "high" | "medium" | "low" = "medium";
    
    // Regla 1: Agua cada 30-40 minutos (alta prioridad)
    if (activity.kind === "water" && sessionDuration >= 30) {
      score += 40;
      reason = "Es importante mantenerte hidratado después de 30+ minutos de trabajo";
      priority = "high";
    }
    
    // Regla 2: Descanso visual cada 20 minutos (regla 20-20-20)
    if (activity.kind === "eyes_rest" && sessionDuration >= 20) {
      score += 35;
      reason = "Regla 20-20-20: previene fatiga visual después de 20 minutos";
      priority = "high";
    }
    
    // Regla 3: Actividad física cada 2-3 breaks
    if (["jumping", "squats", "walk"].includes(activity.kind) && breaksCount >= 2) {
      const hasPhysicalRecent = currentSession?.breaks.some(b => 
        ["jumping", "squats", "walk"].includes(b.activityKind)
      );
      if (!hasPhysicalRecent) {
        score += 30;
        reason = "Activa tu cuerpo para mejorar circulación y energía";
        priority = "high";
      }
    }
    
    // Regla 4: Respiración/meditación si hay estrés o muchos breaks seguidos
    if (["breathing", "meditation"].includes(activity.kind) && breaksCount >= 3) {
      score += 25;
      reason = "Reduce el estrés y mejora tu concentración con mindfulness";
      priority = "medium";
    }
    
    // Regla 5: Estiramientos para postura
    if (activity.kind === "stretch" && sessionDuration >= 40) {
      score += 28;
      reason = "Previene tensión muscular después de estar sentado";
      priority = "medium";
    }
    
    // Regla 6: Evitar repetir la misma actividad inmediatamente
    if (recentActivityKinds.has(activity.kind)) {
      score -= 20;
      reason = "Varía tus actividades para mejor recuperación";
    }
    
    // Regla 7: Penalizar actividades muy usadas recientemente
    const recentCount = activityCounts.get(activity.kind) || 0;
    if (recentCount > 3) {
      score -= 15;
    }
    
    // Regla 8: Priorizar actividades rápidas si es el primer break
    if (breaksCount === 0 && (activity.durationSeconds || 0) <= 60) {
      score += 10;
      reason = reason || "Actividad corta ideal para tu primer descanso";
    }
    
    // Regla 9: Caminar para breaks más largos
    if (activity.kind === "walk" && sessionDuration >= 50) {
      score += 25;
      reason = "Caminar ayuda a resetear tu mente después de concentración prolongada";
      priority = "high";
    }
    
    // Regla 10: Snack después de 60+ minutos
    if (activity.kind === "snack" && sessionDuration >= 60) {
      score += 20;
      reason = "Recarga energía con un snack saludable";
      priority = "medium";
    }
    
    return { activity, score, reason, priority };
  });
  
  // Ordenar por score y retornar el mejor
  scores.sort((a, b) => b.score - a.score);
  
  const best = scores[0];
  return {
    activity: best.activity,
    reason: best.reason || "Actividad recomendada para tu descanso",
    priority: best.priority,
  };
}

/**
 * Obtiene múltiples recomendaciones ordenadas por prioridad
 */
export function getTopRecommendations(
  availableActivities: Activity[],
  currentSession: SessionLog | null,
  recentSessions: SessionLog[],
  count: number = 3
): ActivityRecommendation[] {
  const recommendations: ActivityRecommendation[] = [];
  const usedActivities = new Set<string>();
  
  for (let i = 0; i < count && i < availableActivities.length; i++) {
    const available = availableActivities.filter(a => !usedActivities.has(a.id));
    if (available.length === 0) break;
    
    const rec = recommendActivity(available, currentSession, recentSessions);
    recommendations.push(rec);
    usedActivities.add(rec.activity.id);
  }
  
  return recommendations;
}

