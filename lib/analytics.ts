import { prisma } from "@/lib/prisma";
import { daysAgo, startOfWeek, toDateKey } from "@/lib/dates";
import { revisionBucket, startOfDay } from "@/lib/srs";
import { safePercent } from "@/lib/utils";

export async function getDashboardData(userId: string) {
  const now = new Date();
  const weekStart = startOfWeek(now);
  const lastWeekStart = daysAgo(7, weekStart);
  const heatmapStart = daysAgo(83, now);

  const [user, sessions, problems, topics, revisions, tracks] = await Promise.all([
    prisma.user.findUniqueOrThrow({ where: { id: userId } }),
    prisma.studySession.findMany({
      where: { userId, startedAt: { gte: heatmapStart } },
      include: { track: true },
      orderBy: { startedAt: "asc" },
    }),
    prisma.dsaProblem.findMany({ where: { userId } }),
    prisma.topic.findMany({ where: { userId }, include: { track: true } }),
    prisma.revisionLog.findMany({
      where: { userId, revisedAt: { gte: daysAgo(60, now) } },
      orderBy: { revisedAt: "desc" },
    }),
    prisma.track.findMany({ where: { userId }, orderBy: { sortOrder: "asc" } }),
  ]);

  const minutesByDay = new Map<string, number>();
  for (const session of sessions) {
    const key = toDateKey(session.startedAt);
    minutesByDay.set(key, (minutesByDay.get(key) ?? 0) + session.durationMinutes);
  }

  const thisWeekSessions = sessions.filter((s) => s.startedAt >= weekStart);
  const lastWeekSessions = sessions.filter((s) => s.startedAt >= lastWeekStart && s.startedAt < weekStart);
  const studyMinutesThisWeek = thisWeekSessions.reduce((sum, s) => sum + s.durationMinutes, 0);
  const studyMinutesLastWeek = lastWeekSessions.reduce((sum, s) => sum + s.durationMinutes, 0);

  const solved = problems.filter((p) => p.status === "SOLVED" || p.status === "MASTERED" || p.status === "NEEDS_REVISION");
  const solvedThisWeek = solved.filter((p) => (p.solvedAt ?? p.updatedAt) >= weekStart).length;
  const solvedLastWeek = solved.filter((p) => {
    const at = p.solvedAt ?? p.updatedAt;
    return at >= lastWeekStart && at < weekStart;
  }).length;

  const dueItems = [
    ...problems
      .filter((p) => p.nextRevisionAt)
      .map((p) => ({ due: p.nextRevisionAt as Date })),
    ...topics
      .filter((t) => t.nextRevisionAt)
      .map((t) => ({ due: t.nextRevisionAt as Date })),
  ];
  const overdue = dueItems.filter((item) => revisionBucket(item.due, now) === "overdue").length;
  const dueToday = dueItems.filter((item) => revisionBucket(item.due, now) === "today").length;

  const onTime = revisions.filter((r) => r.onTime).length;
  const revisionHealth = revisions.length ? safePercent(onTime, revisions.length) : 100;

  const streak = computeStreak(minutesByDay, now);
  const lastWeekStreak = computeStreak(minutesByDay, daysAgo(7, now));

  const heatmap = [];
  for (let i = 83; i >= 0; i--) {
    const day = daysAgo(i, now);
    const key = toDateKey(day);
    const minutes = minutesByDay.get(key) ?? 0;
    heatmap.push({ date: key, minutes, weekday: day.getDay(), intensity: intensityForMinutes(minutes) });
  }

  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const day = new Date(weekStart);
    day.setDate(weekStart.getDate() + i);
    return day;
  });

  const weeklyByTrack = weekDays.map((day) => {
    const key = toDateKey(day);
    const row: Record<string, string | number> = {
      day: day.toLocaleDateString("en-US", { weekday: "short" }),
    };
    for (const track of tracks) {
      row[track.name] = thisWeekSessions
        .filter((s) => toDateKey(s.startedAt) === key && s.trackId === track.id)
        .reduce((sum, s) => sum + s.durationMinutes, 0);
    }
    const untracked = thisWeekSessions
      .filter((s) => toDateKey(s.startedAt) === key && !s.trackId)
      .reduce((sum, s) => sum + s.durationMinutes, 0);
    if (untracked) row.Other = untracked;
    return row;
  });

  const sparkStudy = weekDays.map((day) => minutesByDay.get(toDateKey(day)) ?? 0);
  const sparkSolved = weekDays.map((day) => {
    const key = toDateKey(day);
    return solved.filter((p) => toDateKey(p.solvedAt ?? p.updatedAt) === key).length;
  });
  const sparkRevisions = weekDays.map((day) => {
    const key = toDateKey(day);
    const dayLogs = revisions.filter((r) => toDateKey(r.revisedAt) === key);
    return dayLogs.length ? safePercent(dayLogs.filter((r) => r.onTime).length, dayLogs.length) : 100;
  });
  const sparkStreak = weekDays.map((day) => (minutesByDay.get(toDateKey(day)) ? 1 : 0));

  const patternMap = new Map<string, { solved: number; confidenceTotal: number; count: number }>();
  for (const problem of problems) {
    const current = patternMap.get(problem.pattern) ?? { solved: 0, confidenceTotal: 0, count: 0 };
    current.count += 1;
    if (problem.status !== "TODO") {
      current.solved += 1;
      current.confidenceTotal += problem.confidence;
    }
    patternMap.set(problem.pattern, current);
  }
  const patternMastery = [...patternMap.entries()]
    .map(([pattern, stats]) => ({
      pattern,
      solved: stats.solved,
      total: stats.count,
      avgConfidence: stats.solved ? Number((stats.confidenceTotal / stats.solved).toFixed(1)) : 0,
    }))
    .sort((a, b) => a.avgConfidence - b.avgConfidence || a.solved - b.solved);

  const difficulty = [
    { name: "Easy", value: problems.filter((p) => p.difficulty === "EASY" && p.status !== "TODO").length, color: "#0f766e" },
    { name: "Medium", value: problems.filter((p) => p.difficulty === "MEDIUM" && p.status !== "TODO").length, color: "#d97706" },
    { name: "Hard", value: problems.filter((p) => p.difficulty === "HARD" && p.status !== "TODO").length, color: "#be123c" },
  ];

  const countdownDays = user.targetDate
    ? Math.ceil((startOfDay(user.targetDate).getTime() - startOfDay(now).getTime()) / 86400000)
    : null;

  const briefing = buildBriefing({
    dueToday,
    overdue,
    dailyGoal: user.dailyGoalMinutes,
    minutesToday: minutesByDay.get(toDateKey(now)) ?? 0,
    weeklyDsaTarget: user.weeklyDsaTarget,
    solvedThisWeek,
    weakestPattern: patternMastery[0]?.pattern,
    streak,
    tracks,
    sessions: thisWeekSessions,
  });

  return {
    user: {
      displayName: user.displayName,
      dailyGoalMinutes: user.dailyGoalMinutes,
      weeklyDsaTarget: user.weeklyDsaTarget,
      targetDate: user.targetDate,
      targetTitle: user.targetTitle,
    },
    status: {
      dueToday,
      overdue,
      streak,
      countdownDays,
      targetTitle: user.targetTitle,
    },
    kpis: {
      studyMinutesThisWeek,
      studyMinutesLastWeek,
      solvedTotal: solved.length,
      solvedThisWeek,
      solvedLastWeek,
      revisionHealth,
      streak,
      lastWeekStreak,
      sparkStudy,
      sparkSolved,
      sparkRevisions,
      sparkStreak,
    },
    heatmap,
    weeklyByTrack,
    tracks: tracks.map((t) => ({ id: t.id, name: t.name, color: t.color })),
    patternMastery,
    difficulty,
    briefing,
  };
}

