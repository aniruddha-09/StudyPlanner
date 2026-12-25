import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { jsonError, requireUser } from "@/lib/api";
import { trackSchema } from "@/lib/validations";

export async function GET() {
  const authz = await requireUser();
  if ("error" in authz) return authz.error;
  const tracks = await prisma.track.findMany({
    where: { userId: authz.user.id },
    include: { topics: true, sessions: true, problems: true },
    orderBy: { sortOrder: "asc" },
  });
  return NextResponse.json(
    tracks.map((track) => ({
      ...track,
      topicCount: track.type === "DSA" ? track.problems.length : track.topics.length,
      hoursLogged: Number((track.sessions.reduce((sum, s) => sum + s.durationMinutes, 0) / 60).toFixed(1)),
      topics: undefined,
      sessions: undefined,
      problems: undefined,
    })),
  );
}

export async function POST(request: Request) {
  const authz = await requireUser();
  if ("error" in authz) return authz.error;
  const parsed = trackSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("Invalid track payload");
  const count = await prisma.track.count({ where: { userId: authz.user.id } });
  const track = await prisma.track.create({
    data: { ...parsed.data, userId: authz.user.id, sortOrder: count },
  });
  return NextResponse.json(track, { status: 201 });
}
