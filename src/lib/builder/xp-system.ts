/**
 * xp-system.ts
 * ─────────────────────────────────────────────────────────────────────────
 * XP & leveling system for the Eramosa community.
 *
 * Every community action awards XP — submitting a profile, receiving a like,
 * commenting, winning a challenge, earning a badge, voting on a feature, or
 * bookmarking someone's README. XP determines the user's level, which unlocks
 * perks (mentor eligibility, leaderboard eligibility, custom badges, etc.).
 *
 * Storage: localStorage key `eramosa:xp:v1`.
 *
 * Layout:
 *   1. LEVELS array
 *   2. XP_REWARDS table
 *   3. Level calculation helpers (calculateLevel / getLevelInfo /
 *      getNextLevel / getProgress)
 *   4. Zustand store (useXpStore) + history log
 *   5. Hydration hook + formatter
 */
import * as React from 'react'
import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

/* ================================================================
 * 1. LEVELS
 * ================================================================ */

export interface Level {
  name: string
  minXp: number
  emoji: string
  /** Tailwind text-* class for the level accent. */
  color: string
  /** Tailwind ring-* class for the badge ring. */
  ring: string
  /** Tailwind bg-gradient-* class for the badge background. */
  gradient: string
  /** Perks unlocked at this level (cumulative). */
  perks: string[]
}

/**
 * All seven levels, ordered ascending by `minXp`. The progression is
 * intentionally non-linear — early levels come fast, late levels take
 * months of sustained contribution.
 */
export const LEVELS: Level[] = [
  {
    name: 'Novice',
    minXp: 0,
    emoji: '🌱',
    color: 'text-emerald-600 dark:text-emerald-400',
    ring: 'ring-emerald-500/40',
    gradient: 'from-emerald-500/15 to-emerald-500/0',
    perks: [
      'Submit profiles to the gallery',
      'Post comments on the wall',
      'Vote on feature requests',
    ],
  },
  {
    name: 'Contributor',
    minXp: 500,
    emoji: '🧩',
    color: 'text-teal-600 dark:text-teal-400',
    ring: 'ring-teal-500/40',
    gradient: 'from-teal-500/15 to-teal-500/0',
    perks: [
      'All Novice perks',
      'Bookmark profiles',
      'Submit new feature requests',
    ],
  },
  {
    name: 'Builder',
    minXp: 1500,
    emoji: '🛠️',
    color: 'text-cyan-600 dark:text-cyan-400',
    ring: 'ring-cyan-500/40',
    gradient: 'from-cyan-500/15 to-cyan-500/0',
    perks: [
      'All Contributor perks',
      'Custom banner badge',
      'Join community hackathons',
    ],
  },
  {
    name: 'Expert',
    minXp: 3500,
    emoji: '🎯',
    color: 'text-amber-600 dark:text-amber-400',
    ring: 'ring-amber-500/40',
    gradient: 'from-amber-500/15 to-amber-500/0',
    perks: [
      'All Builder perks',
      'Become a mentor',
      'Pin up to 3 profiles',
    ],
  },
  {
    name: 'Master',
    minXp: 7000,
    emoji: '🚀',
    color: 'text-fuchsia-600 dark:text-fuchsia-400',
    ring: 'ring-fuchsia-500/40',
    gradient: 'from-fuchsia-500/15 to-fuchsia-500/0',
    perks: [
      'All Expert perks',
      'Verified badge on profile',
      'Curate community collections',
    ],
  },
  {
    name: 'Legend',
    minXp: 15000,
    emoji: '👑',
    color: 'text-rose-600 dark:text-rose-400',
    ring: 'ring-rose-500/40',
    gradient: 'from-rose-500/15 to-rose-500/0',
    perks: [
      'All Master perks',
      'Hall of Fame eligibility',
      'Beta feature access',
    ],
  },
  {
    name: 'Hall of Fame',
    minXp: 30000,
    emoji: '🌟',
    color: 'text-yellow-600 dark:text-yellow-400',
    ring: 'ring-yellow-500/40',
    gradient: 'from-yellow-500/15 to-yellow-500/0',
    perks: [
      'All Legend perks',
      'Permanent feature spot',
      'Community moderator privileges',
    ],
  },
]

/* ================================================================
 * 2. XP REWARDS
 * ================================================================ */

/**
 * Reasons that map to fixed XP rewards. Use `awardXp(reason)` for any of
 * these. For custom amounts (e.g. a daily challenge with its own
 * `xpReward` field), use `addXp(amount, label)` instead.
 */
export type XpReason =
  | 'profile_submit'
  | 'like_received'
  | 'comment_posted'
  | 'challenge_won'
  | 'badge_earned'
  | 'feature_voted'
  | 'bookmark_added'

export const XP_REWARDS: Record<XpReason, number> = {
  profile_submit: 100,
  like_received: 10,
  comment_posted: 5,
  challenge_won: 500,
  badge_earned: 200,
  feature_voted: 2,
  bookmark_added: 1,
}

/** Human-readable label for each reason (used in the XP history log). */
export const XP_REASON_LABELS: Record<XpReason, string> = {
  profile_submit: 'Submitted a profile',
  like_received: 'Received a like',
  comment_posted: 'Posted a comment',
  challenge_won: 'Won a challenge',
  badge_earned: 'Earned a badge',
  feature_voted: 'Voted on a feature',
  bookmark_added: 'Bookmarked a profile',
}

