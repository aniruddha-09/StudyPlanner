import { z } from "zod";

export const registerSchema = z.object({
  email: z.email(),
  password: z.string().min(8, "Password must be at least 8 characters"),
  displayName: z.string().min(1).max(80),
});

export const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
});

export const problemSchema = z.object({
  title: z.string().min(1).max(200),
  platform: z.enum(["LEETCODE", "CODEFORCES", "GFG", "HACKERRANK", "CUSTOM"]).default("LEETCODE"),
  url: z.string().url().optional().or(z.literal("")),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]).default("MEDIUM"),
  pattern: z.string().min(1).max(80),
  status: z.enum(["TODO", "SOLVED", "NEEDS_REVISION", "MASTERED"]).default("TODO"),
  confidence: z.coerce.number().int().min(1).max(5).default(1),
  timeTakenMinutes: z.coerce.number().int().min(0).max(600).optional().nullable(),
  timeComplexity: z.string().max(40).optional().nullable(),
  spaceComplexity: z.string().max(40).optional().nullable(),
  notes: z.string().max(8000).optional().nullable(),
});

export const trackSchema = z.object({
  name: z.string().min(1).max(80),
  color: z.string().min(4).max(20),
  icon: z.string().min(1).max(40).default("book"),
  type: z.enum(["DSA", "SUBJECT"]).default("SUBJECT"),
  targetHours: z.coerce.number().min(0).max(1000).default(0),
});

export const topicSchema = z.object({
  title: z.string().min(1).max(200),
  status: z.enum(["NOT_STARTED", "IN_PROGRESS", "REVIEW", "MASTERED"]).default("NOT_STARTED"),
  confidence: z.coerce.number().int().min(1).max(5).default(1),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]).default("MEDIUM"),
  resourceLinks: z
    .array(z.object({ label: z.string(), url: z.string() }))
    .optional()
    .default([]),
  notes: z.string().max(8000).optional().nullable(),
  hoursLogged: z.coerce.number().min(0).max(1000).optional(),
});

export const sessionSchema = z.object({
  durationMinutes: z.coerce.number().int().min(1).max(600),
  mode: z.enum(["POMODORO", "MOCK", "MANUAL"]).default("MANUAL"),
  trackId: z.string().optional().nullable(),
  dsaProblemId: z.string().optional().nullable(),
  topicId: z.string().optional().nullable(),
  notes: z.string().max(2000).optional().nullable(),
  startedAt: z.string().optional(),
  endedAt: z.string().optional(),
});

export const revisionSchema = z.object({
  itemType: z.enum(["DSA", "TOPIC"]),
  itemId: z.string().min(1),
  confidence: z.coerce.number().int().min(1).max(5),
  note: z.string().max(2000).optional().nullable(),
});

export const settingsSchema = z.object({
  displayName: z.string().min(1).max(80).optional(),
  email: z.email().optional(),
  currentPassword: z.string().optional(),
  newPassword: z.string().min(8).optional(),
  dailyGoalMinutes: z.coerce.number().int().min(15).max(720).optional(),
  weeklyDsaTarget: z.coerce.number().int().min(1).max(100).optional(),
  targetDate: z.string().nullable().optional(),
  targetTitle: z.string().max(120).nullable().optional(),
  theme: z.enum(["LIGHT", "DARK", "SYSTEM"]).optional(),
});

export const onboardingSchema = z.object({
  displayName: z.string().min(1).max(80),
  dailyGoalMinutes: z.coerce.number().int().min(15).max(720),
  weeklyDsaTarget: z.coerce.number().int().min(1).max(100),
  targetDate: z.string().nullable().optional(),
  targetTitle: z.string().max(120).nullable().optional(),
  startBlank: z.boolean().default(false),
  tracks: z
    .array(
      z.object({
        name: z.string().min(1),
        color: z.string().min(4),
        icon: z.string().min(1),
        type: z.enum(["DSA", "SUBJECT"]),
        targetHours: z.number().optional(),
      }),
    )
    .default([]),
  focusAreas: z.array(z.string()).default([]),
});
