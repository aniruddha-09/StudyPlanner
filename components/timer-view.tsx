"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { Field } from "@/components/ui";

type Lookup = {
  problems: Array<{ id: string; title: string }>;
  topics: Array<{ id: string; title: string }>;
  tracks: Array<{ id: string; name: string }>;
};

const PRESETS = [
  { label: "Pomodoro 25/5", minutes: 25, mode: "POMODORO" },
  { label: "Deep 50/10", minutes: 50, mode: "POMODORO" },
  { label: "Mock Medium 30m", minutes: 30, mode: "MOCK" },
  { label: "Mock Hard 45m", minutes: 45, mode: "MOCK" },
];

export function TimerView() {
  const [lookup, setLookup] = useState<Lookup>({ problems: [], topics: [], tracks: [] });
  const [minutes, setMinutes] = useState(25);
  const [remaining, setRemaining] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [mode, setMode] = useState("POMODORO");
  const [problemId, setProblemId] = useState("");
  const [topicId, setTopicId] = useState("");
  const [manualMinutes, setManualMinutes] = useState(40);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/lookup")
      .then((res) => res.json())
      .then(setLookup);
  }, []);

  useEffect(() => {
    localStorage.setItem("sp-timer", JSON.stringify({ remaining, running, updatedAt: Date.now() }));
  }, [remaining, running]);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setRemaining((value) => {
        if (value <= 1) {
          setRunning(false);
          void saveSession(minutes);
          return 0;
        }
        return value - 1;
      });
    }, 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, minutes]);

  const clock = useMemo(() => {
    const m = String(Math.floor(remaining / 60)).padStart(2, "0");
    const s = String(remaining % 60).padStart(2, "0");
    return `${m}:${s}`;
  }, [remaining]);

  async function saveSession(durationMinutes: number) {
    if (durationMinutes < 1) return;
    await fetch("/api/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        durationMinutes,
        mode,
        dsaProblemId: problemId || null,
        topicId: topicId || null,
      }),
    });
    setMessage("Session saved.");
  }

  async function stop() {
    setRunning(false);
    const elapsed = Math.max(1, Math.round((minutes * 60 - remaining) / 60));
    await saveSession(elapsed);
  }

  async function manual(e: FormEvent) {
    e.preventDefault();
    await fetch("/api/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        durationMinutes: manualMinutes,
        mode: "MANUAL",
        dsaProblemId: problemId || null,
        topicId: topicId || null,
      }),
    });
    setMessage("Manual session logged.");
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]" data-testid="timer-page">
      <section className="card p-6 text-center">
        <p className="text-sm text-muted">Focus timer</p>
        <p className="mt-4 font-mono text-6xl">{clock}</p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {PRESETS.map((preset) => (
            <button
              key={preset.label}
              className="btn btn-ghost"
              type="button"
              onClick={() => {
                setMinutes(preset.minutes);
                setRemaining(preset.minutes * 60);
                setMode(preset.mode);
                setRunning(false);
              }}
            >
              {preset.label}
            </button>
          ))}
        </div>
        <div className="mt-4 flex justify-center gap-2">
          <Field label="Custom minutes">
            <input
              className="input w-28"
              type="number"
              value={minutes}
              onChange={(e) => {
                const value = Number(e.target.value);
                setMinutes(value);
                setRemaining(value * 60);
              }}
            />
          </Field>
        </div>
        <div className="mt-5 flex justify-center gap-2">
          <button className="btn btn-primary" type="button" onClick={() => setRunning(true)}>
            Start
          </button>
          <button className="btn btn-ghost" type="button" onClick={() => setRunning(false)}>
            Pause
          </button>
          <button className="btn btn-ghost" type="button" onClick={stop}>
            Stop & save
          </button>
        </div>
        {message ? <p className="mt-3 text-sm text-accent">{message}</p> : null}
      </section>
      <section className="card space-y-3 p-5">
        <h2 className="font-semibold">Link this session</h2>
        <Field label="DSA problem">
          <select className="input" value={problemId} onChange={(e) => setProblemId(e.target.value)}>
            <option value="">None</option>
            {lookup.problems.map((problem) => (
              <option key={problem.id} value={problem.id}>
                {problem.title}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Subject topic">
          <select className="input" value={topicId} onChange={(e) => setTopicId(e.target.value)}>
            <option value="">None</option>
            {lookup.topics.map((topic) => (
              <option key={topic.id} value={topic.id}>
                {topic.title}
              </option>
            ))}
          </select>
        </Field>
        <form className="space-y-3 border-t border-line pt-4" onSubmit={manual}>
          <h3 className="font-semibold">Manual session log</h3>
          <Field label="Minutes studied offline">
            <input className="input" type="number" value={manualMinutes} onChange={(e) => setManualMinutes(Number(e.target.value))} />
          </Field>
          <button className="btn btn-primary" type="submit">
            Log session
          </button>
        </form>
      </section>
    </div>
  );
}