/* ================================================================
 * 3. LEVEL CALCULATION HELPERS
 * ================================================================ */

/**
 * Returns the index into LEVELS for the given XP total.
 *
 * Pure & deterministic — safe to call during SSR.
 */
export function calculateLevel(xp: number): number {
  const safe = Math.max(0, Math.floor(xp))
  let idx = 0
  for (let i = 0; i < LEVELS.length; i++) {
    if (safe >= LEVELS[i].minXp) idx = i
    else break
  }
  return idx
}

/** Returns the Level object for a given XP total. */
export function getLevelInfo(xp: number): Level {
  return LEVELS[calculateLevel(xp)]
}

/** Returns the next level (or `null` if already at max). */
export function getNextLevel(xp: number): Level | null {
  const idx = calculateLevel(xp)
  return idx < LEVELS.length - 1 ? LEVELS[idx + 1] : null
}

export interface XpProgress {
  /** Zero-based index into LEVELS. */
  levelIndex: number
  level: Level
  next: Level | null
  /** XP accumulated within the current level (0 = just entered). */
  currentLevelXp: number
  /** XP span between current level and next level (0 if maxed). */
  spanXp: number
  /** 0..1 progress within the current level (1 if maxed). */
  progress: number
  /** XP remaining until next level (0 if maxed). */
  remaining: number
  /** Total XP. */
  totalXp: number
}

/**
 * Returns full progress info for a given XP total — used by the badge UI
 * to render the circular gauge and the progress bar.
 */
export function getProgress(xp: number): XpProgress {
  const safe = Math.max(0, Math.floor(xp))
  const levelIndex = calculateLevel(safe)
  const level = LEVELS[levelIndex]
  const next = levelIndex < LEVELS.length - 1 ? LEVELS[levelIndex + 1] : null
  const currentLevelXp = safe - level.minXp
  const spanXp = next ? next.minXp - level.minXp : 0
  const progress = next
    ? Math.min(1, spanXp > 0 ? currentLevelXp / spanXp : 0)
    : 1
  const remaining = next ? Math.max(0, next.minXp - safe) : 0
  return {
    levelIndex,
    level,
    next,
    currentLevelXp,
    spanXp,
    progress,
    remaining,
    totalXp: safe,
  }
}

/* ================================================================
 * 4. XP STORE
 * ================================================================ */

export interface XpEntry {
  id: string
  reason: XpReason | 'custom'
  amount: number
  label: string
  timestamp: number
}

interface XpState {
  xp: number
  history: XpEntry[]
  /** Award XP for a known reason (looks up XP_REWARDS). */
  awardXp: (reason: XpReason, label?: string) => void
  /** Award a custom XP amount with a free-form label. */
  addXp: (amount: number, label: string, reason?: XpReason) => void
  /** Set the XP total directly (used for testing / sync). */
  setXp: (xp: number) => void
  /** Reset XP and history to zero. */
  reset: () => void
}

const uid = () => Math.random().toString(36).slice(2, 11)

export const useXpStore = create<XpState>()(
  persist(
    (set) => ({
      xp: 0,
      history: [],

      awardXp: (reason, label) =>
        set((s) => {
          const amount = XP_REWARDS[reason] ?? 0
          if (amount === 0) return s
          const entry: XpEntry = {
            id: uid(),
            reason,
            amount,
            label: label ?? XP_REASON_LABELS[reason],
            timestamp: Date.now(),
          }
          return {
            xp: s.xp + amount,
            history: [entry, ...s.history].slice(0, 200),
          }
        }),

      addXp: (amount, label, reason) =>
        set((s) => {
          if (amount === 0) return s
          const entry: XpEntry = {
            id: uid(),
            reason: reason ?? 'custom',
            amount,
            label,
            timestamp: Date.now(),
          }
          return {
            xp: Math.max(0, s.xp + amount),
            history: [entry, ...s.history].slice(0, 200),
          }
        }),

      setXp: (xp) => set({ xp: Math.max(0, Math.floor(xp)) }),

      reset: () => set({ xp: 0, history: [] }),
    }),
    {
      name: 'eramosa:xp:v1',
      storage: createJSONStorage(() => localStorage),
      version: 1,
    },
  ),
)

/* ================================================================
 * 5. SELECTOR HOOKS + HYDRATION GUARD + FORMATTER
 * ================================================================ */

/** Convenience selector — current XP total. */
export function useXp(): number {
  return useXpStore((s) => s.xp)
}

/** Convenience selector — derived progress info. */
export function useXpProgress(): XpProgress {
  const xp = useXpStore((s) => s.xp)
  return getProgress(xp)
}

/**
 * Hydration guard — returns `false` on first render (server / pre-mount)
 * and `true` after the store has rehydrated from localStorage. Components
 * that render numbers derived from XP should gate on this to avoid SSR
 * mismatches.
 */
export function useHydratedXp(): boolean {
  const [hydrated, setHydrated] = React.useState(false)
  React.useEffect(() => setHydrated(true), [])
  return hydrated
}

/** Format XP with thousands separators. */
export function formatXp(xp: number): string {
  return new Intl.NumberFormat('en-US').format(Math.max(0, Math.round(xp)))
}
