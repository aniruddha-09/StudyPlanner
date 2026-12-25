import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { jsonError, requireUser } from "@/lib/api";

export async function POST(request: Request) {
  const authz = await requireUser();
  if ("error" in authz) return authz.error;
  const body = await request.json().catch(() => null);
  if (body?.confirm !== "RESET") return jsonError("Type RESET to confirm");

  const userId = authz.user.id;
  await prisma.revisionLog.deleteMany({ where: { userId } });
  await prisma.studySession.deleteMany({ where: { userId } });
  await prisma.dsaProblem.deleteMany({ where: { userId } });
  await prisma.topic.deleteMany({ where: { userId } });
  await prisma.customPattern.deleteMany({ where: { userId } });
  await prisma.track.deleteMany({ where: { userId } });
  await prisma.user.update({
    where: { id: userId },
    data: {
      onboardingCompleted: false,
      dailyGoalMinutes: 120,
      weeklyDsaTarget: 10,
      targetDate: null,
      targetTitle: null,
    },
  });
  return NextResponse.json({ ok: true });
}
