'use client'

/**
 * LeaderboardSection — 4-tab leaderboard for the community page.
 *
 * Tabs:
 *   • Weekly    — top 10 contributors this week (by XP earned)
 *   • All-Time  — top 10 all-time contributors
 *   • By Category — best banner designer / minimalist / AI-ML / creative
 *   • Streak    — longest daily-challenge streaks
 *
 * Each entry shows: rank, avatar, username, level badge, XP/streak count.
 *
 * Uses mock data for now (will be replaced by API when Supabase is
 * connected). The mock data lives in this module so the swap is a single
 * import change.
 */
import * as React from 'react'
import { motion } from 'framer-motion'
import { Crown, Flame, Trophy, Zap } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import {
  Tooltip, TooltipTrigger, TooltipContent, TooltipProvider,
} from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import { getLevelInfo, formatXp } from '@/lib/builder/xp-system'

/* ── Types ────────────────────────────────────────────────────────── */

interface LeaderEntry {
  rank: number
  name: string
  username: string
  avatar: string
  xp: number
  streak?: number
  meta?: string
}

/* ── Rank styling (gold / silver / bronze) ────────────────────────── */

const RANK_STYLES: Record<number, { ring: string; emoji: string }> = {
  1: { ring: 'ring-2 ring-amber-400', emoji: '🥇' },
  2: { ring: 'ring-2 ring-slate-400', emoji: '🥈' },
  3: { ring: 'ring-2 ring-orange-700/60', emoji: '🥉' },
}

/* ── Mock data (will be replaced by API) ──────────────────────────── */

const WEEKLY: LeaderEntry[] = [
  { rank: 1, name: 'Priya Nair', username: 'priya-n', avatar: 'https://i.pravatar.cc/80?img=44', xp: 1240, meta: '6 READMEs · 18 likes' },
  { rank: 2, name: 'Sofia Reyes', username: 'sofia-r', avatar: 'https://i.pravatar.cc/80?img=49', xp: 980, meta: '3 READMEs · won banner challenge' },
  { rank: 3, name: 'Mira Chen', username: 'mira-c', avatar: 'https://i.pravatar.cc/80?img=47', xp: 870, meta: '5 READMEs · 12 comments' },
  { rank: 4, name: 'Kai Nakamura', username: 'kai-n', avatar: 'https://i.pravatar.cc/80?img=12', xp: 720, meta: '2 READMEs · WebGL masterclass' },
  { rank: 5, name: 'Amara Okafor', username: 'amara-o', avatar: 'https://i.pravatar.cc/80?img=48', xp: 640, meta: '4 READMEs · a11y workshop' },
  { rank: 6, name: 'Theo Müller', username: 'theo-m', avatar: 'https://i.pravatar.cc/80?img=13', xp: 510, meta: 'Backend deep-dive talk' },
  { rank: 7, name: 'Liam Walsh', username: 'liam-w', avatar: 'https://i.pravatar.cc/80?img=33', xp: 430, meta: '3 READMEs · 9 likes' },
  { rank: 8, name: 'Erik Lund', username: 'erik-l', avatar: 'https://i.pravatar.cc/80?img=15', xp: 380, meta: 'Rust banner tutorial' },
  { rank: 9, name: 'Zara Khan', username: 'zara-k', avatar: 'https://i.pravatar.cc/80?img=22', xp: 320, meta: '2 READMEs · tech writing' },
  { rank: 10, name: 'Marcus Brown', username: 'marcus-b', avatar: 'https://i.pravatar.cc/80?img=14', xp: 270, meta: 'Security README guide' },
]

const ALL_TIME: LeaderEntry[] = [
  { rank: 1, name: 'Ada Lovelace', username: 'ada-l', avatar: 'https://i.pravatar.cc/80?img=47', xp: 48230, meta: '142 READMEs · Hall of Fame' },
  { rank: 2, name: 'Grace Hopper', username: 'grace-h', avatar: 'https://i.pravatar.cc/80?img=48', xp: 41180, meta: '128 READMEs · pioneer' },
  { rank: 3, name: 'Linus Torvalds', username: 'linus-t', avatar: 'https://i.pravatar.cc/80?img=12', xp: 38920, meta: '119 READMEs · streak legend' },
  { rank: 4, name: 'Margaret Hamilton', username: 'marg-h', avatar: 'https://i.pravatar.cc/80?img=49', xp: 32450, meta: '98 READMEs · author' },
  { rank: 5, name: 'Priya Nair', username: 'priya-n', avatar: 'https://i.pravatar.cc/80?img=44', xp: 28940, meta: '96 READMEs · frontend' },
  { rank: 6, name: 'Sofia Reyes', username: 'sofia-r', avatar: 'https://i.pravatar.cc/80?img=49', xp: 26120, meta: '89 READMEs · ML' },
  { rank: 7, name: 'Dennis Ritchie', username: 'dennis-r', avatar: 'https://i.pravatar.cc/80?img=13', xp: 23870, meta: '87 READMEs · systems' },
  { rank: 8, name: 'Mira Chen', username: 'mira-c', avatar: 'https://i.pravatar.cc/80?img=47', xp: 21340, meta: '78 READMEs · devtools' },
  { rank: 9, name: 'Kai Nakamura', username: 'kai-n', avatar: 'https://i.pravatar.cc/80?img=12', xp: 19210, meta: '71 READMEs · WebGL' },
  { rank: 10, name: 'Amara Okafor', username: 'amara-o', avatar: 'https://i.pravatar.cc/80?img=48', xp: 17890, meta: '66 READMEs · mobile' },
]

