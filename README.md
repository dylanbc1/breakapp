# BreakApp 🚀

**Plataforma de Gestión Inteligente de Descansos y Productividad para Estudiantes y Equipos Corporativos**

BreakApp es una solución completa para optimizar la productividad, mejorar el bienestar y generar reportes detallados sobre el comportamiento, eficiencia y salud de usuarios individuales o equipos completos. Diseñada con énfasis en el cumplimiento legal y análisis de datos profundos.

## ✨ Características Principales

### Para Usuarios (Estudiantes y Corporativos)
- ⏱️ **Cronómetro Inteligente**: Sistema Pomodoro personalizable con recomendaciones automáticas
- 🎯 **Actividades de Descanso Dinámicas**: 10+ actividades categorizadas (físicas, bienestar, descanso)
- 📊 **Tracking Detallado**: Registro de productividad, estado de ánimo y patrones de trabajo
- 🤖 **Chat con IA**: Análisis y recomendaciones personalizadas basadas en tu historial
- 📈 **Reportes Personales**: Visualización de progreso, exportación CSV para análisis
- 🎨 **Diseño Moderno**: Interface blanca, limpia e innovadora con animaciones suaves

### Para Administradores
- 👥 **Panel de Administrador**: Monitoreo completo de actividad de todos los usuarios
- 📊 **Métricas en Tiempo Real**: Usuarios activos, sesiones, minutos de enfoque, descansos
- 🔍 **Análisis de Comportamiento**: Identificación de patrones, productividad promedio, estado emocional
- 📝 **Registro de Eventos**: Sistema de logs detallado para auditorías y cumplimiento legal
- 🏢 **Gestión de Organizaciones**: Filtrado por organización y departamento
- 📥 **Exportación de Datos**: Generación de reportes CSV para análisis externo

## 🎯 Casos de Uso

### Estudiantes
- Optimización de sesiones de estudio con técnicas probadas
- Registro de progreso para mejorar hábitos de aprendizaje
- Acceso a recomendaciones personalizadas con IA

### Equipos Corporativos
- Monitoreo de productividad y bienestar del equipo
- Generación de reportes para cumplimiento legal y auditorías
- Toma de decisiones estratégicas basadas en datos reales
- Identificación de patrones de agotamiento o estrés

## 🛠️ Tecnologías

- **Frontend**: Next.js 15.4.7, React 19, TypeScript
- **Estilos**: Tailwind CSS 4
- **Persistencia**: LocalStorage (prototipo - listo para backend)
- **Arquitectura**: App Router, Client Components, Server Components

## 🚀 Inicio Rápido

### Instalación

```bash
# Clonar el repositorio
git clone [tu-repo]

# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) para ver la aplicación.

### Scripts Disponibles

```bash
npm run dev      # Desarrollo con Turbopack
npm run build    # Build de producción
npm run start    # Servidor de producción
npm run lint     # Linting
```

## 📱 Páginas y Funcionalidades

### `/` - Landing Page
Página principal con información del producto, features y CTAs para estudiantes y corporativos.

### `/login` - Inicio de Sesión
Sistema de autenticación con selección de rol (estudiante, corporativo, admin) y datos de organización.

### `/dashboard` - Panel Principal
- Cronómetro inteligente con progreso visual
- Configuración de sesiones de trabajo/descanso
- Selección de actividades de descanso por categoría
- Evaluación de productividad y estado de ánimo
- Estadísticas del día en tiempo real

### `/reports` - Reportes
- Historial de sesiones agrupado por día
- Métricas agregadas (sesiones, minutos, descansos, productividad)
- Sistema de notas por sesión
- Exportación a CSV para análisis
- Información de cumplimiento legal

### `/insights` - Análisis (Existente)
Visualización de tendencias y patrones de comportamiento a largo plazo.

### `/chat` - Chat con IA
Análisis conversacional de datos con recomendaciones personalizadas basadas en historial.

### `/admin` - Panel de Administrador (Requiere rol admin)
- Vista general con métricas clave
- Lista de usuarios con estadísticas individuales
- Registro completo de sesiones
- Log de eventos para auditoría
- Filtros por período de tiempo

## 🎨 Sistema de Diseño

### Colores
- **Background**: Blanco (#ffffff) con gradientes sutiles
- **Accent Primary**: Indigo (#6366f1)
- **Accent Secondary**: Violet (#8b5cf6)
- **Accent Tertiary**: Cyan (#06b6d4)
- **Accent Quaternary**: Pink (#ec4899)

### Componentes Clave
- **Glass Cards**: Efecto glassmorphism con bordes sutiles
- **Gradient Animated**: Animación de gradientes para elementos destacados
- **Card Hover**: Efectos de hover con elevación
- **Botones**: Primarios con gradientes, secundarios con bordes

## 📊 Sistema de Datos

### Tipos de Usuario
```typescript
type UserRole = "student" | "corporate" | "admin"

