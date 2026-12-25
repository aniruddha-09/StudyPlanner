import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { jsonError, requireUser } from "@/lib/api";
import { trackSchema } from "@/lib/validations";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const authz = await requireUser();
  if ("error" in authz) return authz.error;
  const { id } = await params;
  const track = await prisma.track.findFirst({
    where: { id, userId: authz.user.id },
    include: { topics: { orderBy: { sortOrder: "asc" } } },
  });
  if (!track) return jsonError("Track not found", 404);
  return NextResponse.json(track);
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const authz = await requireUser();
  if ("error" in authz) return authz.error;
  const { id } = await params;
  const existing = await prisma.track.findFirst({ where: { id, userId: authz.user.id } });
  if (!existing) return jsonError("Track not found", 404);
  const parsed = trackSchema.partial().safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("Invalid track payload");
  const track = await prisma.track.update({ where: { id }, data: parsed.data });
  return NextResponse.json(track);
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const authz = await requireUser();
  if ("error" in authz) return authz.error;
  const { id } = await params;
  const existing = await prisma.track.findFirst({ where: { id, userId: authz.user.id } });
  if (!existing) return jsonError("Track not found", 404);
  await prisma.track.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
