'use client'

/**
 * DailyChallengeCard — today's daily challenge + past challenges expandable.
 *
 * Shows the challenge title, description, difficulty badge, XP reward, and a
 * "Mark as complete" button. Completed challenges flip to a "Done" state and
 * award XP via the daily-challenges store (which in turn calls the XP store).
 *
 * A "View past challenges" collapsible lists the last 14 days' challenges with
 * their completion status.
 */
import * as React from 'react'
import { motion } from 'framer-motion'
import {
  Calendar, Check, ChevronDown, Flame, Gift, Lock, Trophy, Zap,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Collapsible, CollapsibleTrigger, CollapsibleContent,
} from '@/components/ui/collapsible'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import {
  useDailyChallenges, getTodayChallenge, getPastChallenges,
  useHydratedDailyChallenges,
  type DailyChallenge, type ChallengeDifficulty,
} from '@/lib/builder/daily-challenges'

const DIFFICULTY_META: Record<
  ChallengeDifficulty,
  { label: string; className: string; dots: number }
> = {
  easy: {
    label: 'Easy',
    className: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
    dots: 1,
  },
  medium: {
    label: 'Medium',
    className: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
    dots: 2,
  },
  hard: {
    label: 'Hard',
    className: 'bg-rose-500/15 text-rose-700 dark:text-rose-300',
    dots: 3,
  },
}

const TYPE_EMOJI: Record<DailyChallenge['type'], string> = {
  use_mood: '🎨',
  health_score: '❤️‍🩹',
  use_techs: '🧱',
  enable_addon: '🧩',
  banner_style: '🖼️',
}

export function DailyChallengeCard() {
  const hydrated = useHydratedDailyChallenges()
  const challenge = React.useMemo(() => getTodayChallenge(), [])
  const completed = useDailyChallenges((s) => !!s.completed[challenge.id])
  const streak = useDailyChallenges((s) => s.streak)
  const longestStreak = useDailyChallenges((s) => s.longestStreak)
  const markCompleted = useDailyChallenges((s) => s.markCompleted)
  const [pastOpen, setPastOpen] = React.useState(false)

  const isDone = hydrated && completed
  const diff = DIFFICULTY_META[challenge.difficulty]

  const handleComplete = () => {
    if (!hydrated || completed) return
    markCompleted(challenge)
    toast.success(`🎯 Daily challenge complete! +${challenge.xpReward} XP`, {
      description: challenge.title,
    })
  }

  return (
    <section
      className="overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-card via-card to-primary/5 shadow-sm"
      aria-label="Today's daily challenge"
    >
      {/* Header strip */}
      <div className="flex items-center justify-between gap-2 border-b border-border bg-primary/5 px-4 py-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-2">
          <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
            <Calendar className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Today&apos;s Challenge
            </p>
            <p className="truncate font-mono text-[10px] text-muted-foreground">
              {new Date(challenge.date + 'T00:00:00Z').toLocaleDateString(undefined, {
                weekday: 'short', month: 'short', day: 'numeric',
              })}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {hydrated && streak > 0 && (
            <Badge className="gap-1 bg-orange-500/15 text-orange-700 dark:text-orange-300">
              <Flame className="h-3 w-3" />
              {streak} day{streak === 1 ? '' : 's'}
            </Badge>
          )}
          <Badge className="gap-1 bg-primary/15 text-primary">
            <Zap className="h-3 w-3" />
            +{challenge.xpReward} XP
          </Badge>
        </div>
      </div>

      {/* Body */}
      <div className="space-y-4 p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <span
            className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-muted text-2xl"
            aria-hidden
          >
            {TYPE_EMOJI[challenge.type]}
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="text-base font-semibold leading-tight">
              {challenge.title}
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {challenge.description}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline" className={cn('gap-1.5', diff.className)}>
            <span className="flex gap-0.5" aria-hidden>
              {Array.from({ length: 3 }).map((_, i) => (
                <span
                  key={i}
                  className={cn(
                    'h-1 w-1 rounded-full',
                    i < diff.dots ? 'bg-current' : 'bg-current/30',
                  )}
                />
              ))}
            </span>
            {diff.label}
          </Badge>
          {hydrated && longestStreak > 0 && (
            <Badge variant="outline" className="gap-1">
              <Trophy className="h-3 w-3 text-amber-500" />
              Best: {longestStreak} days
            </Badge>
          )}
        </div>

        <Button
          onClick={handleComplete}
          disabled={isDone}
          className={cn(
            'w-full gap-2',
            isDone && 'bg-emerald-600 text-white hover:bg-emerald-600',
          )}
        >
          {isDone ? (
            <>
              <Check className="h-4 w-4" />
              Completed — +{challenge.xpReward} XP earned
            </>
          ) : (
            <>
              <Gift className="h-4 w-4" />
              Mark as complete
            </>
          )}
        </Button>

        {/* Past challenges */}
        <Collapsible open={pastOpen} onOpenChange={setPastOpen}>
          <CollapsibleTrigger asChild>
            <button
              className="flex w-full items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-medium text-muted-foreground transition hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-expanded={pastOpen}
            >
              View past challenges
              <ChevronDown
                className={cn('h-3.5 w-3.5 transition-transform', pastOpen && 'rotate-180')}
              />
            </button>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <PastChallengesList />
          </CollapsibleContent>
        </Collapsible>
      </div>
    </section>
  )
}

function PastChallengesList() {
  const hydrated = useHydratedDailyChallenges()
  const completed = useDailyChallenges((s) => s.completed)
  const past = React.useMemo(() => getPastChallenges(14), [])

  const doneCount = hydrated
    ? past.filter((c) => completed[c.id]).length
    : 0

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="mt-3 space-y-3"
    >
      <div className="flex items-center justify-between rounded-lg bg-muted/50 px-3 py-2">
        <span className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
          Last 14 days
        </span>
        <span className="font-mono text-[10px] text-muted-foreground">
          {doneCount}/{past.length} done
        </span>
      </div>

      <div className="max-h-72 space-y-1.5 overflow-y-auto pr-1">
        {past.map((c) => {
          const isDone = hydrated && !!completed[c.id]
          const diff = DIFFICULTY_META[c.difficulty]
          return (
            <div
              key={c.id}
              className={cn(
                'flex items-center gap-2.5 rounded-lg border px-3 py-2 transition',
                isDone
                  ? 'border-emerald-500/30 bg-emerald-500/5'
                  : 'border-border bg-card opacity-70',
              )}
            >
              <span
                className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-muted text-base"
                aria-hidden
              >
                {TYPE_EMOJI[c.type]}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium">{c.title}</p>
                <p className="font-mono text-[9px] text-muted-foreground">
                  {new Date(c.date + 'T00:00:00Z').toLocaleDateString(undefined, {
                    month: 'short', day: 'numeric',
                  })}
                  {' · '}
                  <span className={diff.className}>{diff.label}</span>
                </p>
              </div>
              <span className="font-mono text-[10px] text-muted-foreground">
                +{c.xpReward}
              </span>
              {isDone ? (
                <Check className="h-4 w-4 shrink-0 text-emerald-500" aria-label="Completed" />
              ) : (
                <Lock
                  className="h-3.5 w-3.5 shrink-0 text-muted-foreground/50"
                  aria-label="Missed"
                />
              )}
            </div>
          )
        })}
      </div>
    </motion.div>
  )
}

export default DailyChallengeCard
