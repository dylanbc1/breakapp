"use client";

import React, { useMemo, useState } from "react";
import Header from "../components/Header";
import { readLocal, writeLocal } from "../../lib/storage";

type SessionLog = {
  id: string;
  startTs: number;
  endTs?: number;
  focusMinutes: number;
  breaks: { ts: number; activityId: string }[];
  note?: string;
  dateKey: string; // yyyy-mm-dd
};

const STORAGE_LOGS = "breakup_logs_v1";

export default function ReportsPage() {
  const [logs, setLogs] = useState<SessionLog[]>(() =>
    readLocal<SessionLog[]>(STORAGE_LOGS, [])
  );
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  const grouped = useMemo(() => {
    const map = new Map<string, SessionLog[]>();
    for (const l of logs) {
      const arr = map.get(l.dateKey) || [];
      arr.push(l);
      map.set(l.dateKey, arr);
    }
    return Array.from(map.entries())
      .sort((a, b) => (a[0] < b[0] ? 1 : -1))
      .map(([date, items]) => ({ date, items }));
  }, [logs]);

  const saveNote = (id: string) => {
    const next = logs.map((l) => (l.id === id ? { ...l, note: noteDrafts[id] } : l));
    setLogs(next);
    writeLocal(STORAGE_LOGS, next);
  };

  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-5xl mx-auto px-4 py-6 grid gap-6">
        <h1 className="text-2xl font-semibold">Reportes diarios</h1>
        {grouped.length === 0 && <p className="opacity-70">Sin sesiones aún.</p>}
        {grouped.map(({ date, items }) => (
          <section key={date} className="glass p-4">
            <h2 className="font-semibold">{date}</h2>
            <div className="mt-2 grid gap-3">
              {items.map((l) => (
                <div key={l.id} className="border border-white/10 rounded-md p-3 bg-white/5">
                  <div className="text-sm opacity-80">
                    Enfoque: {l.focusMinutes} min · Descansos: {l.breaks.length}
                  </div>
                  <div className="mt-2 text-xs opacity-70">
                    Inicio: {new Date(l.startTs).toLocaleTimeString()} {l.endTs ? `· Fin: ${new Date(l.endTs).toLocaleTimeString()}` : ""}
                  </div>
                  <div className="mt-3">
                    <textarea
                      placeholder="Notas de la sesión"
                      className="w-full min-h-20 bg-black/10 border border-white/10 rounded-md p-2 text-sm"
                      value={noteDrafts[l.id] ?? l.note ?? ""}
                      onChange={(e) =>
                        setNoteDrafts((d) => ({ ...d, [l.id]: e.target.value }))
                      }
                    />
                    <div className="mt-2 flex justify-end">
                      <button
                        className="px-3 py-1 rounded-md bg-foreground text-background text-sm"
                        onClick={() => saveNote(l.id)}
                      >
                        Guardar nota
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </main>
    </div>
  );
}