interface User {
  id: string
  name: string
  email: string
  role: UserRole
  organizationId?: string
  department?: string
  joinedAt: number
}
```

### Sesiones de Trabajo
```typescript
interface SessionLog {
  id: string
  userId: string
  userRole: UserRole
  organizationId?: string
  startTs: number
  endTs?: number
  focusMinutes: number
  breaks: BreakLog[]
  productivity?: number  // 1-5
  mood?: "great" | "good" | "neutral" | "tired" | "stressed"
  note?: string
  dateKey: string  // yyyy-mm-dd
}
```

### Actividades de Descanso
10 actividades predefinidas en 3 categorías:
- **Físicas**: Saltar, sentadillas, estiramientos, caminar
- **Bienestar**: Agua, respiración, meditación, snack
- **Descanso**: Descanso visual (20-20-20), baño

### Sistema de Eventos
Registro detallado para análisis:
- `session_start`, `session_end`
- `break_start`, `break_end`
- `activity_completed`
- `mood_update`, `productivity_update`

## 🔒 Persistencia y Cumplimiento Legal

### Características de Cumplimiento
✓ Timestamps precisos en todos los registros  
✓ Identificadores únicos para trazabilidad  
✓ Metadatos completos (usuario, organización, actividad)  
✓ Registro de eventos para auditoría  
✓ Exportación en formatos estándar (CSV)  
✓ Información de productividad y bienestar  

### Datos Almacenados
- **breakapp_user_v2**: Información del usuario actual
- **breakapp_logs_v2**: Sesiones de trabajo completas
- **breakapp_events_v1**: Log de eventos (hasta 10k registros)

## 🔐 Seguridad y Privacidad

**Nota**: Este es un prototipo que utiliza LocalStorage. Para producción se recomienda:
- Backend con base de datos segura
- Autenticación real (JWT, OAuth)
- Encriptación de datos sensibles
- GDPR/CCPA compliance
- Políticas de retención de datos

## 🎯 Roadmap

### Fase 1 - Prototipo ✅
- [x] Sistema de autenticación con roles
- [x] Dashboard con cronómetro inteligente
- [x] Actividades de descanso expandidas
- [x] Panel de administrador
- [x] Sistema de reportes
- [x] Diseño moderno y blanco

### Fase 2 - Backend (Próximamente)
- [ ] API REST con Node.js/Express
- [ ] Base de datos PostgreSQL/MongoDB
- [ ] Autenticación JWT
- [ ] WebSockets para datos en tiempo real

### Fase 3 - Features Avanzadas
- [ ] Notificaciones push
- [ ] Integración con calendarios
- [ ] Aplicación móvil (React Native)
- [ ] IA real para análisis predictivo
- [ ] Gamificación y logros

## 👥 Roles y Permisos

### Estudiante
- Acceso completo a dashboard personal
- Reportes e insights propios
- Chat con IA

### Corporativo
- Todo lo de estudiante
- Vinculado a organización
- Datos visibles para admin de su org

### Admin
- Todo lo anterior
- Panel de administrador
- Vista de todos los usuarios de su organización
- Exportación de reportes agregados
- Acceso a logs de eventos

## 📄 Licencia

Prototipo de demostración. Para uso en producción, contactar al equipo de desarrollo.

## 🤝 Contribución

Este es un prototipo. Para contribuciones o uso en producción, contactar a los maintainers.

## 📞 Soporte

Para preguntas, issues o sugerencias, abrir un issue en el repositorio.

---

**BreakApp** - Transformando la productividad con descansos inteligentes 🚀
