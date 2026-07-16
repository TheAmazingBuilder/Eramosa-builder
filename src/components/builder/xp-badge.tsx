'use client'

/**
 * XpBadge — circular level badge + XP progress bar for the community header.
 *
 * Renders:
 *   • A circular badge with the level emoji and level name underneath.
 *   • A progress bar showing XP within the current level (and remaining).
 *   • A tooltip with total XP, current level, next level, and the perks
 *     unlocked at the current level.
 *
 * Mount anywhere in the community page header. Reads from `useXpStore`.
 *
 * Props:
 *   • `compact` — smaller variant for tight spaces (header bar).
 */
import * as React from 'react'
import { motion } from 'framer-motion'
import { Sparkles, Zap } from 'lucide-react'
import {
  Tooltip, TooltipTrigger, TooltipContent, TooltipProvider,
} from '@/components/ui/tooltip'
import { Progress } from '@/components/ui/progress'
import {
  LEVELS, useXpStore, useXpProgress, useHydratedXp, formatXp,
  type XpProgress,
} from '@/lib/builder/xp-system'
import { cn } from '@/lib/utils'

const CIRC = 2 * Math.PI * 19 // radius=19 in the 44x44 viewBox

export interface XpBadgeProps {
  compact?: boolean
  className?: string
}

export function XpBadge({ compact = false, className }: XpBadgeProps) {
  const hydrated = useHydratedXp()
  const xp = useXpStore((s) => s.xp)
  const progress = useXpProgress()

  // Pre-hydration placeholder (avoids SSR mismatch — server has no XP).
  const displayXp = hydrated ? xp : 0
  const displayProgress: XpProgress = hydrated
    ? progress
    : {
        levelIndex: 0,
        level: LEVELS[0],
        next: LEVELS[1] ?? null,
        currentLevelXp: 0,
        spanXp: LEVELS[1]?.minXp ?? 0,
        progress: 0,
        remaining: LEVELS[1]?.minXp ?? 0,
        totalXp: 0,
      }

  const { level, next, currentLevelXp, spanXp, remaining, levelIndex } = displayProgress
  const pct = Math.round(displayProgress.progress * 100)

  const badgeSize = compact ? 36 : 44

  return (
    <TooltipProvider delayDuration={200}>
      <Tooltip>
        <TooltipTrigger asChild>
          <motion.div
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            role="button"
            tabIndex={0}
            aria-label={`Level ${levelIndex + 1}: ${level.name}, ${formatXp(displayXp)} XP`}
            className={cn(
              'flex cursor-pointer items-center gap-3 rounded-full border border-border bg-card/80 p-1.5 pr-3 backdrop-blur transition',
              'hover:border-primary/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              compact && 'gap-2',
              className,
            )}
          >
            {/* Circular badge */}
            <div className="relative grid shrink-0 place-items-center">
              <svg
                width={badgeSize}
                height={badgeSize}
                viewBox="0 0 44 44"
                className="-rotate-90"
                aria-hidden
              >
                <circle
                  cx="22" cy="22" r="19"
                  fill="none"
                  className="stroke-muted"
                  strokeWidth="3"
                />
                <motion.circle
                  cx="22" cy="22" r="19"
                  fill="none"
                  strokeWidth="3"
                  strokeLinecap="round"
                  className={cn('stroke-primary', level.color)}
                  strokeDasharray={CIRC}
                  initial={{ strokeDashoffset: CIRC }}
                  animate={{ strokeDashoffset: CIRC * (1 - displayProgress.progress) }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                />
              </svg>
              <span
                className={cn('absolute', compact ? 'text-sm' : 'text-base')}
                aria-hidden
              >
                {level.emoji}
              </span>
            </div>

            {/* Text + progress */}
            <div className="flex flex-col gap-0.5">
              <div className="flex items-center gap-1.5">
                <span className={cn('text-xs font-semibold', level.color)}>
                  {level.name}
                </span>
                <span className="rounded-full bg-muted px-1.5 py-0.5 font-mono text-[9px] text-muted-foreground">
                  L{levelIndex + 1}
                </span>
              </div>
              {!compact ? (
                <div className="flex items-center gap-1.5">
                  <Progress value={pct} className="h-1 w-24" />
                  <span className="font-mono text-[9px] text-muted-foreground">
                    {next ? `${formatXp(remaining)} to ${next.name}` : 'MAX'}
                  </span>
                </div>
              ) : (
                <span className="font-mono text-[9px] text-muted-foreground">
                  {formatXp(displayXp)} XP
                </span>
              )}
            </div>
          </motion.div>
        </TooltipTrigger>

        <TooltipContent side="bottom" className="w-64 p-0">
          <div className="space-y-2 p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="text-lg" aria-hidden>{level.emoji}</span>
                <span className={cn('text-sm font-semibold', level.color)}>
                  {level.name}
                </span>
              </div>
              <span className="font-mono text-xs text-muted-foreground">
                {formatXp(displayXp)} XP
              </span>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                <span>
                  {formatXp(currentLevelXp)} / {spanXp > 0 ? formatXp(spanXp) : '∞'}
                </span>
                <span>{pct}%</span>
              </div>
              <Progress value={pct} className="h-1.5" />
            </div>

            {next ? (
              <p className="text-[10px] text-muted-foreground">
                <Zap className="mr-1 inline h-3 w-3 text-primary" aria-hidden />
                {formatXp(remaining)} XP to{' '}
                <span className={cn('font-medium', next.color)}>{next.name}</span>
              </p>
            ) : (
              <p className="flex items-center gap-1 text-[10px] font-medium text-yellow-600 dark:text-yellow-400">
                <Sparkles className="h-3 w-3" aria-hidden /> Max level reached — you&apos;re a legend!
              </p>
            )}

            <div className="border-t border-border pt-2">
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                {level.name} perks
              </p>
              <ul className="space-y-0.5">
                {level.perks.map((perk) => (
                  <li key={perk} className="flex items-start gap-1 text-[10px]">
                    <span className="text-primary" aria-hidden>✓</span>
                    <span>{perk}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

export default XpBadge
