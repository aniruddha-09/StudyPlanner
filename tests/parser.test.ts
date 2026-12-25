import { describe, expect, it } from "vitest";
import { parseQuickLog } from "@/lib/parser";

describe("plain english quick log", () => {
  it("parses a solved DSA line", () => {
    const parsed = parseQuickLog("solved LRU Cache medium lc 35m dp conf 3");
    expect(parsed).toMatchObject({
      kind: "dsa",
      action: "solved",
      title: "LRU Cache",
      difficulty: "MEDIUM",
      platform: "LEETCODE",
      minutes: 35,
      pattern: "Dynamic Programming",
      confidence: 3,
    });
  });

  it("parses a subject study line", () => {
    const parsed = parseQuickLog("studied System Design load balancing 45m");
    expect(parsed).toMatchObject({
      kind: "subject",
      track: "System Design",
      topic: "load balancing",
      minutes: 45,
    });
  });

  it("parses a revision line", () => {
    const parsed = parseQuickLog("revised Merge Intervals conf 5");
    expect(parsed).toMatchObject({
      kind: "dsa",
      action: "revised",
      title: "Merge Intervals",
      confidence: 5,
    });
  });
});