const STREAK: LeaderEntry[] = [
  { rank: 1, name: 'Linus Torvalds', username: 'linus-t', avatar: 'https://i.pravatar.cc/80?img=12', xp: 0, streak: 247, meta: '247 days running' },
  { rank: 2, name: 'Priya Nair', username: 'priya-n', avatar: 'https://i.pravatar.cc/80?img=44', xp: 0, streak: 189, meta: '189 days running' },
  { rank: 3, name: 'Sofia Reyes', username: 'sofia-r', avatar: 'https://i.pravatar.cc/80?img=49', xp: 0, streak: 142, meta: '142 days running' },
  { rank: 4, name: 'Mira Chen', username: 'mira-c', avatar: 'https://i.pravatar.cc/80?img=47', xp: 0, streak: 98, meta: '98 days running' },
  { rank: 5, name: 'Kai Nakamura', username: 'kai-n', avatar: 'https://i.pravatar.cc/80?img=12', xp: 0, streak: 76, meta: '76 days running' },
  { rank: 6, name: 'Theo Müller', username: 'theo-m', avatar: 'https://i.pravatar.cc/80?img=13', xp: 0, streak: 54, meta: '54 days running' },
  { rank: 7, name: 'Amara Okafor', username: 'amara-o', avatar: 'https://i.pravatar.cc/80?img=48', xp: 0, streak: 41, meta: '41 days running' },
  { rank: 8, name: 'Erik Lund', username: 'erik-l', avatar: 'https://i.pravatar.cc/80?img=15', xp: 0, streak: 33, meta: '33 days running' },
  { rank: 9, name: 'Zara Khan', username: 'zara-k', avatar: 'https://i.pravatar.cc/80?img=22', xp: 0, streak: 27, meta: '27 days running' },
  { rank: 10, name: 'Marcus Brown', username: 'marcus-b', avatar: 'https://i.pravatar.cc/80?img=14', xp: 0, streak: 19, meta: '19 days running' },
]

interface CategoryEntry extends LeaderEntry {
  tag: string
}

