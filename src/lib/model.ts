/**
 * Learner data model. Persisted through a storage adapter (see lib/storage.ts).
 * Stored as one JSON document per user in Firestore (learners/{uid}).
 */
import type { GrammarTag, Locale, NativeLanguage, Skill } from "@/content/types";
import type { SrsCard } from "./fsrs";

export type ThemePref = "light" | "dark" | "system";

export interface Prefs {
  locale: Locale;
  theme: ThemePref;
}

export interface Account {
  id: string;
  name: string;
  email?: string;
  passHash?: string;
  salt?: string;
  guest: boolean;
  /** Firebase account: progress is synced to the cloud. */
  cloud?: boolean;
  createdAt: number;
}

export interface DayStat {
  xp: number;
  seconds: number;
  lessons: number;
  reviews: number;
  speaking: number;
  scenarios: number;
  correct: number;
  total: number;
}

export interface LessonProgress {
  completed: boolean;
  best: number; // 0..1 first-try accuracy
  attempts: number;
  completedAt?: number;
  perfect?: boolean;
}

export interface TestResult {
  best: number;
  last: number;
  passed: boolean;
  attempts: number;
  at: number;
}

export interface Mistake {
  exId: string;
  source: string; // lesson / test / grammar id
  skill: Skill;
  tag?: GrammarTag;
  at: number;
}

export interface Stat {
  c: number;
  t: number;
}

export interface UserData {
  /** Last local change (ms). Decides which copy wins when syncing devices. */
  updatedAt?: number;
  profile: {
    name: string;
    native: NativeLanguage;
    reason: string;
    dailyGoal: number; // XP per day
    onboarded: boolean;
    startedAt: number;
  };
  settings: {
    ttsRate: number;
    voiceURI?: string;
    sfx: boolean;
    /** Sarman speaks Turkish phrases (default on). */
    // Stored names below date from when the cat was called Pamuk: keep them, saved progress uses them.
    pamuk?: boolean;
    /** Volume of sound effects and Sarman, 0–1 (default 1). */
    volume?: number;
    /** How Sarman sounds (default "kitten": like a small child). */
    pamukStyle?: "kitten" | "girl" | "natural";
    /** Sarman's own Turkish voice (default: chosen automatically, different from the lessons'). */
    pamukVoiceURI?: string;
  };
  xp: number;
  days: Record<string, DayStat>;
  streak: { current: number; longest: number; last?: string };
  lessons: Record<string, LessonProgress>;
  tests: Record<string, TestResult>;
  placementUnits: string[];
  scenarios: Record<string, { completed: boolean; roleplays: number; at: number }>;
  srs: Record<string, SrsCard>;
  favorites: string[];
  collections: { id: string; name: string; words: string[] }[];
  skillStats: Partial<Record<Skill, Stat>>;
  tagStats: Partial<Record<GrammarTag, Stat>>;
  mistakes: Mistake[];
  achievements: Record<string, number>;
  challengesClaimed: Record<string, number>;
  grammarPracticed: string[];
  writing: Record<string, { text: string; at: number; score: number }>;
  speakingCount: number;
  reviewsCount: number;
}

export function emptyUserData(name: string): UserData {
  return {
    profile: { name, native: "other", reason: "", dailyGoal: 30, onboarded: false, startedAt: Date.now() },
    settings: { ttsRate: 0.9, sfx: true },
    xp: 0,
    days: {},
    streak: { current: 0, longest: 0 },
    lessons: {},
    tests: {},
    placementUnits: [],
    scenarios: {},
    srs: {},
    favorites: [],
    collections: [],
    skillStats: {},
    tagStats: {},
    mistakes: [],
    achievements: {},
    challengesClaimed: {},
    grammarPracticed: [],
    writing: {},
    speakingCount: 0,
    reviewsCount: 0,
  };
}

export const emptyDay = (): DayStat => ({ xp: 0, seconds: 0, lessons: 0, reviews: 0, speaking: 0, scenarios: 0, correct: 0, total: 0 });
