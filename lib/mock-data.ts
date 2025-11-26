import { SessionLog, EventLog } from "./storage";

// Datos mockeados para demostración
export function generateMockData() {
  const now = Date.now();
  const oneDay = 24 * 60 * 60 * 1000;
  
  // Usuarios de ejemplo
  const mockUsers = [
    { email: "maria.garcia@estudiante.com", name: "María García", role: "student" as const },
    { email: "juan.lopez@empresa.com", name: "Juan López", role: "corporate" as const, org: "TechCorp" },
    { email: "ana.martinez@empresa.com", name: "Ana Martínez", role: "corporate" as const, org: "TechCorp" },
    { email: "carlos.rodriguez@estudiante.com", name: "Carlos Rodríguez", role: "student" as const },
    { email: "laura.fernandez@empresa.com", name: "Laura Fernández", role: "corporate" as const, org: "TechCorp" },
    { email: "pedro.sanchez@estudiante.com", name: "Pedro Sánchez", role: "student" as const },
    { email: "sofia.torres@empresa.com", name: "Sofía Torres", role: "corporate" as const, org: "TechCorp" },
    { email: "diego.ramirez@estudiante.com", name: "Diego Ramírez", role: "student" as const },
  ];

  const activities = ["a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8"];
  const activityKinds = ["jumping", "squats", "stretch", "water", "walk", "breathing", "eyes_rest", "meditation"] as const;
  const moods = ["great", "good", "neutral", "tired", "stressed"] as const;

  const sessions: SessionLog[] = [];
  const events: EventLog[] = [];

  // Generar sesiones para los últimos 30 días
  for (let day = 0; day < 30; day++) {
    const date = new Date(now - day * oneDay);
    const dateKey = date.toISOString().slice(0, 10);
    
    // Cada usuario hace 1-4 sesiones por día (algunos días saltan)
    mockUsers.forEach((user, userIdx) => {
      // 70% de probabilidad de actividad en un día
      if (Math.random() > 0.3) {
        const sessionsPerDay = Math.floor(Math.random() * 3) + 1;
        
        for (let s = 0; s < sessionsPerDay; s++) {
          const sessionStart = date.getTime() + (8 + s * 3) * 60 * 60 * 1000; // Empieza a las 8am, cada 3 horas
          const focusMinutes = [25, 30, 45, 50][Math.floor(Math.random() * 4)];
          const numBreaks = Math.floor(Math.random() * 4) + 1;
          
          const breaks = Array.from({ length: numBreaks }, (_, i) => ({
            ts: sessionStart + (i + 1) * 15 * 60 * 1000,
            activityId: activities[Math.floor(Math.random() * activities.length)],
            activityKind: activityKinds[Math.floor(Math.random() * activityKinds.length)],
            durationSeconds: [60, 90, 120, 180][Math.floor(Math.random() * 4)],
            completed: true,
          }));

          const sessionId = `session_${sessionStart}_${userIdx}`;
          
          const session: SessionLog = {
            id: sessionId,
            userId: user.email,
            userRole: user.role,
            organizationId: user.org,
            startTs: sessionStart,
            endTs: sessionStart + focusMinutes * 60 * 1000,
            focusMinutes,
            actualFocusMinutes: focusMinutes - Math.floor(Math.random() * 5),
            breaks,
            productivity: Math.floor(Math.random() * 3) + 3, // 3-5
            mood: moods[Math.floor(Math.random() * moods.length)],
            dateKey,
            note: Math.random() > 0.7 ? "Sesión productiva. " + ["Completé todas las tareas.", "Buena concentración.", "Me sentí cansado pero cumplí."][Math.floor(Math.random() * 3)] : undefined,
          };

          sessions.push(session);

          // Eventos relacionados
          events.push({
            id: `evt_${sessionStart}_start`,
            userId: user.email,
            eventType: "session_start",
            timestamp: sessionStart,
            sessionId,
            metadata: { focusMinutes },
          });

          events.push({
            id: `evt_${sessionStart}_end`,
            userId: user.email,
            eventType: "session_end",
            timestamp: session.endTs!,
            sessionId,
            metadata: { productivity: session.productivity, mood: session.mood },
          });

          breaks.forEach((brk, idx) => {
            events.push({
              id: `evt_${sessionStart}_act_${idx}`,
              userId: user.email,
              eventType: "activity_completed",
              timestamp: brk.ts,
              sessionId,
              metadata: { activityKind: brk.activityKind },
            });
          });
        }
      }
    });
  }

  return { sessions, events };
}

export function seedMockData() {
  if (typeof window === "undefined") return;
  
  // Solo mockear si no hay datos
  const existingLogs = localStorage.getItem("breakapp_logs_v2");
  if (existingLogs) {
    const logs = JSON.parse(existingLogs);
    if (logs.length > 5) return; // Ya hay datos
  }

  const { sessions, events } = generateMockData();
  
  localStorage.setItem("breakapp_logs_v2", JSON.stringify(sessions));
  localStorage.setItem("breakapp_events_v1", JSON.stringify(events));
  
  console.log(`✅ Datos mockeados cargados: ${sessions.length} sesiones, ${events.length} eventos`);
}

