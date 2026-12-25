import bcrypt from "bcryptjs";
import { PrismaClient, type Difficulty, type Platform, type ProblemStatus, type TopicStatus } from "@prisma/client";
import { ensureDatabaseUrl } from "../lib/env";
import { DEMO_EMAIL, DEMO_PASSWORD, DEMO_SEED_ID, DEMO_SEED_VERSION, DSA_PATTERNS } from "../lib/constants";
import { nextRevisionDate } from "../lib/srs";

ensureDatabaseUrl();

const prisma = new PrismaClient();

function daysFromNow(days: number, hour = 10): Date {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, 0, 0, 0);
  return d;
}

const DSA_BANK: Array<{
  title: string;
  pattern: string;
  difficulty: Difficulty;
  platform: Platform;
  status: ProblemStatus;
  confidence: number;
  minutes: number;
  time: string;
  space: string;
  notes: string;
  url: string;
}> = [
  { title: "Two Sum", pattern: "Arrays & Hashing", difficulty: "EASY", platform: "LEETCODE", status: "MASTERED", confidence: 5, minutes: 18, time: "O(n)", space: "O(n)", notes: "Hash map of complements.", url: "https://leetcode.com/problems/two-sum/" },
  { title: "Group Anagrams", pattern: "Arrays & Hashing", difficulty: "MEDIUM", platform: "LEETCODE", status: "SOLVED", confidence: 4, minutes: 27, time: "O(n k log k)", space: "O(n k)", notes: "Sort characters as the key.", url: "https://leetcode.com/problems/group-anagrams/" },
  { title: "Valid Palindrome", pattern: "Two Pointers", difficulty: "EASY", platform: "LEETCODE", status: "MASTERED", confidence: 5, minutes: 12, time: "O(n)", space: "O(1)", notes: "Skip non-alphanumerics.", url: "https://leetcode.com/problems/valid-palindrome/" },
  { title: "Container With Most Water", pattern: "Two Pointers", difficulty: "MEDIUM", platform: "LEETCODE", status: "NEEDS_REVISION", confidence: 3, minutes: 31, time: "O(n)", space: "O(1)", notes: "Move the shorter wall.", url: "https://leetcode.com/problems/container-with-most-water/" },
  { title: "Longest Substring Without Repeating Characters", pattern: "Sliding Window", difficulty: "MEDIUM", platform: "LEETCODE", status: "SOLVED", confidence: 4, minutes: 29, time: "O(n)", space: "O(k)", notes: "Window with last-seen index.", url: "https://leetcode.com/problems/longest-substring-without-repeating-characters/" },
  { title: "Minimum Window Substring", pattern: "Sliding Window", difficulty: "HARD", platform: "LEETCODE", status: "NEEDS_REVISION", confidence: 2, minutes: 48, time: "O(n)", space: "O(k)", notes: "Need/have counters.", url: "https://leetcode.com/problems/minimum-window-substring/" },
  { title: "Valid Parentheses", pattern: "Stack", difficulty: "EASY", platform: "LEETCODE", status: "MASTERED", confidence: 5, minutes: 10, time: "O(n)", space: "O(n)", notes: "Match closing with stack top.", url: "https://leetcode.com/problems/valid-parentheses/" },
  { title: "Daily Temperatures", pattern: "Stack", difficulty: "MEDIUM", platform: "LEETCODE", status: "SOLVED", confidence: 3, minutes: 26, time: "O(n)", space: "O(n)", notes: "Monotonic decreasing stack.", url: "https://leetcode.com/problems/daily-temperatures/" },
  { title: "Search in Rotated Sorted Array", pattern: "Binary Search", difficulty: "MEDIUM", platform: "LEETCODE", status: "NEEDS_REVISION", confidence: 2, minutes: 34, time: "O(log n)", space: "O(1)", notes: "Identify the sorted half first.", url: "https://leetcode.com/problems/search-in-rotated-sorted-array/" },
  { title: "Find Minimum in Rotated Sorted Array", pattern: "Binary Search", difficulty: "MEDIUM", platform: "LEETCODE", status: "SOLVED", confidence: 4, minutes: 22, time: "O(log n)", space: "O(1)", notes: "Compare mid with right.", url: "https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/" },
  { title: "Reverse Linked List", pattern: "Linked List", difficulty: "EASY", platform: "LEETCODE", status: "MASTERED", confidence: 5, minutes: 14, time: "O(n)", space: "O(1)", notes: "Iterative prev/curr/next.", url: "https://leetcode.com/problems/reverse-linked-list/" },
  { title: "LRU Cache", pattern: "Linked List", difficulty: "MEDIUM", platform: "LEETCODE", status: "NEEDS_REVISION", confidence: 3, minutes: 42, time: "O(1)", space: "O(n)", notes: "Hash map + doubly linked list.", url: "https://leetcode.com/problems/lru-cache/" },
  { title: "Invert Binary Tree", pattern: "Trees", difficulty: "EASY", platform: "LEETCODE", status: "MASTERED", confidence: 5, minutes: 11, time: "O(n)", space: "O(h)", notes: "Swap children recursively.", url: "https://leetcode.com/problems/invert-binary-tree/" },
  { title: "Binary Tree Level Order Traversal", pattern: "Trees", difficulty: "MEDIUM", platform: "LEETCODE", status: "SOLVED", confidence: 4, minutes: 24, time: "O(n)", space: "O(n)", notes: "BFS with queue.", url: "https://leetcode.com/problems/binary-tree-level-order-traversal/" },
  { title: "Course Schedule", pattern: "Graphs", difficulty: "MEDIUM", platform: "LEETCODE", status: "NEEDS_REVISION", confidence: 2, minutes: 39, time: "O(V+E)", space: "O(V+E)", notes: "Kahn topological sort.", url: "https://leetcode.com/problems/course-schedule/" },
  { title: "Number of Islands", pattern: "Graphs", difficulty: "MEDIUM", platform: "LEETCODE", status: "SOLVED", confidence: 4, minutes: 21, time: "O(mn)", space: "O(mn)", notes: "DFS flood fill.", url: "https://leetcode.com/problems/number-of-islands/" },
  { title: "Climbing Stairs", pattern: "Dynamic Programming", difficulty: "EASY", platform: "LEETCODE", status: "MASTERED", confidence: 5, minutes: 9, time: "O(n)", space: "O(1)", notes: "Fibonacci recurrence.", url: "https://leetcode.com/problems/climbing-stairs/" },
  { title: "House Robber", pattern: "Dynamic Programming", difficulty: "MEDIUM", platform: "LEETCODE", status: "SOLVED", confidence: 4, minutes: 25, time: "O(n)", space: "O(1)", notes: "Take or skip.", url: "https://leetcode.com/problems/house-robber/" },
  { title: "Coin Change", pattern: "Dynamic Programming", difficulty: "MEDIUM", platform: "LEETCODE", status: "NEEDS_REVISION", confidence: 2, minutes: 37, time: "O(n * amount)", space: "O(amount)", notes: "Unbounded knapsack.", url: "https://leetcode.com/problems/coin-change/" },
  { title: "Jump Game", pattern: "Greedy", difficulty: "MEDIUM", platform: "LEETCODE", status: "SOLVED", confidence: 4, minutes: 19, time: "O(n)", space: "O(1)", notes: "Track farthest reach.", url: "https://leetcode.com/problems/jump-game/" },
  { title: "Subsets", pattern: "Backtracking", difficulty: "MEDIUM", platform: "LEETCODE", status: "SOLVED", confidence: 3, minutes: 28, time: "O(n 2^n)", space: "O(n)", notes: "Include/exclude recursion.", url: "https://leetcode.com/problems/subsets/" },
  { title: "Kth Largest Element in an Array", pattern: "Heap / Priority Queue", difficulty: "MEDIUM", platform: "LEETCODE", status: "TODO", confidence: 1, minutes: 0, time: "", space: "", notes: "", url: "https://leetcode.com/problems/kth-largest-element-in-an-array/" },
  { title: "Implement Trie", pattern: "Tries", difficulty: "MEDIUM", platform: "LEETCODE", status: "TODO", confidence: 1, minutes: 0, time: "", space: "", notes: "", url: "https://leetcode.com/problems/implement-trie-prefix-tree/" },
  { title: "Single Number", pattern: "Bit Manipulation", difficulty: "EASY", platform: "LEETCODE", status: "SOLVED", confidence: 4, minutes: 8, time: "O(n)", space: "O(1)", notes: "XOR cancels pairs.", url: "https://leetcode.com/problems/single-number/" },
  { title: "Merge Intervals", pattern: "Arrays & Hashing", difficulty: "MEDIUM", platform: "LEETCODE", status: "NEEDS_REVISION", confidence: 3, minutes: 23, time: "O(n log n)", space: "O(n)", notes: "Sort by start, merge overlaps.", url: "https://leetcode.com/problems/merge-intervals/" },
  { title: "Word Ladder", pattern: "Graphs", difficulty: "HARD", platform: "LEETCODE", status: "TODO", confidence: 1, minutes: 0, time: "", space: "", notes: "", url: "https://leetcode.com/problems/word-ladder/" },
  { title: "Median of Two Sorted Arrays", pattern: "Binary Search", difficulty: "HARD", platform: "LEETCODE", status: "TODO", confidence: 1, minutes: 0, time: "", space: "", notes: "", url: "https://leetcode.com/problems/median-of-two-sorted-arrays/" },
  { title: "Next Greater Element", pattern: "Stack", difficulty: "EASY", platform: "GFG", status: "SOLVED", confidence: 4, minutes: 16, time: "O(n)", space: "O(n)", notes: "Monotonic stack.", url: "https://www.geeksforgeeks.org/next-greater-element/" },
];

