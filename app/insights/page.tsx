"use client";

import React, { useMemo } from "react";
import Header from "../components/Header";
import { readLocal } from "../../lib/storage";
import { computeWeeklyInsights, type Insight } from "../../lib/insights";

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

export default function InsightsPage() {
  const logs = useMemo(
    () => readLocal<SessionLog[]>(STORAGE_LOGS, []),
    []
  );
  const insights: Insight[] = useMemo(() => computeWeeklyInsights(logs), [logs]);

  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-5xl mx-auto px-4 py-6 grid gap-6">
        <h1 className="text-2xl font-semibold">Insights semanales</h1>
        <section className="grid gap-3">
          {insights.map((i, idx) => (
            <div key={idx} className="glass p-4">
              <div className="font-semibold">{i.title}</div>
              <div className="opacity-80 text-sm mt-1">{i.detail}</div>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}