function intensityForMinutes(minutes: number): number {
  if (minutes <= 0) return 0;
  if (minutes < 30) return 1;
  if (minutes < 60) return 2;
  if (minutes < 120) return 3;
  return 4;
}

function computeStreak(minutesByDay: Map<string, number>, from: Date): number {
  let streak = 0;
  const cursor = new Date(from);
  cursor.setHours(0, 0, 0, 0);
  if (!(minutesByDay.get(toDateKey(cursor)) ?? 0)) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while ((minutesByDay.get(toDateKey(cursor)) ?? 0) > 0) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function buildBriefing(input: {
  dueToday: number;
  overdue: number;
  dailyGoal: number;
  minutesToday: number;
  weeklyDsaTarget: number;
  solvedThisWeek: number;
  weakestPattern?: string;
  streak: number;
  tracks: { id: string; name: string }[];
  sessions: { trackId: string | null; durationMinutes: number }[];
}) {
  const signals: string[] = [];
  if (input.overdue) signals.push(`${input.overdue} revision${input.overdue === 1 ? "" : "s"} overdue`);
  if (input.dueToday) signals.push(`${input.dueToday} revision${input.dueToday === 1 ? "" : "s"} due today`);
  const remaining = Math.max(0, input.dailyGoal - input.minutesToday);
  signals.push(
    remaining
      ? `${remaining} minutes left to hit today's ${input.dailyGoal}m goal`
      : `Daily goal of ${input.dailyGoal}m is already complete`,
  );
  signals.push(`${input.solvedThisWeek}/${input.weeklyDsaTarget} DSA problems solved this week`);
  if (input.streak) signals.push(`${input.streak}-day study streak`);

  const hoursByTrack = input.tracks.map((track) => ({
    name: track.name,
    minutes: input.sessions.filter((s) => s.trackId === track.id).reduce((sum, s) => sum + s.durationMinutes, 0),
  }));
  const neglected = [...hoursByTrack].sort((a, b) => a.minutes - b.minutes)[0];

  let tip = "Start with a short focus block so the day has a clear first win.";
  if (input.overdue) tip = "Clear overdue revisions first — they compound faster than new problems.";
  else if (input.weakestPattern) tip = `Spend a focused block on ${input.weakestPattern}; it is currently your weakest DSA pattern.`;
  else if (neglected && neglected.minutes === 0) tip = `${neglected.name} has no time this week. A 30-minute session would restore balance.`;

  return { signals: signals.slice(0, 4), tip };
}

export async function getRevisionQueue(userId: string) {
  const now = new Date();
  const [problems, topics] = await Promise.all([
    prisma.dsaProblem.findMany({
      where: { userId, nextRevisionAt: { not: null } },
      orderBy: { nextRevisionAt: "asc" },
    }),
    prisma.topic.findMany({
      where: { userId, nextRevisionAt: { not: null } },
      include: { track: true },
      orderBy: { nextRevisionAt: "asc" },
    }),
  ]);

  const items = [
    ...problems.map((p) => ({
      id: p.id,
      itemType: "DSA" as const,
      title: p.title,
      subtitle: p.pattern,
      confidence: p.confidence,
      due: p.nextRevisionAt as Date,
      bucket: revisionBucket(p.nextRevisionAt, now),
    })),
    ...topics.map((t) => ({
      id: t.id,
      itemType: "TOPIC" as const,
      title: t.title,
      subtitle: t.track.name,
      confidence: t.confidence,
      due: t.nextRevisionAt as Date,
      bucket: revisionBucket(t.nextRevisionAt, now),
    })),
  ].filter((item) => item.bucket);

  return {
    overdue: items.filter((i) => i.bucket === "overdue"),
    today: items.filter((i) => i.bucket === "today"),
    upcoming: items.filter((i) => i.bucket === "upcoming"),
  };
}
