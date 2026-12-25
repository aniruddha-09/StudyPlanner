"use client";

import { FormEvent, useState } from "react";

type Card = { title: string; body: string; meta?: string };

const SUGGESTIONS = [
  "What should I study today?",
  "Where am I weak in DSA?",
  "How is my DSA vs other subjects balance?",
  "Am I on track for my weekly goal?",
  "Show my overdue revisions",
  "Compare this week vs last week",
  "Suggest 3 problems to revise",
];

export function CoachPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [question, setQuestion] = useState(SUGGESTIONS[0]);
  const [answer, setAnswer] = useState("");
  const [cards, setCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(false);

  async function ask(text: string) {
    setLoading(true);
    const res = await fetch("/api/coach", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: text }),
    });
    const data = await res.json();
    setAnswer(data.answer ?? "");
    setCards(data.cards ?? []);
    setLoading(false);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    await ask(question);
  }

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/30" onClick={onClose}>
      <aside className="flex h-full w-full max-w-md flex-col border-l border-line bg-elevated p-4" onClick={(e) => e.stopPropagation()} data-testid="coach-panel">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-muted">Local coach</p>
            <h2 className="text-lg font-semibold">Study Coach</h2>
          </div>
          <button className="btn btn-ghost" type="button" onClick={onClose}>
            Close
          </button>
        </div>
        <div className="mb-3 flex flex-wrap gap-2">
          {SUGGESTIONS.map((item) => (
            <button
              key={item}
              className="rounded-full border border-line px-2 py-1 text-xs"
              type="button"
              onClick={() => {
                setQuestion(item);
                void ask(item);
              }}
            >
              {item}
            </button>
          ))}
        </div>
        <form className="flex gap-2" onSubmit={onSubmit}>
          <input className="input" value={question} onChange={(e) => setQuestion(e.target.value)} />
          <button className="btn btn-primary" type="submit" disabled={loading}>
            Ask
          </button>
        </form>
        <div className="mt-4 flex-1 space-y-3 overflow-auto">
          {answer ? <p className="text-sm">{answer}</p> : <p className="text-sm text-muted">Ask a question about today&apos;s plan, weak patterns, or weekly pace.</p>}
          {cards.map((card) => (
            <div key={card.title} className="rounded-2xl border border-line p-3">
              {card.meta ? <p className="text-[11px] uppercase tracking-wide text-muted">{card.meta}</p> : null}
              <p className="font-medium">{card.title}</p>
              <p className="text-sm text-muted">{card.body}</p>
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}
