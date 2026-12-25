import { describe, expect, it } from "vitest";
import { intervalDaysForConfidence, nextRevisionDate, revisionBucket } from "@/lib/srs";

describe("spaced repetition", () => {
  it("maps confidence to SM-2 inspired intervals", () => {
    expect(intervalDaysForConfidence(1)).toBe(1);
    expect(intervalDaysForConfidence(2)).toBe(3);
    expect(intervalDaysForConfidence(3)).toBe(7);
    expect(intervalDaysForConfidence(4)).toBe(14);
    expect(intervalDaysForConfidence(5)).toBe(30);
  });

  it("schedules the next due date from the given day", () => {
    const from = new Date("2026-01-01T12:00:00");
    const next = nextRevisionDate(3, from);
    expect(next.getDate()).toBe(8);
  });

  it("buckets overdue, today, and upcoming items", () => {
    const now = new Date("2026-03-10T15:00:00");
    expect(revisionBucket(new Date("2026-03-08T09:00:00"), now)).toBe("overdue");
    expect(revisionBucket(new Date("2026-03-10T09:00:00"), now)).toBe("today");
    expect(revisionBucket(new Date("2026-03-14T09:00:00"), now)).toBe("upcoming");
    expect(revisionBucket(new Date("2026-03-20T09:00:00"), now)).toBeNull();
  });
});
