export const DEMO_EMAIL = "demo@studyplanner.app";
export const DEMO_PASSWORD = "Demo@1234";
export const DEMO_SEED_ID = "demo-user";
export const DEMO_SEED_VERSION = 1;

export const DSA_PATTERNS = [
  "Arrays & Hashing",
  "Two Pointers",
  "Sliding Window",
  "Stack",
  "Binary Search",
  "Linked List",
  "Trees",
  "Graphs",
  "Dynamic Programming",
  "Greedy",
  "Backtracking",
  "Heap / Priority Queue",
  "Tries",
  "Bit Manipulation",
] as const;

export const PLATFORMS = ["LEETCODE", "CODEFORCES", "GFG", "HACKERRANK", "CUSTOM"] as const;
export const DIFFICULTIES = ["EASY", "MEDIUM", "HARD"] as const;
export const PROBLEM_STATUSES = ["TODO", "SOLVED", "NEEDS_REVISION", "MASTERED"] as const;
export const TOPIC_STATUSES = ["NOT_STARTED", "IN_PROGRESS", "REVIEW", "MASTERED"] as const;
export const PRIORITIES = ["LOW", "MEDIUM", "HIGH"] as const;

export const TRACK_COLORS = [
  "#0f766e",
  "#2563eb",
  "#c2410c",
  "#7c3aed",
  "#be123c",
  "#047857",
  "#a16207",
  "#0e7490",
];

export const STARTER_TRACKS = [
  { name: "DSA", color: "#0f766e", icon: "binary", type: "DSA" as const, targetHours: 80 },
  { name: "System Design", color: "#2563eb", icon: "network", type: "SUBJECT" as const, targetHours: 40 },
  { name: "SDET / QA", color: "#c2410c", icon: "flask", type: "SUBJECT" as const, targetHours: 30 },
  { name: "CS Fundamentals", color: "#7c3aed", icon: "cpu", type: "SUBJECT" as const, targetHours: 30 },
];

export const SRS_INTERVAL_DAYS: Record<number, number> = {
  1: 1,
  2: 3,
  3: 7,
  4: 14,
  5: 30,
};
