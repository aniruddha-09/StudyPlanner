import { prisma } from "@/lib/prisma";
import { getDashboardData, getRevisionQueue } from "@/lib/analytics";
import { startOfWeek } from "@/lib/dates";
import { formatMinutes } from "@/lib/utils";

export type CoachCard = {
  title: string;
  body: string;
  meta?: string;
};

export type CoachReply = {
  answer: string;
  cards: CoachCard[];
};

export async function askCoach(userId: string, question: string): Promise<CoachReply> {
  const q = question.toLowerCase().trim();
  const dashboard = await getDashboardData(userId);
  const queue = await getRevisionQueue(userId);

  if (!q || /what should i study|study today|plan today/.test(q)) {
    return planToday(userId, dashboard, queue);
  }
  if (/weak|weakest|where am i weak/.test(q)) {
    return weakDsa(dashboard);
  }
  if (/balance|dsa vs|other subjects/.test(q)) {
    return balance(userId);
  }
  if (/on track|weekly goal|pace/.test(q)) {
    return weeklyGoal(dashboard);
  }
  if (/overdue/.test(q)) {
    return {
      answer: queue.overdue.length
        ? `You have ${queue.overdue.length} overdue revision${queue.overdue.length === 1 ? "" : "s"}.`
        : "Nothing is overdue. Nice work staying current.",
      cards: queue.overdue.slice(0, 6).map((item) => ({
        title: item.title,
        body: `${item.subtitle} · confidence ${item.confidence}/5`,
        meta: "Overdue",
      })),
    };
  }
  if (/compare|this week vs last|last week/.test(q)) {
    const studyDelta = dashboard.kpis.studyMinutesThisWeek - dashboard.kpis.studyMinutesLastWeek;
    const solvedDelta = dashboard.kpis.solvedThisWeek - dashboard.kpis.solvedLastWeek;
    return {
      answer: `This week vs last week: study time ${studyDelta >= 0 ? "up" : "down"} ${formatMinutes(Math.abs(studyDelta))}, DSA solves ${solvedDelta >= 0 ? "up" : "down"} ${Math.abs(solvedDelta)}.`,
      cards: [
        {
          title: "Study time",
          body: `${formatMinutes(dashboard.kpis.studyMinutesThisWeek)} this week · ${formatMinutes(dashboard.kpis.studyMinutesLastWeek)} last week`,
        },
        {
          title: "DSA solved",
          body: `${dashboard.kpis.solvedThisWeek} this week · ${dashboard.kpis.solvedLastWeek} last week`,
        },
        {
          title: "Streak",
          body: `${dashboard.kpis.streak} days`,
        },
      ],
    };
  }
  if (/suggest|revise|3 problems/.test(q)) {
    const problems = await prisma.dsaProblem.findMany({
      where: { userId, status: { in: ["NEEDS_REVISION", "SOLVED"] } },
      orderBy: [{ confidence: "asc" }, { nextRevisionAt: "asc" }],
      take: 3,
    });
    return {
      answer: problems.length
        ? "Here are three problems worth revising next."
        : "No solved problems yet. Log a few DSA problems and I can suggest revisions.",
      cards: problems.map((p) => ({
        title: p.title,
        body: `${p.pattern} · ${p.difficulty.toLowerCase()} · confidence ${p.confidence}/5`,
        meta: p.status.replace("_", " "),
      })),
    };
  }

  return planToday(userId, dashboard, queue);
}

