"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { DifficultyDonut, Heatmap, Sparkline, WeeklyTrackChart } from "@/components/charts";
import { EmptyState } from "@/components/ui";
import { formatMinutes } from "@/lib/utils";

type DashboardData = {
  user: { displayName: string; dailyGoalMinutes: number };
  status: { dueToday: number; overdue: number; streak: number; countdownDays: number | null; targetTitle: string | null };
  kpis: {
    studyMinutesThisWeek: number;
    studyMinutesLastWeek: number;
    solvedTotal: number;
    solvedThisWeek: number;
    solvedLastWeek: number;
    revisionHealth: number;
    streak: number;
    sparkStudy: number[];
    sparkSolved: number[];
    sparkRevisions: number[];
    sparkStreak: number[];
  };
  heatmap: Array<{ date: string; minutes: number; weekday: number; intensity: number }>;
  weeklyByTrack: Array<Record<string, string | number>>;
  tracks: Array<{ id: string; name: string; color: string }>;
  patternMastery: Array<{ pattern: string; solved: number; total: number; avgConfidence: number }>;
  difficulty: Array<{ name: string; value: number; color: string }>;
  briefing: { signals: string[]; tip: string };
};

export function DashboardView() {
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    fetch("/api/analytics")
      .then((res) => res.json())
      .then(setData)
      .catch(() => setData(null));
  }, []);

  if (!data) return <p className="text-muted">Loading dashboard…</p>;

  const empty = data.kpis.solvedTotal === 0 && data.kpis.studyMinutesThisWeek === 0 && data.heatmap.every((d) => d.minutes === 0);

  return (
    <div className="space-y-5" data-testid="dashboard">
      <div className="card flex flex-wrap items-center gap-3 px-4 py-3 text-sm">
        <span>{data.status.dueToday + data.status.overdue} revisions due today</span>
        <span className="text-muted">·</span>
        <span>{data.status.streak}-day streak</span>
        {data.status.countdownDays != null ? (
          <>
            <span className="text-muted">·</span>
            <span>
              {data.status.countdownDays} days to {data.status.targetTitle ?? "target"}
            </span>
          </>
        ) : null}
      </div>

      {empty ? (
        <EmptyState
          title="Your dashboard is ready"
          body="Log a DSA problem, start a focus session, or add a subject track to see analytics fill in."
          action={
            <div className="flex gap-2">
              <Link className="btn btn-primary" href="/dsa">
                Log a problem
              </Link>
              <Link className="btn btn-ghost" href="/timer">
                Start timer
              </Link>
            </div>
          }
        />
      ) : null}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Kpi title="Study Time" value={formatMinutes(data.kpis.studyMinutesThisWeek)} delta={data.kpis.studyMinutesThisWeek - data.kpis.studyMinutesLastWeek} spark={data.kpis.sparkStudy} />
        <Kpi title="DSA Solved" value={`${data.kpis.solvedTotal}`} subtitle={`${data.kpis.solvedThisWeek} this week`} delta={data.kpis.solvedThisWeek - data.kpis.solvedLastWeek} spark={data.kpis.sparkSolved} />
        <Kpi title="Revision Health" value={`${data.kpis.revisionHealth}%`} delta={0} spark={data.kpis.sparkRevisions} />
        <Kpi title="Current Streak" value={`${data.kpis.streak}d`} delta={0} spark={data.kpis.sparkStreak} />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <section className="card p-4">
          <h2 className="mb-3 font-semibold">Study Consistency</h2>
          <Heatmap days={data.heatmap} />
        </section>
        <section className="card p-4">
          <h2 className="mb-3 font-semibold">Daily Study Plan</h2>
          <ul className="space-y-2 text-sm">
            {data.briefing.signals.map((signal) => (
              <li key={signal} className="rounded-xl bg-bg px-3 py-2">
                {signal}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-muted">{data.briefing.tip}</p>
        </section>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <section className="card p-4">
          <h2 className="mb-3 font-semibold">Weekly Study Hours by Track</h2>
          <WeeklyTrackChart data={data.weeklyByTrack} tracks={data.tracks} />
        </section>
        <section className="card p-4">
          <h2 className="mb-3 font-semibold">Difficulty Mix</h2>
          <DifficultyDonut data={data.difficulty} />
        </section>
      </div>

      <section className="card p-4">
        <h2 className="mb-3 font-semibold">DSA Mastery by Pattern</h2>
        {data.patternMastery.length === 0 ? (
          <p className="text-sm text-muted">Log DSA problems to see pattern mastery.</p>
        ) : (
          <div className="space-y-3">
            {data.patternMastery.map((row) => {
              const pct = row.total ? Math.round((row.solved / row.total) * 100) : 0;
              const color = row.avgConfidence >= 4 ? "#0f766e" : row.avgConfidence >= 3 ? "#d97706" : "#be123c";
              return (
                <div key={row.pattern}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span>{row.pattern}</span>
                    <span className="text-muted">
                      {row.solved} solved · conf {row.avgConfidence || 0}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-bg">
                    <div className="h-2 rounded-full" style={{ width: `${pct}%`, background: color }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

function Kpi({
  title,
  value,
  subtitle,
  delta,
  spark,
}: {
  title: string;
  value: string;
  subtitle?: string;
  delta: number;
  spark: number[];
}) {
  return (
    <div className="card p-4">
      <p className="text-sm text-muted">{title}</p>
      <p className="mt-1 text-2xl font-semibold">{value}</p>
      {subtitle ? <p className="text-xs text-muted">{subtitle}</p> : null}
      <p className="text-xs text-muted">{delta >= 0 ? `+${delta}` : delta} vs last week</p>
      <Sparkline data={spark} />
    </div>
  );
}
