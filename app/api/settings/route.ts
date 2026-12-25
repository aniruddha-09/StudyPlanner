import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { jsonError, requireUser } from "@/lib/api";
import { settingsSchema } from "@/lib/validations";

export async function GET() {
  const authz = await requireUser();
  if ("error" in authz) return authz.error;
  const { passwordHash: _, ...safe } = authz.user;
  return NextResponse.json(safe);
}

export async function PATCH(request: Request) {
  const authz = await requireUser();
  if ("error" in authz) return authz.error;
  const parsed = settingsSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("Invalid settings payload");

  const data: Record<string, unknown> = {};
  if (parsed.data.displayName) data.displayName = parsed.data.displayName;
  if (parsed.data.dailyGoalMinutes) data.dailyGoalMinutes = parsed.data.dailyGoalMinutes;
  if (parsed.data.weeklyDsaTarget) data.weeklyDsaTarget = parsed.data.weeklyDsaTarget;
  if (parsed.data.targetTitle !== undefined) data.targetTitle = parsed.data.targetTitle;
  if (parsed.data.theme) data.theme = parsed.data.theme;
  if (parsed.data.targetDate !== undefined) {
    data.targetDate = parsed.data.targetDate ? new Date(parsed.data.targetDate) : null;
  }
  if (parsed.data.email && parsed.data.email.toLowerCase() !== authz.user.email) {
    const taken = await prisma.user.findUnique({ where: { email: parsed.data.email.toLowerCase() } });
    if (taken) return jsonError("That email is already in use", 409);
    data.email = parsed.data.email.toLowerCase();
  }
  if (parsed.data.newPassword) {
    if (!parsed.data.currentPassword) return jsonError("Current password is required");
    const ok = await bcrypt.compare(parsed.data.currentPassword, authz.user.passwordHash);
    if (!ok) return jsonError("Current password is incorrect", 403);
    data.passwordHash = await bcrypt.hash(parsed.data.newPassword, 10);
  }

  const user = await prisma.user.update({ where: { id: authz.user.id }, data });
  const { passwordHash: _, ...safe } = user;
  return NextResponse.json(safe);
}
