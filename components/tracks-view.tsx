"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { EmptyState, Field, Modal } from "@/components/ui";
import { TRACK_COLORS } from "@/lib/constants";

type Track = {
  id: string;
  name: string;
  color: string;
  type: string;
  targetHours: number;
  topicCount: number;
  hoursLogged: number;
};

export function TracksView() {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", color: TRACK_COLORS[1], icon: "book", type: "SUBJECT", targetHours: 20 });

  async function load() {
    const res = await fetch("/api/tracks");
    setTracks(await res.json());
  }

  useEffect(() => {
    void load();
  }, []);

  async function save(e: FormEvent) {
    e.preventDefault();
    await fetch("/api/tracks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setOpen(false);
    await load();
  }

  async function remove(id: string) {
    await fetch(`/api/tracks/${id}`, { method: "DELETE" });
    await load();
  }

  return (
    <div className="space-y-5" data-testid="tracks-page">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted">Create subject tracks for anything beyond DSA.</p>
        <button className="btn btn-primary" type="button" onClick={() => setOpen(true)}>
          New track
        </button>
      </div>
      {tracks.length === 0 ? (
        <EmptyState title="No tracks yet" body="Add System Design, SDET, or any subject you want to study." action={<button className="btn btn-primary" onClick={() => setOpen(true)}>Create track</button>} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {tracks.map((track) => (
            <article key={track.id} className="card p-4">
              <div className="flex items-start justify-between">
                <div>
                  <div className="mb-2 h-2 w-16 rounded-full" style={{ background: track.color }} />
                  <h2 className="text-lg font-semibold">{track.name}</h2>
                  <p className="text-sm text-muted">
                    {track.topicCount} {track.type === "DSA" ? "problems" : "topics"} · {track.hoursLogged}h logged · target {track.targetHours}h
                  </p>
                </div>
                <button className="btn btn-ghost" type="button" onClick={() => remove(track.id)}>
                  Delete
                </button>
              </div>
              <Link className="btn btn-ghost mt-4" href={`/tracks/${track.id}`}>
                Open track
              </Link>
            </article>
          ))}
        </div>
      )}
      <Modal open={open} title="Create track" onClose={() => setOpen(false)}>
        <form className="space-y-3" onSubmit={save}>
          <Field label="Name">
            <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </Field>
          <Field label="Color">
            <input className="input" type="color" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} />
          </Field>
          <Field label="Target hours">
            <input className="input" type="number" value={form.targetHours} onChange={(e) => setForm({ ...form, targetHours: Number(e.target.value) })} />
          </Field>
          <Field label="Type">
            <select className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <option value="SUBJECT">Subject</option>
              <option value="DSA">DSA</option>
            </select>
          </Field>
          <button className="btn btn-primary" type="submit">
            Save track
          </button>
        </form>
      </Modal>
    </div>
  );
}
