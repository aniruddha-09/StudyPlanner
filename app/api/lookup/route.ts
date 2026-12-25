import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/api";

export async function GET() {
  const authz = await requireUser();
  if ("error" in authz) return authz.error;
  const [problems, topics, tracks] = await Promise.all([
    prisma.dsaProblem.findMany({
      where: { userId: authz.user.id },
      select: { id: true, title: true, trackId: true },
      orderBy: { title: "asc" },
    }),
    prisma.topic.findMany({
      where: { userId: authz.user.id },
      select: { id: true, title: true, trackId: true },
      orderBy: { title: "asc" },
    }),
    prisma.track.findMany({
      where: { userId: authz.user.id },
      select: { id: true, name: true, type: true, color: true },
      orderBy: { sortOrder: "asc" },
    }),
  ]);
  return NextResponse.json({ problems, topics, tracks });
}
