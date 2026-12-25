"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export function TimerChip() {
  const [seconds, setSeconds] = useState<number | null>(null);

  useEffect(() => {
    const raw = localStorage.getItem("sp-timer");
    if (!raw) return;
    const parsed = JSON.parse(raw) as { remaining: number; running: boolean; updatedAt: number };
    if (!parsed.running) {
      setSeconds(parsed.remaining);
      return;
    }
    const elapsed = Math.floor((Date.now() - parsed.updatedAt) / 1000);
    setSeconds(Math.max(0, parsed.remaining - elapsed));
  }, []);

  useEffect(() => {
    if (seconds == null) return;
    const id = setInterval(() => {
      setSeconds((value) => (value == null ? value : Math.max(0, value - 1)));
    }, 1000);
    return () => clearInterval(id);
  }, [seconds]);

  const label =
    seconds == null
      ? "Timer"
      : `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

  return (
    <Link href="/timer" className="btn btn-ghost hidden sm:inline-flex">
      {label}
    </Link>
  );
}