const SUBJECT_TOPICS: Record<string, Array<{ title: string; status: TopicStatus; confidence: number; priority: "LOW" | "MEDIUM" | "HIGH"; hours: number; notes: string }>> = {
  "System Design": [
    { title: "Load balancing strategies", status: "MASTERED", confidence: 4, priority: "HIGH", hours: 3.5, notes: "L4 vs L7, health checks, sticky sessions." },
    { title: "Caching patterns", status: "REVIEW", confidence: 3, priority: "HIGH", hours: 2.5, notes: "Cache-aside vs write-through." },
    { title: "Rate limiting", status: "IN_PROGRESS", confidence: 3, priority: "MEDIUM", hours: 1.5, notes: "Token bucket vs sliding window." },
    { title: "News feed fanout", status: "NOT_STARTED", confidence: 1, priority: "MEDIUM", hours: 0, notes: "" },
  ],
  "Playwright & SDET": [
    { title: "Locator strategy and auto-waiting", status: "MASTERED", confidence: 5, priority: "HIGH", hours: 4, notes: "Prefer role locators." },
    { title: "Fixtures and test isolation", status: "REVIEW", confidence: 3, priority: "HIGH", hours: 2, notes: "storageState for auth." },
    { title: "API mocking and HAR replay", status: "IN_PROGRESS", confidence: 2, priority: "MEDIUM", hours: 1.5, notes: "page.route for flake control." },
    { title: "CI sharding and retries", status: "NOT_STARTED", confidence: 1, priority: "MEDIUM", hours: 0, notes: "" },
  ],
  "DBMS & SQL": [
    { title: "Indexes and query plans", status: "REVIEW", confidence: 3, priority: "HIGH", hours: 3, notes: "EXPLAIN ANALYZE on joins." },
    { title: "Transactions and isolation", status: "IN_PROGRESS", confidence: 3, priority: "HIGH", hours: 2, notes: "Phantom reads vs RR." },
    { title: "Normalization vs denormalization", status: "MASTERED", confidence: 4, priority: "MEDIUM", hours: 1.5, notes: "" },
  ],
  "OS & Networking": [
    { title: "Processes, threads, and scheduling", status: "IN_PROGRESS", confidence: 3, priority: "MEDIUM", hours: 2, notes: "" },
    { title: "TCP handshake and congestion", status: "REVIEW", confidence: 2, priority: "HIGH", hours: 1.5, notes: "Need another pass on slow start." },
    { title: "HTTP caching headers", status: "NOT_STARTED", confidence: 1, priority: "LOW", hours: 0, notes: "" },
  ],
};

