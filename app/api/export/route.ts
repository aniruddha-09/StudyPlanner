import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/api";

function csvEscape(value: unknown): string {
  const text = value == null ? "" : String(value);
  if (/[",\n]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

export async function GET(request: Request) {
  const authz = await requireUser();
  if ("error" in authz) return authz.error;
  const { searchParams } = new URL(request.url);
  const format = searchParams.get("format") ?? "json";

  const [problems, tracks, topics, sessions, revisions] = await Promise.all([
    prisma.dsaProblem.findMany({ where: { userId: authz.user.id } }),
    prisma.track.findMany({ where: { userId: authz.user.id } }),
    prisma.topic.findMany({ where: { userId: authz.user.id } }),
    prisma.studySession.findMany({ where: { userId: authz.user.id } }),
    prisma.revisionLog.findMany({ where: { userId: authz.user.id } }),
  ]);

  if (format === "csv") {
    const header = ["type", "title", "pattern", "difficulty", "status", "confidence", "platform"];
    const rows = problems.map((p) =>
      ["dsa", p.title, p.pattern, p.difficulty, p.status, p.confidence, p.platform].map(csvEscape).join(","),
    );
    const topicRows = topics.map((t) =>
      ["topic", t.title, "", "", t.status, t.confidence, ""].map(csvEscape).join(","),
    );
    const csv = [header.join(","), ...rows, ...topicRows].join("\n");
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": "attachment; filename=studyplanner-export.csv",
      },
    });
  }

  return NextResponse.json({
    exportedAt: new Date().toISOString(),
    user: { email: authz.user.email, displayName: authz.user.displayName },
    problems,
    tracks,
    topics,
    sessions,
    revisions,
  });
}
