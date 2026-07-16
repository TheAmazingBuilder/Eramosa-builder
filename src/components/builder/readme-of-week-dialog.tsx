'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { Crown, Eye, ThumbsUp, Star, TrendingUp, Github, Award } from 'lucide-react'
import {
  Dialog, DialogContent, DialogDescription, DialogHeader,
  DialogTitle, DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'

interface PastWinner {
  username: string
  week: string
  likes: number
}

const PAST_WINNERS: PastWinner[] = [
  { username: 'torvalds', week: 'Last week', likes: 2104 },
  { username: 'gaearon', week: '2 weeks ago', likes: 1873 },
  { username: 'sindresorhus', week: '3 weeks ago', likes: 1922 },
  { username: 'addyosmani', week: '4 weeks ago', likes: 1611 },
]

const FEATURED = {
  username: 'featured-dev',
  tagline: 'Building delightful developer tools for the open web',
  bio: 'Staff engineer focused on DX, type systems, and accessible UIs. Maintainer of several libraries you probably use.',
  stats: [
    { label: 'Followers', value: '8.4k' },
    { label: 'Repos', value: '127' },
    { label: 'Stars', value: '24.1k' },
  ],
}

export function ReadmeOfWeekDialog() {
  const [open, setOpen] = React.useState(false)
  const [voted, setVoted] = React.useState(false)

  const handleVote = () => {
    if (voted) {
      toast.info('You already voted this week')
      return
    }
    setVoted(true)
    toast.success('Vote recorded (demo)', {
      description: `Your vote for @${FEATURED.username} was counted.`,
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          title="README of the Week"
          data-action="readme-of-week"
        >
          <Crown className="h-3.5 w-3.5" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg p-0 overflow-hidden shadow-2xl">
        <DialogHeader className="border-b border-border bg-gradient-to-br from-amber-500/10 via-primary/5 to-transparent p-6 pb-4">
          <DialogTitle className="flex items-center gap-2 text-lg">
            <div className="grid h-8 w-8 place-items-center rounded-lg bg-amber-500/20 text-amber-600 dark:text-amber-400">
              <Crown className="h-4 w-4" />
            </div>
            README of the Week
          </DialogTitle>
          <DialogDescription>
            Each week we feature the standout README from the community. Vote for next week&apos;s pick below.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 p-6 max-h-[70vh] overflow-y-auto">
          {/* Featured card */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="overflow-hidden rounded-xl border border-amber-500/30 bg-card shadow-sm"
          >
            {/* Banner */}
            <div className="relative h-20 w-full bg-gradient-to-br from-amber-500/30 via-orange-500/20 to-rose-500/20">
              <div className="absolute left-3 top-2 flex items-center gap-1.5 rounded-full bg-amber-500/90 px-2 py-0.5 text-[10px] font-bold text-white shadow-sm">
                <Award className="h-2.5 w-2.5" />
                THIS WEEK&apos;S WINNER
              </div>
              <img
                src={`https://github.com/${FEATURED.username}.png`}
                alt={`${FEATURED.username}'s avatar`}
                className="absolute -bottom-6 left-3 h-12 w-12 rounded-full border-2 border-card bg-muted shadow-md"
                loading="lazy"
                onError={(e) => {
                  ;(e.currentTarget as HTMLImageElement).style.visibility = 'hidden'
                }}
              />
            </div>
            {/* Body */}
            <div className="p-3 pt-8">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-semibold">@{FEATURED.username}</span>
                    <Crown className="h-3.5 w-3.5 text-amber-500" />
                  </div>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">{FEATURED.tagline}</p>
                </div>
                <a
                  href={`https://github.com/${FEATURED.username}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex shrink-0 items-center gap-1 rounded-md border border-border bg-background px-2 py-1 text-[11px] font-medium transition hover:bg-muted"
                >
                  <Eye className="h-3 w-3" />
                  View Profile
                </a>
              </div>

              <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
                {FEATURED.bio}
              </p>

              {/* Stats */}
              <div className="mt-3 grid grid-cols-3 gap-2">
                {FEATURED.stats.map((s) => (
                  <div key={s.label} className="rounded-lg border border-border bg-muted/30 px-2 py-1.5 text-center">
                    <div className="text-sm font-bold text-foreground">{s.value}</div>
                    <div className="text-[10px] text-muted-foreground">{s.label}</div>
                  </div>
                ))}
              </div>

              {/* Vote */}
              <Button
                onClick={handleVote}
                variant={voted ? 'outline' : 'default'}
                size="sm"
                className="mt-3 w-full gap-1.5"
                disabled={voted}
              >
                <ThumbsUp className={voted ? 'h-3.5 w-3.5 fill-current' : 'h-3.5 w-3.5'} />
                {voted ? 'Vote recorded' : 'Vote for next week'}
              </Button>
            </div>
          </motion.div>

          {/* Past winners */}
          <div>
            <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <Star className="h-3 w-3" />
              Past winners
            </div>
            <div className="space-y-2">
              {PAST_WINNERS.map((w, idx) => (
                <motion.div
                  key={w.username}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.04 }}
                  className="group flex items-center gap-3 rounded-xl border border-border bg-card p-2.5 shadow-sm transition hover:border-primary/30"
                >
                  <img
                    src={`https://github.com/${w.username}.png`}
                    alt={`${w.username} avatar`}
                    className="h-8 w-8 shrink-0 rounded-full border border-border bg-muted"
                    loading="lazy"
                    onError={(e) => {
                      ;(e.currentTarget as HTMLImageElement).style.visibility = 'hidden'
                    }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-medium">@{w.username}</div>
                    <div className="text-[10px] text-muted-foreground">{w.week}</div>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                    <TrendingUp className="h-3 w-3" />
                    {w.likes.toLocaleString()}
                  </div>
                  <a
                    href={`https://github.com/${w.username}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground transition hover:bg-muted hover:text-foreground"
                    title={`View @${w.username}`}
                    aria-label={`View @${w.username} on GitHub`}
                  >
                    <Github className="h-3.5 w-3.5" />
                  </a>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
