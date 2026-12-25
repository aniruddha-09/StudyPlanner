import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { jsonError, requireUser } from "@/lib/api";
import { problemSchema } from "@/lib/validations";
import { scheduleIfSolved } from "@/lib/revisions";
import { DSA_PATTERNS } from "@/lib/constants";

export async function GET(request: Request) {
  const authz = await requireUser();
  if ("error" in authz) return authz.error;
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim();
  const difficulty = searchParams.get("difficulty");
  const pattern = searchParams.get("pattern");
  const status = searchParams.get("status");
  const platform = searchParams.get("platform");
  const confidence = searchParams.get("confidence");

  const problems = await prisma.dsaProblem.findMany({
    where: {
      userId: authz.user.id,
      ...(q ? { title: { contains: q, mode: "insensitive" } } : {}),
      ...(difficulty ? { difficulty: difficulty as never } : {}),
      ...(pattern ? { pattern } : {}),
      ...(status ? { status: status as never } : {}),
      ...(platform ? { platform: platform as never } : {}),
      ...(confidence ? { confidence: Number(confidence) } : {}),
    },
    orderBy: { updatedAt: "desc" },
  });

  const custom = await prisma.customPattern.findMany({ where: { userId: authz.user.id } });
  const patterns = [...DSA_PATTERNS, ...custom.map((p) => p.name)];
  const mastery = patterns.map((name) => {
    const items = problems.filter((p) => p.pattern === name);
    const solved = items.filter((p) => p.status !== "TODO");
    const avg = solved.length ? solved.reduce((sum, p) => sum + p.confidence, 0) / solved.length : 0;
    return { pattern: name, solved: solved.length, total: items.length, avgConfidence: Number(avg.toFixed(1)) };
  });

  return NextResponse.json({ problems, patterns, mastery });
}

export async function POST(request: Request) {
  const authz = await requireUser();
  if ("error" in authz) return authz.error;
  const parsed = problemSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("Invalid problem payload");
  const dsaTrack = await prisma.track.findFirst({ where: { userId: authz.user.id, type: "DSA" } });
  const schedule = scheduleIfSolved(parsed.data.status, parsed.data.confidence);
  const problem = await prisma.dsaProblem.create({
    data: {
      userId: authz.user.id,
      trackId: dsaTrack?.id,
      title: parsed.data.title,
      platform: parsed.data.platform,
      url: parsed.data.url || null,
      difficulty: parsed.data.difficulty,
      pattern: parsed.data.pattern,
      status: parsed.data.status,
      confidence: parsed.data.confidence,
      timeTakenMinutes: parsed.data.timeTakenMinutes ?? null,
      timeComplexity: parsed.data.timeComplexity ?? null,
      spaceComplexity: parsed.data.spaceComplexity ?? null,
      notes: parsed.data.notes ?? null,
      ...schedule,
    },
  });
  if (![...DSA_PATTERNS].includes(parsed.data.pattern as (typeof DSA_PATTERNS)[number])) {
    await prisma.customPattern.upsert({
      where: { userId_name: { userId: authz.user.id, name: parsed.data.pattern } },
      update: {},
      create: { userId: authz.user.id, name: parsed.data.pattern },
    });
  }
  return NextResponse.json(problem, { status: 201 });
}
