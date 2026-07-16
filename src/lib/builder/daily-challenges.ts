/**
 * daily-challenges.ts
 * ─────────────────────────────────────────────────────────────────────────
 * Daily challenge generator + completion tracker.
 *
 * Every UTC day, the community gets a fresh deterministic challenge (same
 * for everyone on the same date). Completing it awards the challenge's
 * `xpReward` via the XP store and updates the user's streak.
 *
 * Storage: localStorage key `eramosa:daily-challenges:v1`.
 *
 * Layout:
 *   1. Types
 *   2. Deterministic PRNG + date seeding (mulberry32)
 *   3. Challenge template pools (moods, addons, banner styles, tech sets)
 *   4. Challenge generator (generateChallenge)
 *   5. Zustand store (useDailyChallenges) — completion + streak tracking
 *   6. Public helpers (getTodayChallenge / getPastChallenges / hooks)
 */
import * as React from 'react'
import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { useXpStore } from './xp-system'

/* ================================================================
 * 1. TYPES
 * ================================================================ */

export type ChallengeDifficulty = 'easy' | 'medium' | 'hard'

export type ChallengeType =
  | 'use_mood'
  | 'health_score'
  | 'use_techs'
  | 'enable_addon'
  | 'banner_style'

export interface DailyChallenge {
  id: string
  /** UTC date key, YYYY-MM-DD. */
  date: string
  type: ChallengeType
  title: string
  description: string
  xpReward: number
  difficulty: ChallengeDifficulty
  /** Optional payload (e.g. moodId, addonKey, styleId, techs). */
  payload?: Record<string, string | number>
}

/* ================================================================
 * 2. DETERMINISTIC PRNG + DATE SEEDING
 * ================================================================ */

/**
 * mulberry32 — a tiny, fast, deterministic PRNG. Given the same seed, it
 * produces the same sequence of floats in [0, 1). We seed it with a hash
 * of the UTC date so the whole community sees the same challenge per day.
 */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Hash a UTC date into a 32-bit seed. */
function dateSeed(date: Date): number {
  const y = date.getUTCFullYear()
  const m = date.getUTCMonth() + 1
  const d = date.getUTCDate()
  return (y * 10000 + m * 100 + d) ^ 0x9e3779b9
}

