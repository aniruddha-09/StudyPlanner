import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { jsonError, requireUser } from "@/lib/api";
import { topicSchema } from "@/lib/validations";
import { nextRevisionDate } from "@/lib/srs";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const authz = await requireUser();
  if ("error" in authz) return authz.error;
  const { id } = await params;
  const existing = await prisma.topic.findFirst({ where: { id, userId: authz.user.id } });
  if (!existing) return jsonError("Topic not found", 404);
  const parsed = topicSchema.partial().safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("Invalid topic payload");
  const status = parsed.data.status ?? existing.status;
  const confidence = parsed.data.confidence ?? existing.confidence;
  const topic = await prisma.topic.update({
    where: { id },
    data: {
      ...parsed.data,
      nextRevisionAt:
        status === "NOT_STARTED" ? null : existing.nextRevisionAt ?? nextRevisionDate(confidence),
    },
  });
  return NextResponse.json(topic);
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const authz = await requireUser();
  if ("error" in authz) return authz.error;
  const { id } = await params;
  const existing = await prisma.topic.findFirst({ where: { id, userId: authz.user.id } });
  if (!existing) return jsonError("Topic not found", 404);
  await prisma.topic.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
