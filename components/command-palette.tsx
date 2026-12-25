"use client";

import { useMemo, useState } from "react";

const ACTIONS = [
  { id: "dash", label: "Go to Dashboard", href: "/" },
  { id: "dsa", label: "Go to DSA", href: "/dsa" },
  { id: "tracks", label: "Go to Tracks", href: "/tracks" },
  { id: "rev", label: "Go to Revisions", href: "/revisions" },
  { id: "timer", label: "Go to Timer", href: "/timer" },
  { id: "settings", label: "Go to Settings", href: "/settings" },
];

export function CommandPalette({
  open,
  onClose,
  onCoach,
  onQuickLog,
  onNavigate,
}: {
  open: boolean;
  onClose: () => void;
  onCoach: () => void;
  onQuickLog: () => void;
  onNavigate: (href: string) => void;
}) {
  const [q, setQ] = useState("");
  const items = useMemo(() => {
    const extra = [
      { id: "coach", label: "Open Study Coach", action: onCoach },
      { id: "log", label: "Quick Log in Plain English", action: onQuickLog },
    ];
    const nav = ACTIONS.map((item) => ({ id: item.id, label: item.label, action: () => onNavigate(item.href) }));
    return [...extra, ...nav].filter((item) => item.label.toLowerCase().includes(q.toLowerCase()));
  }, [q, onCoach, onQuickLog, onNavigate]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 bg-black/40 p-4" onClick={onClose}>
      <div className="card mx-auto mt-24 max-w-xl p-3" onClick={(e) => e.stopPropagation()}>
        <input className="input" autoFocus placeholder="Search commands…" value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="mt-2 max-h-72 overflow-auto">
          {items.map((item) => (
            <button
              key={item.id}
              className="block w-full rounded-xl px-3 py-2 text-left text-sm hover:bg-bg"
              type="button"
              onClick={item.action}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
