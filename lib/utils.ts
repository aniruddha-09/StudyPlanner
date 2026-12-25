import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatMinutes(total: number): string {
  const safe = Number.isFinite(total) ? Math.max(0, Math.round(total)) : 0;
  const hours = Math.floor(safe / 60);
  const minutes = safe % 60;
  if (hours === 0) return `${minutes}m`;
  if (minutes === 0) return `${hours}h`;
  return `${hours}h ${minutes}m`;
}

export function formatHours(hours: number): string {
  if (!Number.isFinite(hours)) return "0h";
  return `${hours.toFixed(hours >= 10 ? 0 : 1)}h`;
}

export function safePercent(numerator: number, denominator: number): number {
  if (!denominator || !Number.isFinite(numerator) || !Number.isFinite(denominator)) return 0;
  return Math.round((numerator / denominator) * 100);
}

export function deltaLabel(current: number, previous: number): { value: number; label: string } {
  const delta = current - previous;
  const sign = delta > 0 ? "+" : "";
  return { value: delta, label: `${sign}${delta}` };
}

export function titleCaseEnum(value: string): string {
  return value
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function platformLabel(platform: string): string {
  const map: Record<string, string> = {
    LEETCODE: "LeetCode",
    CODEFORCES: "Codeforces",
    GFG: "GFG",
    HACKERRANK: "HackerRank",
    CUSTOM: "Custom",
  };
  return map[platform] ?? platform;
}
