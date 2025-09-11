import Link from "next/link";
import Header from "./components/Header";

export default function Home() {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-5xl mx-auto px-4 py-16">
        <h1 className="text-4xl font-semibold text-transparent bg-clip-text" style={{ backgroundImage: "linear-gradient(135deg, var(--accent), var(--accent-2))" }}>Breakup</h1>
        <p className="mt-3 opacity-90 max-w-2xl">
          Gestiona tu tiempo con descansos activos, reporta tus actividades del día y
          recibe sugerencias semanales para mejorar productividad y autocuidado.
        </p>
        <div className="mt-8 flex gap-3">
          <Link href="/login" className="btn-primary">
            Empezar
          </Link>
          <Link href="/dashboard" className="btn-secondary">
            Ir al Dashboard
          </Link>
        </div>
      </main>
    </div>
  );
}
