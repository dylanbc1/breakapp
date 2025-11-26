import Link from "next/link";
import Header from "./components/Header";

export default function Home() {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-6xl mx-auto px-6 py-20">
        {/* Hero Section */}
        <div className="text-center max-w-5xl mx-auto animate-slide-up">
          <div className="inline-flex items-center gap-2 mb-6 px-6 py-3 rounded-full bg-gradient-to-r from-indigo-50 via-violet-50 to-purple-50 border-2 border-indigo-200/50 shadow-lg">
            <span className="text-2xl">🚀</span>
            <span className="text-sm font-bold text-accent uppercase tracking-wide">Plataforma de Productividad y Bienestar</span>
          </div>
          <div className="flex items-center justify-center gap-4 mb-6">
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-indigo-500 via-violet-500 to-purple-600 flex items-center justify-center shadow-2xl shadow-indigo-500/40 animate-glow-pulse">
              <span className="text-white font-bold text-3xl">B</span>
            </div>
            <h1 className="text-7xl md:text-8xl font-bold text-transparent bg-clip-text gradient-animated" 
                style={{ backgroundImage: "linear-gradient(135deg, var(--accent), var(--accent-2), var(--accent-3))" }}>
              BreakApp
            </h1>
          </div>
          <p className="text-3xl md:text-4xl mb-6 text-gray-800 font-bold leading-tight">
            Gestión Inteligente de Descansos
          </p>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed mb-12 font-medium">
            Optimiza la productividad, mejora el bienestar y genera reportes detallados sobre 
            el comportamiento, eficiencia y salud de tu equipo. Control total con evidencia 
            respaldada para cumplimiento legal y toma de decisiones estratégicas.
          </p>
          <div className="flex gap-5 justify-center flex-wrap">
            <Link href="/login" className="btn-primary text-lg px-10 py-5">
              <span className="flex items-center gap-2">
                <span>Comenzar Ahora</span>
                <span className="text-xl">→</span>
              </span>
            </Link>
            <Link href="/dashboard" className="btn-secondary text-lg px-10 py-5">
              <span className="flex items-center gap-2">
                <span>Ver Demo</span>
                <span className="text-lg">👁️</span>
              </span>
            </Link>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-6 mt-32">
          <div className="glass p-8 card-hover animate-scale-in">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-100 to-violet-100 flex items-center justify-center mb-5 text-3xl">
              📊
            </div>
            <h3 className="text-2xl font-bold mb-4 text-gray-800">Reportes Detallados</h3>
            <p className="text-gray-600 leading-relaxed text-base">
              Registros persistentes de todas las actividades con información crítica 
              para análisis de comportamiento, eficiencia y salud. Ideal para cumplimiento legal.
            </p>
          </div>
          
          <div className="glass p-8 card-hover animate-scale-in" style={{ animationDelay: "0.1s" }}>
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-100 to-blue-100 flex items-center justify-center mb-5 text-3xl">
              👥
            </div>
            <h3 className="text-2xl font-bold mb-4 text-gray-800">Panel de Administrador</h3>
            <p className="text-gray-600 leading-relaxed text-base">
              Visualiza y monitorea la actividad de todos tus estudiantes o trabajadores 
              en tiempo real. Identifica patrones y toma decisiones informadas.
            </p>
          </div>
          
          <div className="glass p-8 card-hover animate-scale-in" style={{ animationDelay: "0.2s" }}>
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-100 to-teal-100 flex items-center justify-center mb-5 text-3xl">
              ⏱️
            </div>
            <h3 className="text-2xl font-bold mb-4 text-gray-800">Tracking Inteligente</h3>
            <p className="text-gray-600 leading-relaxed text-base">
              Controla tiempo de trabajo y descanso con precisión. Recibe alertas automáticas 
              y recomendaciones personalizadas basadas en análisis de datos.
            </p>
          </div>
          
          <div className="glass p-8 card-hover animate-scale-in" style={{ animationDelay: "0.3s" }}>
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-pink-100 to-rose-100 flex items-center justify-center mb-5 text-3xl">
              🎯
            </div>
            <h3 className="text-2xl font-bold mb-4 text-gray-800">Actividades Dinámicas</h3>
            <p className="text-gray-600 leading-relaxed text-base">
              Ejercicios físicos, estiramientos, pausas visuales, meditación y más. 
              Actividades diseñadas para maximizar recuperación y energía.
            </p>
          </div>
          
          <div className="glass p-8 card-hover animate-scale-in" style={{ animationDelay: "0.4s" }}>
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-100 to-violet-100 flex items-center justify-center mb-5 text-3xl">
              🤖
            </div>
            <h3 className="text-2xl font-bold mb-4 text-gray-800">Chat con IA</h3>
            <p className="text-gray-600 leading-relaxed text-base">
              Consulta insights personalizados, recibe recomendaciones y optimiza 
              tu rutina con análisis inteligente de tus datos de actividad.
            </p>
          </div>
          
          <div className="glass p-8 card-hover animate-scale-in" style={{ animationDelay: "0.5s" }}>
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-100 to-orange-100 flex items-center justify-center mb-5 text-3xl">
              📈
            </div>
            <h3 className="text-2xl font-bold mb-4 text-gray-800">Análisis Profundo</h3>
            <p className="text-gray-600 leading-relaxed text-base">
              Métricas de productividad, estado de ánimo, patrones de trabajo y 
              recomendaciones accionables para mejorar el rendimiento del equipo.
            </p>
          </div>
        </div>

        {/* Target Audience */}
        <div className="mt-32 grid md:grid-cols-2 gap-8">
          <div className="glass p-10 card-hover animate-slide-up">
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-indigo-100 to-violet-100 flex items-center justify-center mb-6 text-5xl">
              🎓
            </div>
            <h3 className="text-3xl font-bold mb-6 text-gray-800">Para Estudiantes</h3>
            <ul className="space-y-4 text-gray-700">
              <li className="flex items-start gap-3">
                <span className="text-accent font-bold text-xl mt-0.5">✓</span>
                <span className="text-base font-medium">Optimiza tus sesiones de estudio con técnicas probadas</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-accent font-bold text-xl mt-0.5">✓</span>
                <span className="text-base font-medium">Mantén registro de tu progreso para mejorar hábitos</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-accent font-bold text-xl mt-0.5">✓</span>
                <span className="text-base font-medium">Accede a recomendaciones personalizadas con IA</span>
              </li>
            </ul>
          </div>
          
          <div className="glass p-10 card-hover animate-slide-up" style={{ animationDelay: "0.2s" }}>
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-cyan-100 to-blue-100 flex items-center justify-center mb-6 text-5xl">
              💼
            </div>
            <h3 className="text-3xl font-bold mb-6 text-gray-800">Para Equipos Corporativos</h3>
            <ul className="space-y-4 text-gray-700">
              <li className="flex items-start gap-3">
                <span className="text-accent font-bold text-xl mt-0.5">✓</span>
                <span className="text-base font-medium">Monitorea productividad y bienestar del equipo</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-accent font-bold text-xl mt-0.5">✓</span>
                <span className="text-base font-medium">Genera reportes para cumplimiento legal y auditorías</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-accent font-bold text-xl mt-0.5">✓</span>
                <span className="text-base font-medium">Toma decisiones estratégicas basadas en datos reales</span>
              </li>
            </ul>
          </div>
        </div>

        {/* CTA Final */}
        <div className="mt-32 text-center glass p-14 card-hover animate-scale-in">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-br from-indigo-600 to-violet-600 bg-clip-text text-transparent">
            ¿Listo para transformar tu productividad?
          </h2>
          <p className="text-lg text-gray-600 mb-10 max-w-2xl mx-auto font-medium leading-relaxed">
            Únete a BreakApp y experimenta una nueva forma de trabajar y estudiar, 
            con el respaldo de datos y reportes detallados para tu tranquilidad.
          </p>
          <Link href="/login" className="btn-primary text-lg px-12 py-5 inline-flex items-center gap-2">
            <span>Comenzar Gratis</span>
            <span className="text-xl">→</span>
          </Link>
        </div>
      </main>
    </div>
  );
}