const CATEGORIES: {
  id: string
  label: string
  emoji: string
  entries: CategoryEntry[]
}[] = [
  {
    id: 'banner',
    label: 'Best Banner Designer',
    emoji: '🎨',
    entries: [
      { rank: 1, tag: 'banner', name: 'Priya Nair', username: 'priya-n', avatar: 'https://i.pravatar.cc/80?img=44', xp: 4210, meta: '23 banners · 412 likes' },
      { rank: 2, tag: 'banner', name: 'Kai Nakamura', username: 'kai-n', avatar: 'https://i.pravatar.cc/80?img=12', xp: 3680, meta: '19 banners · WebGL champ' },
      { rank: 3, tag: 'banner', name: 'Nadia Petrov', username: 'nadia-p', avatar: 'https://i.pravatar.cc/80?img=22', xp: 3120, meta: '17 banners · generative art' },
      { rank: 4, tag: 'banner', name: 'Mira Chen', username: 'mira-c', avatar: 'https://i.pravatar.cc/80?img=47', xp: 2740, meta: '14 banners · devtools' },
      { rank: 5, tag: 'banner', name: 'Liam Walsh', username: 'liam-w', avatar: 'https://i.pravatar.cc/80?img=33', xp: 2180, meta: '12 banners · typography' },
    ],
  },
  {
    id: 'minimalist',
    label: 'Best Minimalist',
    emoji: '⚪',
    entries: [
      { rank: 1, tag: 'minimalist', name: 'Theo Müller', username: 'theo-m', avatar: 'https://i.pravatar.cc/80?img=13', xp: 3890, meta: '21 profiles · max health 98' },
      { rank: 2, tag: 'minimalist', name: 'Marcus Brown', username: 'marcus-b', avatar: 'https://i.pravatar.cc/80?img=14', xp: 3240, meta: '18 profiles · security focus' },
      { rank: 3, tag: 'minimalist', name: 'Zara Khan', username: 'zara-k', avatar: 'https://i.pravatar.cc/80?img=22', xp: 2870, meta: '16 profiles · tech writing' },
      { rank: 4, tag: 'minimalist', name: 'Erik Lund', username: 'erik-l', avatar: 'https://i.pravatar.cc/80?img=15', xp: 2310, meta: '13 profiles · Rust' },
      { rank: 5, tag: 'minimalist', name: 'Ada Lovelace', username: 'ada-l', avatar: 'https://i.pravatar.cc/80?img=47', xp: 1980, meta: '11 profiles · legend tier' },
    ],
  },
  {
    id: 'aiml',
    label: 'Best AI/ML',
    emoji: '🤖',
    entries: [
      { rank: 1, tag: 'aiml', name: 'Sofia Reyes', username: 'sofia-r', avatar: 'https://i.pravatar.cc/80?img=49', xp: 5120, meta: '28 profiles · PyTorch' },
      { rank: 2, tag: 'aiml', name: 'Erik Lund', username: 'erik-l', avatar: 'https://i.pravatar.cc/80?img=15', xp: 4180, meta: '22 profiles · WASM+ML' },
      { rank: 3, tag: 'aiml', name: 'Jamie Rivera', username: 'jamie-r', avatar: 'https://i.pravatar.cc/80?img=33', xp: 3460, meta: '19 profiles · LLM ops' },
      { rank: 4, tag: 'aiml', name: 'Sam Whitfield', username: 'sam-w', avatar: 'https://i.pravatar.cc/80?img=14', xp: 2890, meta: '16 profiles · computer vision' },
      { rank: 5, tag: 'aiml', name: 'Riya Patel', username: 'riya-p', avatar: 'https://i.pravatar.cc/80?img=48', xp: 2340, meta: '13 profiles · NLP' },
    ],
  },
  {
    id: 'creative',
    label: 'Most Creative',
    emoji: '🚀',
    entries: [
      { rank: 1, tag: 'creative', name: 'Kai Nakamura', username: 'kai-n', avatar: 'https://i.pravatar.cc/80?img=12', xp: 4670, meta: '24 profiles · WebGL easter eggs' },
      { rank: 2, tag: 'creative', name: 'Nadia Petrov', username: 'nadia-p', avatar: 'https://i.pravatar.cc/80?img=22', xp: 3920, meta: '21 profiles · generative art' },
      { rank: 3, tag: 'creative', name: 'Priya Nair', username: 'priya-n', avatar: 'https://i.pravatar.cc/80?img=44', xp: 3480, meta: '19 profiles · animated SVG' },
      { rank: 4, tag: 'creative', name: 'Amara Okafor', username: 'amara-o', avatar: 'https://i.pravatar.cc/80?img=48', xp: 2760, meta: '16 profiles · interactive' },
      { rank: 5, tag: 'creative', name: 'Liam Walsh', username: 'liam-w', avatar: 'https://i.pravatar.cc/80?img=33', xp: 2230, meta: '14 profiles · Konami code' },
    ],
  },
]

/* ── Sub-components ───────────────────────────────────────────────── */

function LevelMiniBadge({ xp }: { xp: number }) {
  const level = getLevelInfo(xp)
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className="inline-flex items-center gap-0.5 rounded-full bg-muted px-1.5 py-0.5 text-[9px] font-semibold text-muted-foreground">
          <span aria-hidden>{level.emoji}</span>
          <span>{level.name}</span>
        </span>
      </TooltipTrigger>
      <TooltipContent side="right">
        <p className="text-xs font-semibold">
          {level.emoji} {level.name}
        </p>
        <p className="font-mono text-[10px] text-muted-foreground">
          {formatXp(xp)} XP
        </p>
      </TooltipContent>
    </Tooltip>
  )
}

