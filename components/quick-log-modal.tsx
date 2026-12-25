"use client";

import { useState } from "react";
import { Modal } from "@/components/ui";

export function QuickLogModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [text, setText] = useState("solved LRU Cache medium lc 35m dp conf 3");
  const [preview, setPreview] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");

  async function parse() {
    setError("");
    setSaved("");
    const res = await fetch("/api/parse", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    const data = await res.json();
    if (!res.ok) {
      setPreview(null);
      setError(data.error ?? "Could not parse");
      return;
    }
    setPreview(data);
  }

  async function save() {
    const res = await fetch("/api/quick-log", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, parsed: preview }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Could not save");
      return;
    }
    setSaved("Saved.");
  }

  return (
    <Modal open={open} title="Quick Log in Plain English" onClose={onClose}>
      <div className="space-y-3">
        <textarea className="input min-h-24" value={text} onChange={(e) => setText(e.target.value)} />
        <p className="text-xs text-muted">Examples: solved LRU Cache medium lc 35m dp conf 3 · studied System Design load balancing 45m · revised Merge Intervals conf 5</p>
        <div className="flex gap-2">
          <button className="btn btn-ghost" type="button" onClick={parse}>
            Preview
          </button>
          <button className="btn btn-primary" type="button" onClick={save} disabled={!preview}>
            Save
          </button>
        </div>
        {error ? <p className="text-sm text-danger">{error}</p> : null}
        {saved ? <p className="text-sm text-accent">{saved}</p> : null}
        {preview ? (
          <pre className="overflow-auto rounded-xl bg-bg p-3 text-xs">{JSON.stringify(preview, null, 2)}</pre>
        ) : null}
      </div>
    </Modal>
  );
}
