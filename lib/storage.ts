import { User } from "./auth-context";

// Sistema de persistencia mejorado para reportes legales y análisis

export function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeLocal<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

// Tipos de actividades enriquecidos
export type ActivityKind = 
  | "jumping" 
  | "squats" 
  | "stretch" 
  | "water" 
  | "walk" 
  | "breathing"
  | "eyes_rest"
  | "meditation"
  | "snack"
  | "bathroom"
  | "custom";

export type Activity = {
  id: string;
  title: string;
  kind: ActivityKind;
  description?: string;
  durationSeconds?: number; // Duración recomendada
};

// Log de sesión con información detallada para reportes
export type SessionLog = {
  id: string;
  userId: string; // Email del usuario
  userRole: "student" | "corporate" | "admin";
  organizationId?: string;
  startTs: number;
  endTs?: number;
  focusMinutes: number;
  actualFocusMinutes?: number; // Tiempo real trabajado
  breaks: BreakLog[];
  productivity?: number; // 1-5 autoevaluación
  mood?: "great" | "good" | "neutral" | "tired" | "stressed";
  note?: string;
  dateKey: string; // yyyy-mm-dd
  deviceInfo?: string; // Información del dispositivo
  location?: string; // Ubicación (opcional)
};

export type BreakLog = {
  ts: number;
  activityId: string;
  activityKind: ActivityKind;
  durationSeconds?: number;
  completed: boolean; // Si la actividad fue completada
};

// Registro de eventos para análisis detallado
export type EventLog = {
  id: string;
  userId: string;
  eventType: "session_start" | "session_end" | "break_start" | "break_end" | "activity_completed" | "mood_update" | "productivity_update";
  timestamp: number;
  metadata?: Record<string, any>;
  sessionId?: string;
};

// Almacenar logs de eventos para análisis profundo
export function logEvent(event: Omit<EventLog, "id" | "timestamp">) {
  const eventLog: EventLog = {
    id: `evt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    timestamp: Date.now(),
    ...event,
  };
  
  const events = readLocal<EventLog[]>("breakapp_events_v1", []);
  writeLocal("breakapp_events_v1", [eventLog, ...events].slice(0, 10000)); // Mantener últimos 10k eventos
}

// Obtener todas las sesiones (para admin)
export function getAllSessions(): SessionLog[] {
  return readLocal<SessionLog[]>("breakapp_logs_v2", []);
}

// Obtener sesiones de un usuario específico
export function getUserSessions(userId: string): SessionLog[] {
  const allSessions = getAllSessions();
  return allSessions.filter(s => s.userId === userId);
}

// Obtener sesiones de una organización
export function getOrganizationSessions(organizationId: string): SessionLog[] {
  const allSessions = getAllSessions();
  return allSessions.filter(s => s.organizationId === organizationId);
}

// Obtener todos los eventos
export function getAllEvents(): EventLog[] {
  return readLocal<EventLog[]>("breakapp_events_v1", []);
}

// Obtener usuarios únicos registrados en las sesiones
export function getAllUsers(): Array<{ userId: string; role: string; organizationId?: string; lastActivity: number }> {
  const sessions = getAllSessions();
  const userMap = new Map<string, { userId: string; role: string; organizationId?: string; lastActivity: number }>();
  
  sessions.forEach(session => {
    const existing = userMap.get(session.userId);
    if (!existing || existing.lastActivity < session.startTs) {
      userMap.set(session.userId, {
        userId: session.userId,
        role: session.userRole,
        organizationId: session.organizationId,
        lastActivity: session.startTs,
      });
    }
  });
  
  return Array.from(userMap.values());
}


