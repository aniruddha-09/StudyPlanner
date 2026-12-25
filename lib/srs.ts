import { SRS_INTERVAL_DAYS } from "@/lib/constants";

export function clampConfidence(value: number): number {
  if (!Number.isFinite(value)) return 1;
  return Math.min(5, Math.max(1, Math.round(value)));
}

export function intervalDaysForConfidence(confidence: number): number {
  return SRS_INTERVAL_DAYS[clampConfidence(confidence)] ?? 7;
}

export function nextRevisionDate(confidence: number, from: Date = new Date()): Date {
  const next = new Date(from);
  next.setHours(9, 0, 0, 0);
  next.setDate(next.getDate() + intervalDaysForConfidence(confidence));
  return next;
}

export function startOfDay(date: Date = new Date()): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function endOfDay(date: Date = new Date()): Date {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

export function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

export type RevisionBucket = "overdue" | "today" | "upcoming";

export function revisionBucket(due: Date | null | undefined, now: Date = new Date()): RevisionBucket | null {
  if (!due) return null;
  const todayStart = startOfDay(now);
  const todayEnd = endOfDay(now);
  const upcomingEnd = endOfDay(addDays(now, 7));
  if (due < todayStart) return "overdue";
  if (due <= todayEnd) return "today";
  if (due <= upcomingEnd) return "upcoming";
  return null;
}

export function isOnTimeRevision(due: Date | null | undefined, revisedAt: Date = new Date()): boolean {
  if (!due) return true;
  return revisedAt <= endOfDay(due);
}
