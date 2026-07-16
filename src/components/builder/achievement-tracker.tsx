'use client'

/**
 * AchievementTracker — exports:
 *
 *   • AchievementWatcher — a non-visual component that subscribes to the
 *     builder store, runs `checkAchievements()` on every change to detect
 *     newly-met conditions, and fires a toast for each new entry in the
 *     `unlockedAchievements` array.
 *
 *   • AchievementsDialog — a 17-achievement grid with a progress bar and
 *     locked/unlocked states. Import ACHIEVEMENTS from builder-store.
 *
 * Mount <AchievementWatcher /> once near the app root.
 */
import * as React from 'react'
import { motion } from 'framer-motion'
import { Trophy, Lock } from 'lucide-react'
import {
  Dialog, DialogContent, DialogDescription, DialogHeader,
  DialogTitle, DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import {
  useBuilder, ACHIEVEMENTS, checkAchievements, getAchievement,
} from '@/lib/builder/builder-store'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import {
  Tooltip, TooltipTrigger, TooltipContent, TooltipProvider,
} from '@/components/ui/tooltip'

/**
 * Watcher — mount once at the app root.
 *
 * Two responsibilities, kept separate:
 *   1. A store subscription calls `checkAchievements()` (debounced via rAF)
 *      whenever any state changes. This is what actually unlocks achievements
 *      by appending to `unlockedAchievements`.
 *   2. A `useEffect` watching the `unlockedAchievements` slice diffs it
 *      against the previous value and fires a toast for each new id.
 */
export function AchievementWatcher() {
  const unlocked = useBuilder((s) => s.unlockedAchievements)
  const prevRef = React.useRef<string[]>(unlocked)

  // 1. Detect newly-met conditions on every store change.
  React.useEffect(() => {
    // Run once on mount in case the initial state already meets conditions.
    checkAchievements()

    let raf = 0
    const unsub = useBuilder.subscribe(() => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        checkAchievements()
      })
    })
    return () => {
      cancelAnimationFrame(raf)
      unsub()
    }
  }, [])

  // 2. Celebrate new unlocks by diffing the slice.
  React.useEffect(() => {
    const prev = prevRef.current
    const added = unlocked.filter((id) => !prev.includes(id))
    prevRef.current = unlocked
    for (const id of added) {
      const a = getAchievement(id)
      if (!a) continue
      toast.success(`${a.icon} Achievement unlocked: ${a.name}`, {
        description: a.description,
      })
    }
  }, [unlocked])

  return null
}

/** Dialog — opens the 17-achievement grid. */
export function AchievementsDialog() {
  const [open, setOpen] = React.useState(false)
  const unlocked = useBuilder((s) => s.unlockedAchievements)
  const pct = Math.round((unlocked.length / ACHIEVEMENTS.length) * 100)

  return (
    <TooltipProvider>
      <Dialog open={open} onOpenChange={setOpen}>
        <Tooltip>
          <DialogTrigger asChild>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Achievements">
                <Trophy className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
          </DialogTrigger>
          <TooltipContent>Achievements ({unlocked.length}/{ACHIEVEMENTS.length})</TooltipContent>
        </Tooltip>

        <DialogContent className="max-w-2xl overflow-hidden p-0 shadow-2xl">
          <DialogHeader className="border-b border-border bg-gradient-to-br from-primary/5 to-transparent p-6 pb-4">
            <DialogTitle className="flex items-center gap-2 text-lg">
              <div className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary">
                <Trophy className="h-4 w-4" />
              </div>
              Achievements
            </DialogTitle>
            <DialogDescription>
              {unlocked.length} of {ACHIEVEMENTS.length} unlocked · {pct}% complete
            </DialogDescription>
            <div className="mt-2 flex items-center gap-2">
              <Progress value={pct} className="h-1.5 flex-1" />
              <span className="font-mono text-[10px] text-muted-foreground">{pct}%</span>
            </div>
          </DialogHeader>

          <div className="grid max-h-[60vh] grid-cols-1 gap-2 overflow-y-auto p-6 sm:grid-cols-2">
            {ACHIEVEMENTS.map((a, i) => {
              const done = unlocked.includes(a.id)
              return (
                <motion.div
                  key={a.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.02 }}
                  className={cn(
                    'flex items-start gap-3 rounded-lg border p-3 transition',
                    done
                      ? 'border-primary/30 bg-primary/5'
                      : 'border-border bg-card opacity-70',
                  )}
                >
                  <div
                    className={cn(
                      'grid h-9 w-9 shrink-0 place-items-center rounded-lg text-lg',
                      done ? 'bg-primary/10' : 'bg-muted grayscale',
                    )}
                  >
                    {done ? a.icon : <Lock className="h-4 w-4 text-muted-foreground" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold">{a.name}</div>
                    <div className="text-[11px] text-muted-foreground">{a.description}</div>
                  </div>
                  {done && (
                    <span className="rounded-full bg-primary/15 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-primary">
                      ✓
                    </span>
                  )}
                </motion.div>
              )
            })}
          </div>
        </DialogContent>
      </Dialog>
    </TooltipProvider>
  )
}

export default AchievementsDialog
