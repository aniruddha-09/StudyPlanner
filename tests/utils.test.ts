import { describe, expect, it } from "vitest";
import { formatMinutes, safePercent } from "@/lib/utils";

describe("utils", () => {
  it("formats minutes without NaN", () => {
    expect(formatMinutes(125)).toBe("2h 5m");
    expect(formatMinutes(Number.NaN)).toBe("0m");
  });

  it("returns 0 percent when denominator is 0", () => {
    expect(safePercent(3, 0)).toBe(0);
    expect(safePercent(1, 4)).toBe(25);
  });
});
