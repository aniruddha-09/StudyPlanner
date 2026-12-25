import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { jsonError, requireUser } from "@/lib/api";
import { parseQuickLog } from "@/lib/parser";
import { scheduleIfSolved, applyRevision } from "@/lib/revisions";

export async function POST(request: Request) {
  const authz = await requireUser();
  if ("error" in authz) return authz.error;
  const body = await request.json().catch(() => null);
  const parsed = body?.parsed ?? parseQuickLog(String(body?.text ?? ""));
  if (!parsed) return jsonError("Could not parse that log");

  if (parsed.kind === "dsa") {
    const existing = await prisma.dsaProblem.findFirst({
      where: { userId: authz.user.id, title: { equals: parsed.title, mode: "insensitive" } },
    });
    if (parsed.action === "revised" && existing) {
      const updated = await applyRevision({
        userId: authz.user.id,
        itemType: "DSA",
        itemId: existing.id,
        confidence: parsed.confidence ?? existing.confidence,
      });
      return NextResponse.json({ kind: "revision", item: updated });
    }
    const dsaTrack = await prisma.track.findFirst({ where: { userId: authz.user.id, type: "DSA" } });
    const status = parsed.action === "solved" || parsed.action === "revised" ? "SOLVED" : "TODO";
    const confidence = parsed.confidence ?? 3;
    const schedule = scheduleIfSolved(status, confidence);
    const problem = existing
      ? await prisma.dsaProblem.update({
          where: { id: existing.id },
          data: {
            status,
            confidence,
            difficulty: parsed.difficulty ?? existing.difficulty,
            platform: parsed.platform ?? existing.platform,
            pattern: parsed.pattern ?? existing.pattern,
            timeTakenMinutes: parsed.minutes ?? existing.timeTakenMinutes,
            ...schedule,
          },
        })
      : await prisma.dsaProblem.create({
          data: {
            userId: authz.user.id,
            trackId: dsaTrack?.id,
            title: parsed.title,
            difficulty: parsed.difficulty ?? "MEDIUM",
            platform: parsed.platform ?? "CUSTOM",
            pattern: parsed.pattern ?? "Arrays & Hashing",
            status,
            confidence,
            timeTakenMinutes: parsed.minutes ?? null,
            ...schedule,
          },
        });
    if (parsed.minutes) {
      await prisma.studySession.create({
        data: {
          userId: authz.user.id,
          trackId: dsaTrack?.id,
          dsaProblemId: problem.id,
          mode: "MANUAL",
          durationMinutes: parsed.minutes,
          startedAt: new Date(Date.now() - parsed.minutes * 60000),
          endedAt: new Date(),
        },
      });
    }
    return NextResponse.json({ kind: "dsa", item: problem });
  }

  const track =
    (await prisma.track.findFirst({
      where: { userId: authz.user.id, name: { equals: parsed.track, mode: "insensitive" } },
    })) ??
    (await prisma.track.create({
      data: {
        userId: authz.user.id,
        name: parsed.track,
        color: "#2563eb",
        icon: "book",
        type: "SUBJECT",
      },
    }));
  let topic = await prisma.topic.findFirst({
    where: { trackId: track.id, title: { equals: parsed.topic, mode: "insensitive" } },
  });
  if (!topic) {
    topic = await prisma.topic.create({
      data: {
        userId: authz.user.id,
        trackId: track.id,
        title: parsed.topic,
        status: "IN_PROGRESS",
        confidence: 3,
      },
    });
  }
  const minutes = parsed.minutes ?? 30;
  await prisma.topic.update({
    where: { id: topic.id },
    data: { hoursLogged: { increment: minutes / 60 }, status: topic.status === "NOT_STARTED" ? "IN_PROGRESS" : topic.status },
  });
  await prisma.studySession.create({
    data: {
      userId: authz.user.id,
      trackId: track.id,
      topicId: topic.id,
      mode: "MANUAL",
      durationMinutes: minutes,
      startedAt: new Date(Date.now() - minutes * 60000),
      endedAt: new Date(),
    },
  });
  return NextResponse.json({ kind: "subject", item: topic });
}