async function seedDemo() {
  const existingMeta = await prisma.seedMeta.findUnique({ where: { id: DEMO_SEED_ID } });
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  const user = await prisma.user.upsert({
    where: { email: DEMO_EMAIL },
    update: {
      passwordHash,
      displayName: "Demo Learner",
      dailyGoalMinutes: 120,
      weeklyDsaTarget: 10,
      targetDate: daysFromNow(46),
      targetTitle: "SDE interview loop",
      onboardingCompleted: true,
      theme: "SYSTEM",
    },
    create: {
      email: DEMO_EMAIL,
      passwordHash,
      displayName: "Demo Learner",
      dailyGoalMinutes: 120,
      weeklyDsaTarget: 10,
      targetDate: daysFromNow(46),
      targetTitle: "SDE interview loop",
      onboardingCompleted: true,
      theme: "SYSTEM",
    },
  });

  if (existingMeta && existingMeta.version >= DEMO_SEED_VERSION) {
    return;
  }

  await prisma.revisionLog.deleteMany({ where: { userId: user.id } });
  await prisma.studySession.deleteMany({ where: { userId: user.id } });
  await prisma.dsaProblem.deleteMany({ where: { userId: user.id } });
  await prisma.topic.deleteMany({ where: { userId: user.id } });
  await prisma.customPattern.deleteMany({ where: { userId: user.id } });
  await prisma.track.deleteMany({ where: { userId: user.id } });

  const tracks = await Promise.all(
    [
      { name: "DSA", color: "#0f766e", icon: "binary", type: "DSA" as const, targetHours: 80, sortOrder: 0 },
      { name: "System Design", color: "#2563eb", icon: "network", type: "SUBJECT" as const, targetHours: 40, sortOrder: 1 },
      { name: "Playwright & SDET", color: "#c2410c", icon: "flask", type: "SUBJECT" as const, targetHours: 30, sortOrder: 2 },
      { name: "DBMS & SQL", color: "#7c3aed", icon: "database", type: "SUBJECT" as const, targetHours: 24, sortOrder: 3 },
      { name: "OS & Networking", color: "#0e7490", icon: "cpu", type: "SUBJECT" as const, targetHours: 24, sortOrder: 4 },
    ].map((track) => prisma.track.create({ data: { ...track, userId: user.id } })),
  );

  const dsaTrack = tracks[0];
  const createdProblems = [];
  for (const [index, item] of DSA_BANK.entries()) {
    const solved = item.status !== "TODO";
    const solvedAt = solved ? daysFromNow(-((index * 2) % 54) - 1, 18) : null;
    let nextRevisionAt: Date | null = null;
    if (solved) {
      if (item.status === "NEEDS_REVISION" && index % 3 === 0) nextRevisionAt = daysFromNow(-2, 9);
      else if (item.status === "NEEDS_REVISION") nextRevisionAt = daysFromNow(0, 9);
      else if (item.confidence >= 4) nextRevisionAt = daysFromNow(3 + (index % 5), 9);
      else nextRevisionAt = nextRevisionDate(item.confidence, daysFromNow(-1));
    }
    const problem = await prisma.dsaProblem.create({
      data: {
        userId: user.id,
        trackId: dsaTrack.id,
        title: item.title,
        platform: item.platform,
        url: item.url,
        difficulty: item.difficulty,
        pattern: item.pattern,
        status: item.status,
        confidence: item.confidence,
        timeTakenMinutes: item.minutes || null,
        timeComplexity: item.time || null,
        spaceComplexity: item.space || null,
        notes: item.notes || null,
        solvedAt,
        nextRevisionAt,
        lastRevisedAt: solved ? daysFromNow(-((index % 9) + 1), 19) : null,
        revisionCount: solved ? 1 + (index % 3) : 0,
      },
    });
    createdProblems.push(problem);
  }

  for (const track of tracks.filter((t) => t.type === "SUBJECT")) {
    const topics = SUBJECT_TOPICS[track.name] ?? [];
    for (const [index, topic] of topics.entries()) {
      const nextRevisionAt =
        topic.status === "REVIEW" || topic.status === "MASTERED"
          ? index === 0
            ? daysFromNow(-1, 9)
            : daysFromNow(index + 1, 9)
          : topic.status === "IN_PROGRESS"
            ? daysFromNow(2, 9)
            : null;
      await prisma.topic.create({
        data: {
          userId: user.id,
          trackId: track.id,
          title: topic.title,
          status: topic.status,
          confidence: topic.confidence,
          priority: topic.priority,
          hoursLogged: topic.hours,
          notes: topic.notes,
          resourceLinks: [{ label: "Notes", url: "https://example.com/notes" }],
          nextRevisionAt,
          lastRevisedAt: topic.status === "NOT_STARTED" ? null : daysFromNow(-4, 20),
          revisionCount: topic.status === "NOT_STARTED" ? 0 : 1,
          sortOrder: index,
        },
      });
    }
  }

  const topics = await prisma.topic.findMany({ where: { userId: user.id } });

  for (let day = 55; day >= 0; day--) {
    const weekday = daysFromNow(-day).getDay();
    if (weekday === 0 && day % 3 !== 0) continue;
    const blocks = weekday === 6 ? 1 : 1 + (day % 3 === 0 ? 1 : 0);
    for (let b = 0; b < blocks; b++) {
      const track = tracks[(day + b) % tracks.length];
      const duration = 25 + ((day + b) % 5) * 10;
      const startedAt = daysFromNow(-day, 8 + b * 3);
      const endedAt = new Date(startedAt.getTime() + duration * 60000);
      const problem = track.type === "DSA" ? createdProblems[(day + b) % createdProblems.length] : null;
      const topic = track.type === "SUBJECT" ? topics.find((t) => t.trackId === track.id) : null;
      await prisma.studySession.create({
        data: {
          userId: user.id,
          trackId: track.id,
          dsaProblemId: problem?.id,
          topicId: topic?.id,
          mode: b === 0 ? "POMODORO" : "MANUAL",
          durationMinutes: duration,
          startedAt,
          endedAt,
          notes: b === 0 ? "Focused block" : "Evening review",
        },
      });
    }
  }

  const reviseProblems = createdProblems.filter((p) => p.status === "NEEDS_REVISION").slice(0, 6);
  for (const [index, problem] of reviseProblems.entries()) {
    const revisedAt = daysFromNow(-(index + 2), 21);
    await prisma.revisionLog.create({
      data: {
        userId: user.id,
        itemType: "DSA",
        itemId: problem.id,
        title: problem.title,
        confidence: problem.confidence,
        note: "Revisited the approach from notes.",
        revisedAt,
        nextDueAt: problem.nextRevisionAt ?? nextRevisionDate(problem.confidence, revisedAt),
        onTime: index % 4 !== 0,
      },
    });
  }

  await prisma.customPattern.create({ data: { userId: user.id, name: "Intervals" } });

  await prisma.seedMeta.upsert({
    where: { id: DEMO_SEED_ID },
    update: { version: DEMO_SEED_VERSION, appliedAt: new Date() },
    create: { id: DEMO_SEED_ID, version: DEMO_SEED_VERSION },
  });
}

async function main() {
  await seedDemo();
  console.log(`Demo seed ready for ${DEMO_EMAIL} (v${DEMO_SEED_VERSION}). Patterns: ${DSA_PATTERNS.length}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
