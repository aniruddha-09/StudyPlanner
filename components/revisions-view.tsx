"use client";

import { useEffect, useState } from "react";
import { EmptyState, Field, Modal } from "@/components/ui";

type Item = {
  id: string;
  itemType: "DSA" | "TOPIC";
  title: string;
  subtitle: string;
  confidence: number;
  due: string;
};

export function RevisionsView() {
  const [queue, setQueue] = useState<{ overdue: Item[]; today: Item[]; upcoming: Item[] } | null>(null);
  const [active, setActive] = useState<Item | null>(null);
  const [confidence, setConfidence] = useState(3);
  const [note, setNote] = useState("");

  async function load() {
    const res = await fetch("/api/revisions");
    setQueue(await res.json());
  }

  useEffect(() => {
    void load();
  }, []);

  async function markRevised() {
    if (!active) return;
    await fetch("/api/revisions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ itemType: active.itemType, itemId: active.id, confidence, note }),
    });
    setActive(null);
    setNote("");
    await load();
  }

  if (!queue) return <p className="text-muted">Loading revisions…</p>;
  const empty = !queue.overdue.length && !queue.today.length && !queue.upcoming.length;

  return (
    <div className="space-y-5" data-testid="revisions-page">
      {empty ? (
        <EmptyState title="Revision queue is clear" body="Solve a problem or study a topic and it will appear here on its next due date." />
      ) : (
        <>
          <Section title="Overdue" items={queue.overdue} onPick={setActive} />
          <Section title="Due Today" items={queue.today} onPick={setActive} />
          <Section title="Upcoming" items={queue.upcoming} onPick={setActive} />
        </>
      )}
      <Modal open={Boolean(active)} title="Mark Revised" onClose={() => setActive(null)}>
        <div className="space-y-3">
          <p className="text-sm text-muted">{active?.title}</p>
          <Field label="Confidence">
            <input className="input" type="number" min={1} max={5} value={confidence} onChange={(e) => setConfidence(Number(e.target.value))} />
          </Field>
          <Field label="Quick note">
            <textarea className="input min-h-20" value={note} onChange={(e) => setNote(e.target.value)} />
          </Field>
          <button className="btn btn-primary" type="button" onClick={markRevised}>
            Save revision
          </button>
        </div>
      </Modal>
    </div>
  );
}

function Section({ title, items, onPick }: { title: string; items: Item[]; onPick: (item: Item) => void }) {
  return (
    <section className="card p-4">
      <h2 className="mb-3 font-semibold">
        {title} · {items.length}
      </h2>
      {items.length === 0 ? <p className="text-sm text-muted">None</p> : null}
      <div className="space-y-2">
        {items.map((item) => (
          <div key={`${item.itemType}-${item.id}`} className="flex items-center justify-between rounded-xl bg-bg px-3 py-2">
            <div>
              <p className="font-medium">{item.title}</p>
              <p className="text-xs text-muted">
                {item.subtitle} · {item.itemType} · conf {item.confidence}
              </p>
            </div>
            <button className="btn btn-primary" type="button" onClick={() => onPick(item)}>
              Mark Revised
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