async function planToday(
  userId: string,
  dashboard: Awaited<ReturnType<typeof getDashboardData>>,
  queue: Awaited<ReturnType<typeof getRevisionQueue>>,
) {
  const goal = dashboard.user.dailyGoalMinutes;
  const blocks: CoachCard[] = [];
  let remaining = goal;

  const revisionItems = [...queue.overdue, ...queue.today].slice(0, 3);
  for (const item of revisionItems) {
    if (remaining < 15) break;
    const minutes = Math.min(20, remaining);
    blocks.push({
      title: `${minutes}m · Revise ${item.title}`,
      body: `${item.subtitle} · due ${item.bucket}`,
      meta: "Revision",
    });
    remaining -= minutes;
  }

  const weakest = dashboard.patternMastery[0];
  if (weakest && remaining >= 25) {
    const minutes = Math.min(40, remaining);
    blocks.push({
      title: `${minutes}m · DSA ${weakest.pattern}`,
      body: `${weakest.solved} solved · avg confidence ${weakest.avgConfidence || 0}/5`,
      meta: "Weak pattern",
    });
    remaining -= minutes;
  }

  const weekStart = startOfWeek();
  const sessions = await prisma.studySession.findMany({
    where: { userId, startedAt: { gte: weekStart } },
  });
  const tracks = await prisma.track.findMany({ where: { userId, type: "SUBJECT" } });
  const neglected = tracks
    .map((track) => ({
      track,
      minutes: sessions.filter((s) => s.trackId === track.id).reduce((sum, s) => sum + s.durationMinutes, 0),
    }))
    .sort((a, b) => a.minutes - b.minutes)[0];
  if (neglected && remaining >= 20) {
    const minutes = Math.min(30, remaining);
    blocks.push({
      title: `${minutes}m · ${neglected.track.name}`,
      body: `${formatMinutes(neglected.minutes)} logged this week`,
      meta: "Neglected track",
    });
    remaining -= minutes;
  }

  if (!blocks.length) {
    blocks.push({
      title: `${Math.min(25, goal)}m · Starter focus block`,
      body: "Log a problem or topic after the session so tomorrow's plan stays sharp.",
      meta: "Focus",
    });
  }

  return {
    answer: `Here is a ${goal}-minute plan built from your revisions, weak DSA patterns, and track balance.`,
    cards: blocks,
  };
}

function weakDsa(dashboard: Awaited<ReturnType<typeof getDashboardData>>): CoachReply {
  const weakest = dashboard.patternMastery.slice(0, 4);
  return {
    answer: weakest.length
      ? "These patterns have the lowest confidence or the least practice."
      : "No DSA problems logged yet. Add a few and I can rank weak patterns.",
    cards: weakest.map((p) => ({
      title: p.pattern,
      body: `${p.solved}/${p.total} solved · avg confidence ${p.avgConfidence || 0}/5`,
      meta: "DSA pattern",
    })),
  };
}

async function balance(userId: string): Promise<CoachReply> {
  const weekStart = startOfWeek();
  const [tracks, sessions] = await Promise.all([
    prisma.track.findMany({ where: { userId } }),
    prisma.studySession.findMany({ where: { userId, startedAt: { gte: weekStart } } }),
  ]);
  const total = sessions.reduce((sum, s) => sum + s.durationMinutes, 0);
  const cards = tracks.map((track) => {
    const minutes = sessions.filter((s) => s.trackId === track.id).reduce((sum, s) => sum + s.durationMinutes, 0);
    const pct = total ? Math.round((minutes / total) * 100) : 0;
    return { title: track.name, body: `${formatMinutes(minutes)} · ${pct}% of this week`, meta: track.type };
  });
  return {
    answer: total
      ? `You logged ${formatMinutes(total)} this week across ${tracks.length} tracks.`
      : "No sessions logged this week yet.",
    cards,
  };
}

function weeklyGoal(dashboard: Awaited<ReturnType<typeof getDashboardData>>): CoachReply {
  const { solvedThisWeek } = dashboard.kpis;
  const target = dashboard.user.weeklyDsaTarget;
  const remaining = Math.max(0, target - solvedThisWeek);
  return {
    answer:
      remaining === 0
        ? `You already hit the weekly DSA target of ${target}. Streak is ${dashboard.kpis.streak} days.`
        : `${solvedThisWeek}/${target} DSA problems this week. ${remaining} more to stay on pace. Streak is ${dashboard.kpis.streak} days.`,
    cards: [
      { title: "Weekly DSA", body: `${solvedThisWeek} solved · target ${target}` },
      { title: "Study time", body: formatMinutes(dashboard.kpis.studyMinutesThisWeek) },
      { title: "Revision health", body: `${dashboard.kpis.revisionHealth}% on time` },
    ],
  };
}
