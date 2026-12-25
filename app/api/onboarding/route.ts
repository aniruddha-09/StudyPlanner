import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { jsonError, requireUser } from "@/lib/api";
import { onboardingSchema } from "@/lib/validations";
import { STARTER_TRACKS } from "@/lib/constants";

export async function POST(request: Request) {
  const authz = await requireUser();
  if ("error" in authz) return authz.error;
  const parsed = onboardingSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("Invalid onboarding payload");

  await prisma.user.update({
    where: { id: authz.user.id },
    data: {
      displayName: parsed.data.displayName,
      dailyGoalMinutes: parsed.data.dailyGoalMinutes,
      weeklyDsaTarget: parsed.data.weeklyDsaTarget,
      targetDate: parsed.data.targetDate ? new Date(parsed.data.targetDate) : null,
      targetTitle: parsed.data.targetTitle || null,
      onboardingCompleted: true,
    },
  });

  const existingTracks = await prisma.track.count({ where: { userId: authz.user.id } });
  if (existingTracks === 0) {
    const tracks = parsed.data.startBlank
      ? parsed.data.tracks
      : parsed.data.tracks.length
        ? parsed.data.tracks
        : STARTER_TRACKS;
    for (const [index, track] of tracks.entries()) {
      await prisma.track.create({
        data: {
          userId: authz.user.id,
          name: track.name,
          color: track.color,
          icon: track.icon,
          type: track.type,
          targetHours: track.targetHours ?? 0,
          sortOrder: index,
        },
      });
    }
  }

  if (parsed.data.focusAreas.length) {
    const dsa = await prisma.track.findFirst({ where: { userId: authz.user.id, type: "DSA" } });
    for (const area of parsed.data.focusAreas) {
      if (dsa) {
        await prisma.dsaProblem.create({
          data: {
            userId: authz.user.id,
            trackId: dsa.id,
            title: `Focus: ${area}`,
            pattern: area,
            status: "TODO",
            platform: "CUSTOM",
          },
        });
      }
    }
  }

  return NextResponse.json({ ok: true });
}
