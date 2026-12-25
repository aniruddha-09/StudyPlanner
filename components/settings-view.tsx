"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { Field, Modal } from "@/components/ui";

export function SettingsView() {
  const router = useRouter();
  const { setTheme } = useTheme();
  const [form, setForm] = useState({
    displayName: "",
    email: "",
    dailyGoalMinutes: 120,
    weeklyDsaTarget: 10,
    targetDate: "",
    targetTitle: "",
    theme: "SYSTEM",
    currentPassword: "",
    newPassword: "",
  });
  const [csv, setCsv] = useState("title,pattern,difficulty,status\nTwo Sum,Arrays & Hashing,EASY,SOLVED");
  const [message, setMessage] = useState("");
  const [resetOpen, setResetOpen] = useState(false);
  const [confirm, setConfirm] = useState("");

  useEffect(() => {
    fetch("/api/settings")
      .then((res) => res.json())
      .then((data) => {
        setForm((prev) => ({
          ...prev,
          displayName: data.displayName ?? "",
          email: data.email ?? "",
          dailyGoalMinutes: data.dailyGoalMinutes ?? 120,
          weeklyDsaTarget: data.weeklyDsaTarget ?? 10,
          targetDate: data.targetDate ? String(data.targetDate).slice(0, 10) : "",
          targetTitle: data.targetTitle ?? "",
          theme: data.theme ?? "SYSTEM",
        }));
      });
  }, []);

  async function save(e: FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        targetDate: form.targetDate || null,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMessage(data.error ?? "Could not save");
      return;
    }
    setTheme(form.theme.toLowerCase());
    setMessage("Settings saved.");
  }

  async function importCsv() {
    const res = await fetch("/api/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ csv }),
    });
    const data = await res.json();
    setMessage(res.ok ? `Imported ${data.imported} rows.` : data.error);
  }

  async function resetAccount() {
    const res = await fetch("/api/reset", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ confirm }),
    });
    if (res.ok) {
      setResetOpen(false);
      router.push("/onboarding");
    }
  }

  return (
    <div className="space-y-5" data-testid="settings-page">
      <form className="card grid gap-3 p-5 md:grid-cols-2" onSubmit={save}>
        <Field label="Display name">
          <input className="input" value={form.displayName} onChange={(e) => setForm({ ...form, displayName: e.target.value })} />
        </Field>
        <Field label="Email">
          <input className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </Field>
        <Field label="Daily goal (minutes)">
          <input className="input" type="number" value={form.dailyGoalMinutes} onChange={(e) => setForm({ ...form, dailyGoalMinutes: Number(e.target.value) })} />
        </Field>
        <Field label="Weekly DSA target">
          <input className="input" type="number" value={form.weeklyDsaTarget} onChange={(e) => setForm({ ...form, weeklyDsaTarget: Number(e.target.value) })} />
        </Field>
        <Field label="Target date">
          <input className="input" type="date" value={form.targetDate} onChange={(e) => setForm({ ...form, targetDate: e.target.value })} />
        </Field>
        <Field label="Goal title">
          <input className="input" value={form.targetTitle} onChange={(e) => setForm({ ...form, targetTitle: e.target.value })} />
        </Field>
        <Field label="Theme">
          <select className="input" value={form.theme} onChange={(e) => setForm({ ...form, theme: e.target.value })}>
            <option value="LIGHT">Light</option>
            <option value="DARK">Dark</option>
            <option value="SYSTEM">System</option>
          </select>
        </Field>
        <Field label="Current password">
          <input className="input" type="password" value={form.currentPassword} onChange={(e) => setForm({ ...form, currentPassword: e.target.value })} />
        </Field>
        <Field label="New password">
          <input className="input" type="password" value={form.newPassword} onChange={(e) => setForm({ ...form, newPassword: e.target.value })} />
        </Field>
        <div className="md:col-span-2">
          <button className="btn btn-primary" type="submit">
            Save settings
          </button>
        </div>
      </form>

      <section className="card space-y-3 p-5">
        <h2 className="font-semibold">Export and import</h2>
        <div className="flex flex-wrap gap-2">
          <a className="btn btn-ghost" href="/api/export?format=json">
            Export JSON
          </a>
          <a className="btn btn-ghost" href="/api/export?format=csv">
            Export CSV
          </a>
        </div>
        <textarea className="input min-h-28" value={csv} onChange={(e) => setCsv(e.target.value)} />
        <button className="btn btn-ghost" type="button" onClick={importCsv}>
          Import CSV
        </button>
      </section>

      <section className="card flex flex-wrap gap-2 p-5">
        <button className="btn btn-ghost" type="button" onClick={() => router.push("/onboarding?rerun=1")}>
          Re-run setup wizard
        </button>
        <button className="btn btn-danger" type="button" onClick={() => setResetOpen(true)}>
          Reset Account / Start Fresh
        </button>
      </section>
      {message ? <p className="text-sm text-accent">{message}</p> : null}

      <Modal open={resetOpen} title="Reset account" onClose={() => setResetOpen(false)}>
        <p className="text-sm text-muted">This deletes tracks, problems, topics, sessions, and revisions for the logged-in user only.</p>
        <input className="input mt-3" placeholder="Type RESET" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        <button className="btn btn-danger mt-3" type="button" onClick={resetAccount}>
          Confirm reset
        </button>
      </Modal>
    </div>
  );
}
