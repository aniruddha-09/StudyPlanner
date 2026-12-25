import { beforeAll, describe, expect, it, vi } from "vitest";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

const userRef = { id: "", email: "api-tester@studyplanner.app" };

vi.mock("@/auth", () => ({
  auth: async () =>
    userRef.id
      ? {
          user: {
            id: userRef.id,
            email: userRef.email,
            name: "API Tester",
            onboardingCompleted: true,
          },
        }
      : null,
}));

describe("API routes", () => {
  beforeAll(async () => {
    const passwordHash = await bcrypt.hash("Password1", 10);
    const user = await prisma.user.upsert({
      where: { email: userRef.email },
      update: { passwordHash, displayName: "API Tester", onboardingCompleted: true },
      create: {
        email: userRef.email,
        passwordHash,
        displayName: "API Tester",
        onboardingCompleted: true,
      },
    });
    userRef.id = user.id;
    await prisma.dsaProblem.deleteMany({ where: { userId: user.id } });
    await prisma.studySession.deleteMany({ where: { userId: user.id } });
    await prisma.track.deleteMany({ where: { userId: user.id } });
    await prisma.track.create({
      data: { userId: user.id, name: "DSA", color: "#0f766e", icon: "binary", type: "DSA" },
    });
  });

  it("creates and lists DSA problems", async () => {
    const { POST, GET } = await import("@/app/api/problems/route");
    const created = await POST(
      new Request("http://localhost/api/problems", {
        method: "POST",
        body: JSON.stringify({
          title: "Two Sum",
          pattern: "Arrays & Hashing",
          difficulty: "EASY",
          status: "SOLVED",
          confidence: 4,
        }),
      }),
    );
    expect(created?.status).toBe(201);
    const list = await GET(new Request("http://localhost/api/problems"));
    const data = await list!.json();
    expect(data.problems.some((p: { title: string }) => p.title === "Two Sum")).toBe(true);
  });

  it("logs a study session", async () => {
    const { POST } = await import("@/app/api/sessions/route");
    const res = await POST(
      new Request("http://localhost/api/sessions", {
        method: "POST",
        body: JSON.stringify({ durationMinutes: 25, mode: "POMODORO" }),
      }),
    );
    expect(res?.status).toBe(201);
  });

  it("returns dashboard analytics without NaN", async () => {
    const { GET } = await import("@/app/api/analytics/route");
    const res = await GET();
    const data = await res!.json();
    expect(Number.isFinite(data.kpis.revisionHealth)).toBe(true);
    expect(Array.isArray(data.heatmap)).toBe(true);
    expect(data.heatmap).toHaveLength(84);
  });

  it("answers a coach question from local data", async () => {
    const { POST } = await import("@/app/api/coach/route");
    const res = await POST(
      new Request("http://localhost/api/coach", {
        method: "POST",
        body: JSON.stringify({ question: "What should I study today?" }),
      }),
    );
    const data = await res!.json();
    expect(data.answer).toBeTruthy();
    expect(data.cards.length).toBeGreaterThan(0);
  });
});
