export type ParsedLog =
  | {
      kind: "dsa";
      action: "solved" | "revised" | "logged";
      title: string;
      difficulty?: "EASY" | "MEDIUM" | "HARD";
      platform?: "LEETCODE" | "CODEFORCES" | "GFG" | "HACKERRANK" | "CUSTOM";
      minutes?: number;
      pattern?: string;
      confidence?: number;
    }
  | {
      kind: "subject";
      action: "studied";
      track: string;
      topic: string;
      minutes?: number;
    };

const PLATFORM_ALIASES: Record<string, "LEETCODE" | "CODEFORCES" | "GFG" | "HACKERRANK" | "CUSTOM"> = {
  lc: "LEETCODE",
  leetcode: "LEETCODE",
  cf: "CODEFORCES",
  codeforces: "CODEFORCES",
  gfg: "GFG",
  hr: "HACKERRANK",
  hackerrank: "HACKERRANK",
};

const PATTERN_ALIASES: Record<string, string> = {
  dp: "Dynamic Programming",
  "dynamic programming": "Dynamic Programming",
  arrays: "Arrays & Hashing",
  hashing: "Arrays & Hashing",
  "two pointers": "Two Pointers",
  "sliding window": "Sliding Window",
  stack: "Stack",
  "binary search": "Binary Search",
  "linked list": "Linked List",
  trees: "Trees",
  graphs: "Graphs",
  greedy: "Greedy",
  backtracking: "Backtracking",
  heap: "Heap / Priority Queue",
  tries: "Tries",
  bits: "Bit Manipulation",
};

function extractMinutes(input: string): { minutes?: number; rest: string } {
  const match = input.match(/\b(\d+)\s*(m|min|mins|minutes)\b/i);
  if (!match) return { rest: input };
  return { minutes: Number(match[1]), rest: input.replace(match[0], " ") };
}

function extractConfidence(input: string): { confidence?: number; rest: string } {
  const match = input.match(/\bconf(?:idence)?\s*([1-5])\b/i);
  if (!match) return { rest: input };
  return { confidence: Number(match[1]), rest: input.replace(match[0], " ") };
}

function extractDifficulty(input: string): { difficulty?: "EASY" | "MEDIUM" | "HARD"; rest: string } {
  const match = input.match(/\b(easy|medium|hard)\b/i);
  if (!match) return { rest: input };
  return {
    difficulty: match[1].toUpperCase() as "EASY" | "MEDIUM" | "HARD",
    rest: input.replace(match[0], " "),
  };
}

function extractPlatform(input: string): {
  platform?: "LEETCODE" | "CODEFORCES" | "GFG" | "HACKERRANK" | "CUSTOM";
  rest: string;
} {
  const tokens = input.split(/\s+/);
  for (const token of tokens) {
    const mapped = PLATFORM_ALIASES[token.toLowerCase()];
    if (mapped) {
      return { platform: mapped, rest: input.replace(new RegExp(`\\b${token}\\b`, "i"), " ") };
    }
  }
  return { rest: input };
}

function extractPattern(input: string): { pattern?: string; rest: string } {
  const lower = input.toLowerCase();
  const keys = Object.keys(PATTERN_ALIASES).sort((a, b) => b.length - a.length);
  for (const key of keys) {
    const re = new RegExp(`\\b${key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
    if (re.test(lower)) {
      return { pattern: PATTERN_ALIASES[key], rest: input.replace(re, " ") };
    }
  }
  return { rest: input };
}

function cleanTitle(input: string): string {
  return input.replace(/\s+/g, " ").trim();
}

export function parseQuickLog(raw: string): ParsedLog | null {
  const input = raw.trim();
  if (!input) return null;

  const studied = input.match(/^studied\s+(.+)$/i);
  if (studied) {
    let rest = studied[1];
    const { minutes, rest: afterMinutes } = extractMinutes(rest);
    rest = afterMinutes;
    const parts = cleanTitle(rest).split(" ");
    if (parts.length < 2) return null;
    // Track names can be multi-word; take first 1-3 words as track heuristically.
    const knownTracks = ["system design", "playwright & sdet", "sdet / qa", "dbms & sql", "os & networking", "cs fundamentals"];
    const lower = cleanTitle(rest).toLowerCase();
    const known = knownTracks.find((name) => lower.startsWith(name));
    if (known) {
      const topic = cleanTitle(rest.slice(known.length));
      if (!topic) return null;
      return { kind: "subject", action: "studied", track: rest.slice(0, known.length).trim(), topic, minutes };
    }
    return {
      kind: "subject",
      action: "studied",
      track: parts[0],
      topic: parts.slice(1).join(" "),
      minutes,
    };
  }

  const actionMatch = input.match(/^(solved|revised|logged)\s+(.+)$/i);
  if (!actionMatch) return null;
  const action = actionMatch[1].toLowerCase() as "solved" | "revised" | "logged";
  let rest = actionMatch[2];
  const minutes = extractMinutes(rest);
  rest = minutes.rest;
  const confidence = extractConfidence(rest);
  rest = confidence.rest;
  const difficulty = extractDifficulty(rest);
  rest = difficulty.rest;
  const platform = extractPlatform(rest);
  rest = platform.rest;
  const pattern = extractPattern(rest);
  rest = pattern.rest;
  const title = cleanTitle(rest);
  if (!title) return null;
  return {
    kind: "dsa",
    action,
    title,
    difficulty: difficulty.difficulty,
    platform: platform.platform,
    minutes: minutes.minutes,
    pattern: pattern.pattern,
    confidence: confidence.confidence,
  };
}