function LeaderRow({
  entry,
  showStreak = false,
}: {
  entry: LeaderEntry
  showStreak?: boolean
}) {
  const rankStyle = RANK_STYLES[entry.rank]
  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: Math.min(entry.rank * 0.02, 0.3) }}
      className={cn(
        'flex items-center gap-3 rounded-xl border p-2.5 transition hover:bg-muted/40',
        rankStyle ? cn('bg-card', rankStyle.ring) : 'border-border bg-card',
      )}
    >
      {/* Rank */}
      <div className="grid w-7 shrink-0 place-items-center">
        {rankStyle ? (
          <span className="text-base" aria-label={`Rank ${entry.rank}`}>
            {rankStyle.emoji}
          </span>
        ) : (
          <span className="font-mono text-xs text-muted-foreground">
            {entry.rank}
          </span>
        )}
      </div>

      {/* Avatar */}
      <Avatar className={cn('h-9 w-9', rankStyle?.ring)}>
        <AvatarImage src={entry.avatar} alt={entry.name} />
        <AvatarFallback>{entry.name.slice(0, 2).toUpperCase()}</AvatarFallback>
      </Avatar>

      {/* Name + meta */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <span className="truncate text-sm font-medium">{entry.name}</span>
          <span className="font-mono text-[10px] text-muted-foreground">
            @{entry.username}
          </span>
        </div>
        {entry.meta && (
          <p className="truncate text-[10px] text-muted-foreground">{entry.meta}</p>
        )}
      </div>

      {/* Right: level + xp/streak */}
      <div className="flex shrink-0 items-center gap-2">
        {showStreak ? (
          <Badge className="gap-1 bg-orange-500/15 text-orange-700 dark:text-orange-300">
            <Flame className="h-3 w-3" />
            {entry.streak}
          </Badge>
        ) : (
          <>
            <LevelMiniBadge xp={entry.xp} />
            <span className="flex items-center gap-0.5 font-mono text-xs font-semibold text-primary">
              <Zap className="h-3 w-3" />
              {formatXp(entry.xp)}
            </span>
          </>
        )}
      </div>
    </motion.div>
  )
}

function LeaderList({
  entries,
  showStreak = false,
}: {
  entries: LeaderEntry[]
  showStreak?: boolean
}) {
  return (
    <div className="max-h-96 space-y-1.5 overflow-y-auto pr-1">
      {entries.map((e) => (
        <LeaderRow key={e.username} entry={e} showStreak={showStreak} />
      ))}
    </div>
  )
}

/* ── Main section ─────────────────────────────────────────────────── */

export function LeaderboardSection() {
  return (
    <TooltipProvider delayDuration={200}>
      <section
        className="rounded-2xl border border-border bg-card/60 p-4 sm:p-6"
        aria-label="Community leaderboards"
      >
        <div className="mb-4 flex items-center gap-2">
          <Trophy className="h-4 w-4 text-amber-500" />
          <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Leaderboards
          </h3>
        </div>

        <Tabs defaultValue="weekly" className="w-full">
          <TabsList className="grid h-auto w-full grid-cols-2 sm:grid-cols-4">
            <TabsTrigger value="weekly" className="text-xs">Weekly</TabsTrigger>
            <TabsTrigger value="all-time" className="text-xs">All-Time</TabsTrigger>
            <TabsTrigger value="category" className="text-xs">By Category</TabsTrigger>
            <TabsTrigger value="streak" className="text-xs">Streak</TabsTrigger>
          </TabsList>

          <TabsContent value="weekly" className="mt-4">
            <div className="mb-2 flex items-center gap-1.5 text-[10px] text-muted-foreground">
              <Crown className="h-3 w-3 text-amber-500" />
              Top 10 contributors this week (by XP earned)
            </div>
            <LeaderList entries={WEEKLY} />
          </TabsContent>

          <TabsContent value="all-time" className="mt-4">
            <div className="mb-2 flex items-center gap-1.5 text-[10px] text-muted-foreground">
              <Crown className="h-3 w-3 text-amber-500" />
              All-time top 10 contributors
            </div>
            <LeaderList entries={ALL_TIME} />
          </TabsContent>

          <TabsContent value="category" className="mt-4">
            <div className="mb-2 flex items-center gap-1.5 text-[10px] text-muted-foreground">
              <Crown className="h-3 w-3 text-amber-500" />
              Best of each category
            </div>
            <div className="max-h-96 space-y-4 overflow-y-auto pr-1">
              {CATEGORIES.map((cat) => (
                <div key={cat.id}>
                  <div className="mb-1.5 flex items-center gap-1.5">
                    <span className="text-base" aria-hidden>{cat.emoji}</span>
                    <span className="text-xs font-semibold">{cat.label}</span>
                  </div>
                  <div className="space-y-1.5">
                    {cat.entries.map((e) => (
                      <LeaderRow
                        key={cat.id + e.username}
                        entry={e}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="streak" className="mt-4">
            <div className="mb-2 flex items-center gap-1.5 text-[10px] text-muted-foreground">
              <Flame className="h-3 w-3 text-orange-500" />
              Longest daily-challenge streaks
            </div>
            <LeaderList entries={STREAK} showStreak />
          </TabsContent>
        </Tabs>
      </section>
    </TooltipProvider>
  )
}

export default LeaderboardSection
