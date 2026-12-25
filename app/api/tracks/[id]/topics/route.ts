import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { jsonError, requireUser } from "@/lib/api";
import { topicSchema } from "@/lib/validations";
import { nextRevisionDate } from "@/lib/srs";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const authz = await requireUser();
  if ("error" in authz) return authz.error;
  const { id } = await params;
  const track = await prisma.track.findFirst({ where: { id, userId: authz.user.id } });
  if (!track) return jsonError("Track not found", 404);
  const parsed = topicSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("Invalid topic payload");
  const count = await prisma.topic.count({ where: { trackId: id } });
  const topic = await prisma.topic.create({
    data: {
      userId: authz.user.id,
      trackId: id,
      title: parsed.data.title,
      status: parsed.data.status,
      confidence: parsed.data.confidence,
      priority: parsed.data.priority,
      resourceLinks: parsed.data.resourceLinks ?? [],
      notes: parsed.data.notes ?? null,
      hoursLogged: parsed.data.hoursLogged ?? 0,
      sortOrder: count,
      nextRevisionAt: parsed.data.status === "NOT_STARTED" ? null : nextRevisionDate(parsed.data.confidence),
    },
  });
  return NextResponse.json(topic, { status: 201 });
}
