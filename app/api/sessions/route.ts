import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { jsonError, requireUser } from "@/lib/api";
import { sessionSchema } from "@/lib/validations";

export async function GET() {
  const authz = await requireUser();
  if ("error" in authz) return authz.error;
  const sessions = await prisma.studySession.findMany({
    where: { userId: authz.user.id },
    include: { track: true, problem: true, topic: true },
    orderBy: { startedAt: "desc" },
    take: 50,
  });
  return NextResponse.json(sessions);
}

export async function POST(request: Request) {
  const authz = await requireUser();
  if ("error" in authz) return authz.error;
  const parsed = sessionSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("Invalid session payload");

  let trackId = parsed.data.trackId ?? null;
  if (parsed.data.dsaProblemId) {
    const problem = await prisma.dsaProblem.findFirst({
      where: { id: parsed.data.dsaProblemId, userId: authz.user.id },
    });
    if (!problem) return jsonError("Problem not found", 404);
    trackId = trackId ?? problem.trackId;
  }
  if (parsed.data.topicId) {
    const topic = await prisma.topic.findFirst({
      where: { id: parsed.data.topicId, userId: authz.user.id },
    });
    if (!topic) return jsonError("Topic not found", 404);
    trackId = trackId ?? topic.trackId;
    await prisma.topic.update({
      where: { id: topic.id },
      data: { hoursLogged: { increment: parsed.data.durationMinutes / 60 } },
    });
  }
  if (trackId) {
    const track = await prisma.track.findFirst({ where: { id: trackId, userId: authz.user.id } });
    if (!track) return jsonError("Track not found", 404);
  }

  const endedAt = parsed.data.endedAt ? new Date(parsed.data.endedAt) : new Date();
  const startedAt = parsed.data.startedAt
    ? new Date(parsed.data.startedAt)
    : new Date(endedAt.getTime() - parsed.data.durationMinutes * 60000);

  const session = await prisma.studySession.create({
    data: {
      userId: authz.user.id,
      trackId,
      dsaProblemId: parsed.data.dsaProblemId ?? null,
      topicId: parsed.data.topicId ?? null,
      mode: parsed.data.mode,
      durationMinutes: parsed.data.durationMinutes,
      startedAt,
      endedAt,
      notes: parsed.data.notes ?? null,
    },
  });
  return NextResponse.json(session, { status: 201 });
}
