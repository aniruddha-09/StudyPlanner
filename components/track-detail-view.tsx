"use client";

import { FormEvent, useEffect, useState } from "react";
import { Badge, EmptyState, Field, Modal } from "@/components/ui";
import { titleCaseEnum } from "@/lib/utils";

type Topic = {
  id: string;
  title: string;
  status: string;
  confidence: number;
  priority: string;
  notes: string | null;
  hoursLogged: number;
  resourceLinks: Array<{ label: string; url: string }>;
};

export function TrackDetailView({ id }: { id: string }) {
  const [track, setTrack] = useState<{ name: string; color: string; topics: Topic[] } | null>(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    title: "",
    status: "NOT_STARTED",
    confidence: 2,
    priority: "MEDIUM",
    notes: "",
    resourceLabel: "",
    resourceUrl: "",
  });

  async function load() {
    const res = await fetch(`/api/tracks/${id}`);
    setTrack(await res.json());
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function save(e: FormEvent) {
    e.preventDefault();
    await fetch(`/api/tracks/${id}/topics`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: form.title,
        status: form.status,
        confidence: form.confidence,
        priority: form.priority,
        notes: form.notes,
        resourceLinks: form.resourceUrl ? [{ label: form.resourceLabel || "Resource", url: form.resourceUrl }] : [],
      }),
    });
    setOpen(false);
    await load();
  }

  if (!track) return <p className="text-muted">Loading track…</p>;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <div className="mb-2 h-2 w-16 rounded-full" style={{ background: track.color }} />
          <h2 className="text-2xl font-semibold">{track.name}</h2>
        </div>
        <button className="btn btn-primary" type="button" onClick={() => setOpen(true)}>
          Add topic
        </button>
      </div>
      {track.topics.length === 0 ? (
        <EmptyState title="No topics yet" body="Add modules so this track can show progress and revisions." action={<button className="btn btn-primary" onClick={() => setOpen(true)}>Add topic</button>} />
      ) : (
        <div className="space-y-2">
          {track.topics.map((topic) => (
            <article key={topic.id} className="card p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="font-semibold">{topic.title}</h3>
                  <p className="text-sm text-muted">
                    {titleCaseEnum(topic.status)} · conf {topic.confidence} · {topic.hoursLogged.toFixed(1)}h
                  </p>
                </div>
                <Badge>{titleCaseEnum(topic.priority)}</Badge>
              </div>
              {topic.notes ? <p className="mt-2 text-sm">{topic.notes}</p> : null}
              {topic.resourceLinks?.length ? (
                <div className="mt-2 flex gap-2 text-sm">
                  {topic.resourceLinks.map((link) => (
                    <a key={link.url} className="text-accent underline" href={link.url} target="_blank" rel="noreferrer">
                      {link.label}
                    </a>
                  ))}
                </div>
              ) : null}
            </article>
          ))}
        </div>
      )}
      <Modal open={open} title="Add topic" onClose={() => setOpen(false)}>
        <form className="space-y-3" onSubmit={save}>
          <Field label="Title">
            <input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </Field>
          <div className="grid grid-cols-3 gap-3">
            <Field label="Status">
              <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="NOT_STARTED">Not Started</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="REVIEW">Review</option>
                <option value="MASTERED">Mastered</option>
              </select>
            </Field>
            <Field label="Confidence">
              <input className="input" type="number" min={1} max={5} value={form.confidence} onChange={(e) => setForm({ ...form, confidence: Number(e.target.value) })} />
            </Field>
            <Field label="Priority">
              <select className="input" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </Field>
          </div>
          <Field label="Notes">
            <textarea className="input min-h-20" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </Field>
          <Field label="Resource URL">
            <input className="input" value={form.resourceUrl} onChange={(e) => setForm({ ...form, resourceUrl: e.target.value })} />
          </Field>
          <button className="btn btn-primary" type="submit">
            Save topic
          </button>
        </form>
      </Modal>
    </div>
  );
}