/** Returns YYYY-MM-DD for a UTC date. */
export function toUtcDateKey(date: Date): string {
  const y = date.getUTCFullYear()
  const m = String(date.getUTCMonth() + 1).padStart(2, '0')
  const d = String(date.getUTCDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/** Pick a deterministic element from a readonly array. */
function pick<T>(rng: () => number, arr: readonly T[]): T {
  return arr[Math.floor(rng() * arr.length) % arr.length]
}

/* ================================================================
 * 3. CHALLENGE TEMPLATE POOLS
 * ================================================================ */

const MOOD_OPTIONS = [
  { id: 'cozy', name: 'Cozy', emoji: '☕' },
  { id: 'cyberpunk', name: 'Cyberpunk', emoji: '🌃' },
  { id: 'ocean', name: 'Ocean', emoji: '🌊' },
  { id: 'sunset', name: 'Sunset', emoji: '🌅' },
  { id: 'forest', name: 'Forest', emoji: '🌲' },
  { id: 'candy', name: 'Cotton Candy', emoji: '🍬' },
  { id: 'lavender', name: 'Lavender', emoji: '💜' },
  { id: 'volcano', name: 'Volcano', emoji: '🌋' },
  { id: 'arctic', name: 'Arctic', emoji: '❄️' },
  { id: 'neon-lime', name: 'Neon Lime', emoji: '💚' },
] as const

const ADDON_OPTIONS = [
  { key: 'stats', name: 'Stats Card', emoji: '📊' },
  { key: 'typing', name: 'Typing SVG', emoji: '⌨️' },
  { key: 'snake', name: 'Snake Animation', emoji: '🐍' },
  { key: 'trophy', name: 'Trophy Shelf', emoji: '🏆' },
  { key: 'quote', name: 'Quote Widget', emoji: '💬' },
  { key: 'banner', name: 'Custom Banner', emoji: '🎨' },
  { key: 'projects', name: 'Featured Projects', emoji: '📁' },
  { key: 'chart', name: 'Activity Chart', emoji: '📈' },
] as const

const BANNER_STYLES = [
  { id: 'minimal', name: 'Minimal', emoji: '⚪' },
  { id: 'gradient', name: 'Gradient', emoji: '🌈' },
  { id: 'retro', name: 'Retro', emoji: '📼' },
  { id: 'cyberpunk', name: 'Cyberpunk', emoji: '🌃' },
  { id: 'handwritten', name: 'Handwritten', emoji: '✍️' },
  { id: 'neon', name: 'Neon Glow', emoji: '💡' },
] as const

const TECH_SETS: { techs: string[]; label: string }[] = [
  { techs: ['TypeScript', 'Next.js', 'Prisma'], label: 'a TypeScript web stack' },
  { techs: ['Python', 'PyTorch', 'FastAPI'], label: 'a Python ML stack' },
  { techs: ['Rust', 'WebAssembly', 'Tokio'], label: 'a Rust systems stack' },
  { techs: ['Go', 'gRPC', 'Kafka'], label: 'a Go backend stack' },
  { techs: ['React', 'Tailwind', 'Framer Motion'], label: 'a React frontend stack' },
  { techs: ['Swift', 'SwiftUI', 'Combine'], label: 'a Swift mobile stack' },
]

const HEALTH_TARGETS = [70, 80, 85, 90] as const

/* ================================================================
 * 4. CHALLENGE GENERATOR
 * ================================================================ */

/**
 * Generate a deterministic challenge for the given UTC date.
 *
 * The challenge type, options, and rewards are all derived from a PRNG
 * seeded with the date — so every visitor on the same UTC day sees the
 * exact same challenge.
 */
export function generateChallenge(date: Date): DailyChallenge {
  const rng = mulberry32(dateSeed(date))
  const dateKey = toUtcDateKey(date)
  const type = pick(rng, [
    'use_mood',
    'health_score',
    'use_techs',
    'enable_addon',
    'banner_style',
  ] as const)

  switch (type) {
    case 'use_mood': {
      const mood = pick(rng, MOOD_OPTIONS)
      return {
        id: `mood-${dateKey}`,
        date: dateKey,
        type: 'use_mood',
        title: `Apply the ${mood.emoji} ${mood.name} mood`,
        description: `Switch your README mood to "${mood.name}" in the Mood Picker. Moods recolor the entire preview — give it a fresh coat of paint today.`,
        xpReward: 75,
        difficulty: 'easy',
        payload: { moodId: mood.id },
      }
    }
    case 'health_score': {
      const target = pick(rng, HEALTH_TARGETS)
      return {
        id: `health-${dateKey}`,
        date: dateKey,
        type: 'health_score',
        title: `Reach a health score of ${target}+`,
        description: `Open the README Health Check panel and tune your README until the score hits ${target} or above. Address red flags, add missing sections, and tighten your bio.`,
        xpReward: target >= 90 ? 150 : target >= 80 ? 120 : 100,
        difficulty: target >= 90 ? 'hard' : target >= 80 ? 'medium' : 'easy',
        payload: { target },
      }
    }
    case 'use_techs': {
      const set = pick(rng, TECH_SETS)
      const n = Math.floor(rng() * 3) + 3 // 3..5
      return {
        id: `techs-${dateKey}`,
        date: dateKey,
        type: 'use_techs',
        title: `Add ${n} techs from ${set.label}`,
        description: `Populate your tech stack with at least ${n} entries from: ${set.techs.join(', ')}. The Stack step has all of these in the picker.`,
        xpReward: 100,
        difficulty: 'medium',
        payload: { count: n, techs: set.techs.join(',') },
      }
    }
    case 'enable_addon': {
      const addon = pick(rng, ADDON_OPTIONS)
      return {
        id: `addon-${dateKey}`,
        date: dateKey,
        type: 'enable_addon',
        title: `Enable the ${addon.emoji} ${addon.name} add-on`,
        description: `Head to the Add-ons step and turn on "${addon.name}". Each add-on enriches your README — try at least one new one today.`,
        xpReward: 80,
        difficulty: 'easy',
        payload: { addonKey: addon.key },
      }
    }
    case 'banner_style': {
      const style = pick(rng, BANNER_STYLES)
      return {
        id: `banner-${dateKey}`,
        date: dateKey,
        type: 'banner_style',
        title: `Create a ${style.emoji} ${style.name} banner`,
        description: `Open the Banner Generator and craft a "${style.name}"-style banner — pick colors, fonts, and patterns that match the vibe. Save it to your README.`,
        xpReward: 125,
        difficulty: 'medium',
        payload: { styleId: style.id },
      }
    }
  }
}

/* ================================================================
 * 5. STORE
 * ================================================================ */

interface DailyChallengeState {
  /** Map of challengeId -> ISO timestamp when completed. */
  completed: Record<string, string>
  /** Current consecutive-day streak (≥1 completion per UTC day). */
  streak: number
  /** Best streak ever recorded. */
  longestStreak: number
  /** UTC date key of the most recent completion. */
  lastCompletedDate: string | null
  /** Mark a challenge as complete, award XP, update streak. No-op if already done. */
  markCompleted: (challenge: DailyChallenge) => void
  /** Check if a challenge is completed (pure read). */
  isCompleted: (challengeId: string) => boolean
  /** Reset all completion + streak data. */
  reset: () => void
}

export const useDailyChallenges = create<DailyChallengeState>()(
  persist(
    (set, get) => ({
      completed: {},
      streak: 0,
      longestStreak: 0,
      lastCompletedDate: null,

      markCompleted: (challenge) => {
        // Avoid double-completion.
        if (get().completed[challenge.id]) return

        // Award XP via the XP store (cross-store call).
        useXpStore.getState().addXp(
          challenge.xpReward,
          `Daily challenge: ${challenge.title}`,
          'challenge_won',
        )

        // Update streak. A streak continues if the last completion was
        // exactly 1 UTC day ago; otherwise it resets to 1.
        const today = toUtcDateKey(new Date())
        const last = get().lastCompletedDate
        let newStreak = 1
        if (last) {
          const lastMs = Date.parse(last + 'T00:00:00Z')
          const diffDays = Math.round((Date.now() - lastMs) / 86400000)
          if (diffDays === 1) newStreak = get().streak + 1
          else if (diffDays === 0) newStreak = Math.max(1, get().streak)
          else newStreak = 1
        }

        set((s) => ({
          completed: { ...s.completed, [challenge.id]: new Date().toISOString() },
          streak: newStreak,
          longestStreak: Math.max(s.longestStreak, newStreak),
          lastCompletedDate: today,
        }))
      },

      isCompleted: (challengeId) => !!get().completed[challengeId],

      reset: () =>
        set({ completed: {}, streak: 0, longestStreak: 0, lastCompletedDate: null }),
    }),
    {
      name: 'eramosa:daily-challenges:v1',
      storage: createJSONStorage(() => localStorage),
      version: 1,
    },
  ),
)

/* ================================================================
 * 6. PUBLIC HELPERS
 * ================================================================ */

/** Today's challenge (UTC). Pure — safe in SSR / render. */
export function getTodayChallenge(): DailyChallenge {
  return generateChallenge(new Date())
}

/**
 * Past N days' challenges (today not included), newest first.
 * Pure — safe in SSR / render.
 */
export function getPastChallenges(days = 14): DailyChallenge[] {
  const out: DailyChallenge[] = []
  const now = Date.now()
  for (let i = 1; i <= days; i++) {
    out.push(generateChallenge(new Date(now - i * 86400000)))
  }
  return out
}

/** Reactive selector: is a given challenge completed? */
export function useIsCompleted(challengeId: string): boolean {
  return useDailyChallenges((s) => !!s.completed[challengeId])
}

/** Hydration guard for SSR-safe rendering. */
export function useHydratedDailyChallenges(): boolean {
  const [h, setH] = React.useState(false)
  React.useEffect(() => setH(true), [])
  return h
}
