"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { Badge, EmptyState, Field, Modal } from "@/components/ui";
import { DSA_PATTERNS } from "@/lib/constants";
import { platformLabel, titleCaseEnum } from "@/lib/utils";

type Problem = {
  id: string;
  title: string;
  platform: string;
  url: string | null;
  difficulty: string;
  pattern: string;
  status: string;
  confidence: number;
  timeTakenMinutes: number | null;
  timeComplexity: string | null;
  spaceComplexity: string | null;
  notes: string | null;
};

const emptyForm = {
  title: "",
  platform: "LEETCODE",
  url: "",
  difficulty: "MEDIUM",
  pattern: "Arrays & Hashing",
  status: "TODO",
  confidence: 3,
  timeTakenMinutes: 25,
  timeComplexity: "",
  spaceComplexity: "",
  notes: "",
};

export function DsaView() {
  const [problems, setProblems] = useState<Problem[]>([]);
  const [patterns, setPatterns] = useState<string[]>([...DSA_PATTERNS]);
  const [mastery, setMastery] = useState<Array<{ pattern: string; solved: number; total: number; avgConfidence: number }>>([]);
  const [q, setQ] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [pattern, setPattern] = useState("");
  const [status, setStatus] = useState("");
  const [platform, setPlatform] = useState("");
  const [confidence, setConfidence] = useState("");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);

  async function load() {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (difficulty) params.set("difficulty", difficulty);
    if (pattern) params.set("pattern", pattern);
    if (status) params.set("status", status);
    if (platform) params.set("platform", platform);
    if (confidence) params.set("confidence", confidence);
    const res = await fetch(`/api/problems?${params.toString()}`);
    const data = await res.json();
    setProblems(data.problems ?? []);
    setPatterns(data.patterns ?? [...DSA_PATTERNS]);
    setMastery(data.mastery ?? []);
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, difficulty, pattern, status, platform, confidence]);

  async function save(e: FormEvent) {
    e.preventDefault();
    await fetch("/api/problems", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setOpen(false);
    setForm(emptyForm);
    await load();
  }

  const weak = useMemo(() => mastery.filter((row) => row.total > 0).sort((a, b) => a.avgConfidence - b.avgConfidence), [mastery]);

  return (
    <div className="space-y-5" data-testid="dsa-page">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">Track problems, patterns, and confidence in one focused board.</p>
        <button className="btn btn-primary" type="button" onClick={() => setOpen(true)}>
          Log problem
        </button>
      </div>
      <div className="grid gap-2 md:grid-cols-6">
        <input className="input md:col-span-2" placeholder="Search title" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
          <option value="">Difficulty</option>
          <option value="EASY">Easy</option>
          <option value="MEDIUM">Medium</option>
          <option value="HARD">Hard</option>
        </select>
        <select className="input" value={pattern} onChange={(e) => setPattern(e.target.value)}>
          <option value="">Pattern</option>
          {patterns.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
        <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Status</option>
          <option value="TODO">Todo</option>
          <option value="SOLVED">Solved</option>
          <option value="NEEDS_REVISION">Needs Revision</option>
          <option value="MASTERED">Mastered</option>
        </select>
        <select className="input" value={platform} onChange={(e) => setPlatform(e.target.value)}>
          <option value="">Platform</option>
          <option value="LEETCODE">LeetCode</option>
          <option value="CODEFORCES">Codeforces</option>
          <option value="GFG">GFG</option>
          <option value="HACKERRANK">HackerRank</option>
          <option value="CUSTOM">Custom</option>
        </select>
      </div>
      <select className="input max-w-40" value={confidence} onChange={(e) => setConfidence(e.target.value)}>
        <option value="">Confidence</option>
        {[1, 2, 3, 4, 5].map((n) => (
          <option key={n} value={n}>
            {n}
          </option>
        ))}
      </select>

      <section className="card p-4">
        <h2 className="mb-3 font-semibold">Pattern Mastery</h2>
        <div className="grid gap-2 md:grid-cols-2">
          {weak.map((row) => (
            <div key={row.pattern} className="rounded-xl bg-bg px-3 py-2 text-sm">
              <div className="flex justify-between">
                <span>{row.pattern}</span>
                <span className="text-muted">
                  {row.solved}/{row.total} · {row.avgConfidence || 0}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {problems.length === 0 ? (
        <EmptyState title="No problems yet" body="Log your first DSA problem to start pattern mastery and revisions." action={<button className="btn btn-primary" onClick={() => setOpen(true)}>Log problem</button>} />
      ) : (
        <div className="space-y-2">
          {problems.map((problem) => (
            <article key={problem.id} className="card p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="font-semibold">{problem.title}</h3>
                  <p className="text-sm text-muted">
                    {problem.pattern} · {platformLabel(problem.platform)} · {titleCaseEnum(problem.difficulty)}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Badge>{titleCaseEnum(problem.status)}</Badge>
                  <Badge>Conf {problem.confidence}</Badge>
                </div>
              </div>
              {problem.notes ? <p className="mt-2 text-sm">{problem.notes}</p> : null}
            </article>
          ))}
        </div>
      )}

      <Modal open={open} title="Log DSA problem" onClose={() => setOpen(false)}>
        <form className="grid gap-3" onSubmit={save}>
          <Field label="Title">
            <input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Platform">
              <select className="input" value={form.platform} onChange={(e) => setForm({ ...form, platform: e.target.value })}>
                <option value="LEETCODE">LeetCode</option>
                <option value="CODEFORCES">Codeforces</option>
                <option value="GFG">GFG</option>
                <option value="HACKERRANK">HackerRank</option>
                <option value="CUSTOM">Custom</option>
              </select>
            </Field>
            <Field label="Difficulty">
              <select className="input" value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })}>
                <option value="EASY">Easy</option>
                <option value="MEDIUM">Medium</option>
                <option value="HARD">Hard</option>
              </select>
            </Field>
          </div>
          <Field label="Pattern">
            <input className="input" list="patterns" value={form.pattern} onChange={(e) => setForm({ ...form, pattern: e.target.value })} />
            <datalist id="patterns">
              {patterns.map((item) => (
                <option key={item} value={item} />
              ))}
            </datalist>
          </Field>
          <Field label="Problem URL">
            <input className="input" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} />
          </Field>
          <div className="grid grid-cols-3 gap-3">
            <Field label="Status">
              <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="TODO">Todo</option>
                <option value="SOLVED">Solved</option>
                <option value="NEEDS_REVISION">Needs Revision</option>
                <option value="MASTERED">Mastered</option>
              </select>
            </Field>
            <Field label="Confidence">
              <input className="input" type="number" min={1} max={5} value={form.confidence} onChange={(e) => setForm({ ...form, confidence: Number(e.target.value) })} />
            </Field>
            <Field label="Minutes">
              <input className="input" type="number" value={form.timeTakenMinutes} onChange={(e) => setForm({ ...form, timeTakenMinutes: Number(e.target.value) })} />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Time complexity">
              <input className="input" value={form.timeComplexity} onChange={(e) => setForm({ ...form, timeComplexity: e.target.value })} />
            </Field>
            <Field label="Space complexity">
              <input className="input" value={form.spaceComplexity} onChange={(e) => setForm({ ...form, spaceComplexity: e.target.value })} />
            </Field>
          </div>
          <Field label="Approach / takeaway">
            <textarea className="input min-h-24" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </Field>
          <button className="btn btn-primary" type="submit">
            Save problem
          </button>
        </form>
      </Modal>
    </div>
  );
}
