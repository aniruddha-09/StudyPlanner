import { prisma } from "@/lib/prisma";
import { isOnTimeRevision, nextRevisionDate } from "@/lib/srs";

export async function applyRevision(params: {
  userId: string;
  itemType: "DSA" | "TOPIC";
  itemId: string;
  confidence: number;
  note?: string | null;
}) {
  const now = new Date();
  const nextDueAt = nextRevisionDate(params.confidence, now);

  if (params.itemType === "DSA") {
    const problem = await prisma.dsaProblem.findFirst({
      where: { id: params.itemId, userId: params.userId },
    });
    if (!problem) return null;
    const onTime = isOnTimeRevision(problem.nextRevisionAt, now);
    const updated = await prisma.dsaProblem.update({
      where: { id: problem.id },
      data: {
        confidence: params.confidence,
        lastRevisedAt: now,
        nextRevisionAt: nextDueAt,
        revisionCount: { increment: 1 },
        status: params.confidence >= 5 ? "MASTERED" : params.confidence <= 2 ? "NEEDS_REVISION" : "SOLVED",
        notes: params.note ? `${problem.notes ? `${problem.notes}\n\n` : ""}${params.note}` : problem.notes,
      },
    });
    await prisma.revisionLog.create({
      data: {
        userId: params.userId,
        itemType: "DSA",
        itemId: problem.id,
        title: problem.title,
        confidence: params.confidence,
        note: params.note,
        revisedAt: now,
        nextDueAt,
        onTime,
      },
    });
    return updated;
  }

  const topic = await prisma.topic.findFirst({
    where: { id: params.itemId, userId: params.userId },
  });
  if (!topic) return null;
  const onTime = isOnTimeRevision(topic.nextRevisionAt, now);
  const updated = await prisma.topic.update({
    where: { id: topic.id },
    data: {
      confidence: params.confidence,
      lastRevisedAt: now,
      nextRevisionAt: nextDueAt,
      revisionCount: { increment: 1 },
      status: params.confidence >= 5 ? "MASTERED" : params.confidence <= 2 ? "REVIEW" : topic.status === "NOT_STARTED" ? "IN_PROGRESS" : topic.status,
      notes: params.note ? `${topic.notes ? `${topic.notes}\n\n` : ""}${params.note}` : topic.notes,
    },
  });
  await prisma.revisionLog.create({
    data: {
      userId: params.userId,
      itemType: "TOPIC",
      itemId: topic.id,
      title: topic.title,
      confidence: params.confidence,
      note: params.note,
      revisedAt: now,
      nextDueAt,
      onTime,
    },
  });
  return updated;
}

export function scheduleIfSolved(status: string, confidence: number) {
  if (status === "TODO") return { nextRevisionAt: null as Date | null, solvedAt: null as Date | null };
  return {
    nextRevisionAt: nextRevisionDate(confidence),
    solvedAt: new Date(),
  };
}
