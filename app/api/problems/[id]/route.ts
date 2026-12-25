import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { jsonError, requireUser } from "@/lib/api";
import { problemSchema } from "@/lib/validations";
import { scheduleIfSolved } from "@/lib/revisions";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const authz = await requireUser();
  if ("error" in authz) return authz.error;
  const { id } = await params;
  const existing = await prisma.dsaProblem.findFirst({ where: { id, userId: authz.user.id } });
  if (!existing) return jsonError("Problem not found", 404);
  const parsed = problemSchema.partial().safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("Invalid problem payload");
  const status = parsed.data.status ?? existing.status;
  const confidence = parsed.data.confidence ?? existing.confidence;
  const becameSolved = existing.status === "TODO" && status !== "TODO";
  const schedule = becameSolved ? scheduleIfSolved(status, confidence) : {};
  const problem = await prisma.dsaProblem.update({
    where: { id },
    data: {
      ...parsed.data,
      url: parsed.data.url === "" ? null : parsed.data.url,
      ...schedule,
    },
  });
  return NextResponse.json(problem);
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const authz = await requireUser();
  if ("error" in authz) return authz.error;
  const { id } = await params;
  const existing = await prisma.dsaProblem.findFirst({ where: { id, userId: authz.user.id } });
  if (!existing) return jsonError("Problem not found", 404);
  await prisma.dsaProblem.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
