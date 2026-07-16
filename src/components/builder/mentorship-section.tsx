'use client'

/**
 * MentorshipSection — two-column mentorship hub for the community page.
 *
 * Left column  — "Find a Mentor": list of available mentors (Expert+ level)
 *   with specialties and a "Request" button. Filter chips by specialty.
 * Right column — "Become a Mentor": form to register as a mentor (requires
 *   Expert+ level — 3,500 XP). Select specialties and slot count.
 *
 * Below — "Active Mentorships" list with progress tracking (±10%, complete,
 * cancel). All mentor / registration / request data is persisted to
 * localStorage via the `useMentorship` zustand store.
 *
 * Uses mock data for the mentor directory (will be replaced by API when
 * Supabase is connected).
 */
import * as React from 'react'
import { motion } from 'framer-motion'
import {
  Award, BookOpen, Check, GraduationCap, Heart, Loader2, Mail,
  Send, Sparkles, Star, X,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { Progress } from '@/components/ui/progress'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog'
import { toast } from 'sonner'
import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { cn } from '@/lib/utils'
import {
  LEVELS, getLevelInfo, useXpStore, useHydratedXp, formatXp,
} from '@/lib/builder/xp-system'

/* ── Types ────────────────────────────────────────────────────────── */

export type MentorSpecialty =
  | 'Frontend' | 'Backend' | 'DevOps' | 'AI/ML' | 'Design' | 'Career'

const SPECIALTIES: { id: MentorSpecialty; emoji: string; desc: string }[] = [
  { id: 'Frontend', emoji: '🎨', desc: 'React, Vue, Svelte, CSS, a11y' },
  { id: 'Backend', emoji: '⚙️', desc: 'APIs, databases, queues, distributed systems' },
  { id: 'DevOps', emoji: '🚀', desc: 'CI/CD, containers, infra, observability' },
  { id: 'AI/ML', emoji: '🤖', desc: 'PyTorch, training, deployment, evals' },
  { id: 'Design', emoji: '✨', desc: 'UI/UX, design systems, motion, brand' },
  { id: 'Career', emoji: '📈', desc: 'Interviews, negotiation, growth, leadership' },
]

const specialtyEmoji = (s: MentorSpecialty): string =>
  SPECIALTIES.find((x) => x.id === s)?.emoji ?? '⭐'

export interface Mentor {
  id: string
  name: string
  username: string
  avatar: string
  xp: number
  specialties: MentorSpecialty[]
  bio: string
  slots: { taken: number; total: number }
  rating: number
  sessions: number
}

export type MentorshipStatus = 'pending' | 'active' | 'completed' | 'declined'

export interface MentorshipRequest {
  id: string
  mentorId: string
  mentorName: string
  menteeName: string
  message: string
  goal: string
  status: MentorshipStatus
  createdAt: string
  progress: number
}

export interface MentorRegistration {
  name: string
  username: string
  bio: string
  specialties: MentorSpecialty[]
  slots: number
  registeredAt: string
}

/* ── Mock mentor directory ────────────────────────────────────────── */

const MOCK_MENTORS: Mentor[] = [
  {
    id: 'm1',
    name: 'Ada Lovelace',
    username: 'ada-l',
    avatar: 'https://i.pravatar.cc/80?img=47',
    xp: 48230,
    specialties: ['Backend', 'Career', 'AI/ML'],
    bio: 'Distributed systems architect. I have mentored 40+ engineers from junior to staff. Let me map your growth.',
    slots: { taken: 2, total: 5 },
    rating: 4.9,
    sessions: 87,
  },
  {
    id: 'm2',
    name: 'Priya Nair',
    username: 'priya-n',
    avatar: 'https://i.pravatar.cc/80?img=44',
    xp: 28940,
    specialties: ['Frontend', 'Design'],
    bio: 'Frontend sorcerer. CSS is my canvas. I help devs level up their UI game and ship polished work.',
    slots: { taken: 1, total: 4 },
    rating: 5.0,
    sessions: 52,
  },
  {
    id: 'm3',
    name: 'Sofia Reyes',
    username: 'sofia-r',
    avatar: 'https://i.pravatar.cc/80?img=49',
    xp: 26120,
    specialties: ['AI/ML', 'Backend'],
    bio: 'ML engineer at a Series B startup. PyTorch forever. I review portfolios and prep you for ML interviews.',
    slots: { taken: 3, total: 5 },
    rating: 4.8,
    sessions: 64,
  },
  {
    id: 'm4',
    name: 'Theo Müller',
    username: 'theo-m',
    avatar: 'https://i.pravatar.cc/80?img=13',
    xp: 21340,
    specialties: ['Backend', 'DevOps'],
    bio: 'Backend architect. Queues, docs, distributed systems. I will teach you to design systems that scale.',
    slots: { taken: 0, total: 3 },
    rating: 4.9,
    sessions: 38,
  },
  {
    id: 'm5',
    name: 'Amara Okafor',
    username: 'amara-o',
    avatar: 'https://i.pravatar.cc/80?img=48',
    xp: 17890,
    specialties: ['Design', 'Frontend', 'Career'],
    bio: 'Mobile-first designer-developer hybrid. Accessibility advocate. I help you ship beautiful, usable products.',
    slots: { taken: 2, total: 4 },
    rating: 4.7,
    sessions: 41,
  },
  {
    id: 'm6',
    name: 'Kai Nakamura',
    username: 'kai-n',
    avatar: 'https://i.pravatar.cc/80?img=12',
    xp: 19210,
    specialties: ['Frontend', 'Design'],
    bio: 'Game dev turned web wizard. WebGL, Three.js, creative coding. Let us make the web a little weirder.',
    slots: { taken: 1, total: 3 },
    rating: 4.9,
    sessions: 29,
  },
]

/* ── Mentorship store (localStorage) ──────────────────────────────── */

interface MentorshipState {
  registration: MentorRegistration | null
  requests: MentorshipRequest[]
  register: (r: Omit<MentorRegistration, 'registeredAt'>) => void
  unregister: () => void
  requestMentor: (
    mentor: Mentor,
    menteeName: string,
    message: string,
    goal: string,
  ) => void
  updateProgress: (requestId: string, progress: number) => void
  completeMentorship: (requestId: string) => void
  cancelRequest: (requestId: string) => void
}

const uid = () => Math.random().toString(36).slice(2, 11)

export const useMentorship = create<MentorshipState>()(
  persist(
    (set) => ({
      registration: null,
      requests: [],

      register: (r) =>
        set({ registration: { ...r, registeredAt: new Date().toISOString() } }),

      unregister: () => set({ registration: null }),

      requestMentor: (mentor, menteeName, message, goal) =>
        set((s) => ({
          requests: [
            {
              id: uid(),
              mentorId: mentor.id,
              mentorName: mentor.name,
              menteeName,
              message,
              goal: goal || 'General growth',
              status: 'active',
              createdAt: new Date().toISOString(),
              progress: 0,
            },
            ...s.requests,
          ],
        })),

      updateProgress: (requestId, progress) =>
        set((s) => ({
          requests: s.requests.map((r) =>
            r.id === requestId
              ? { ...r, progress: Math.max(0, Math.min(100, progress)) }
              : r,
          ),
        })),

      completeMentorship: (requestId) =>
        set((s) => ({
          requests: s.requests.map((r) =>
            r.id === requestId
              ? { ...r, status: 'completed', progress: 100 }
              : r,
          ),
        })),

      cancelRequest: (requestId) =>
        set((s) => ({
          requests: s.requests.map((r) =>
            r.id === requestId ? { ...r, status: 'declined' } : r,
          ),
        })),
    }),
    {
      name: 'eramosa:mentorship:v1',
      storage: createJSONStorage(() => localStorage),
      version: 1,
    },
  ),
)

/* ── Hydration hook ───────────────────────────────────────────────── */

function useHydratedMentorship(): boolean {
  const [h, setH] = React.useState(false)
  React.useEffect(() => setH(true), [])
  return h
}

/* ── Sub-components ───────────────────────────────────────────────── */

function MentorCard({
  mentor,
  onRequest,
}: {
  mentor: Mentor
  onRequest: (m: Mentor) => void
}) {
  const level = getLevelInfo(mentor.xp)
  const slotsLeft = mentor.slots.total - mentor.slots.taken

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 transition hover:border-primary/40 hover:shadow-sm"
    >
      <div className="flex items-start gap-3">
        <Avatar className="h-12 w-12 ring-2 ring-border">
          <AvatarImage src={mentor.avatar} alt={mentor.name} />
          <AvatarFallback>{mentor.name.slice(0, 2).toUpperCase()}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-sm font-semibold">{mentor.name}</span>
            <span className={cn('text-sm', level.color)} aria-hidden>
              {level.emoji}
            </span>
          </div>
          <p className="font-mono text-[10px] text-muted-foreground">
            @{mentor.username} · {formatXp(mentor.xp)} XP
          </p>
          <div className="mt-0.5 flex items-center gap-1">
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" aria-hidden />
            <span className="font-mono text-[10px] text-muted-foreground">
              {mentor.rating.toFixed(1)} · {mentor.sessions} sessions
            </span>
          </div>
        </div>
      </div>

      <p className="line-clamp-2 text-xs text-muted-foreground">{mentor.bio}</p>

      <div className="flex flex-wrap gap-1">
        {mentor.specialties.map((s) => (
          <Badge key={s} variant="outline" className="gap-1 text-[10px]">
            <span aria-hidden>{specialtyEmoji(s)}</span>
            {s}
          </Badge>
        ))}
      </div>

      <div className="flex items-center justify-between gap-2">
        <span
          className={cn(
            'text-[10px] font-medium',
            slotsLeft > 0
              ? 'text-emerald-600 dark:text-emerald-400'
              : 'text-rose-600 dark:text-rose-400',
          )}
        >
          {slotsLeft > 0
            ? `${slotsLeft} slot${slotsLeft === 1 ? '' : 's'} left`
            : 'Fully booked'}
        </span>
        <Button
          size="sm"
          variant={slotsLeft > 0 ? 'default' : 'outline'}
          disabled={slotsLeft === 0}
          onClick={() => onRequest(mentor)}
          className="h-7 gap-1 text-xs"
        >
          <Mail className="h-3 w-3" />
          Request
        </Button>
      </div>
    </motion.div>
  )
}

function BecomeMentorForm() {
  const hydrated = useHydratedXp()
  const xp = useXpStore((s) => s.xp)
  const registration = useMentorship((s) => s.registration)
  const register = useMentorship((s) => s.register)
  const unregister = useMentorship((s) => s.unregister)

  const displayXp = hydrated ? xp : 0
  const level = getLevelInfo(displayXp)
  const expertIdx = LEVELS.findIndex((l) => l.name === 'Expert')
  const minExpertXp = LEVELS[expertIdx].minXp
  const isEligible = hydrated && displayXp >= minExpertXp

  const [name, setName] = React.useState('')
  const [username, setUsername] = React.useState('')
  const [bio, setBio] = React.useState('')
  const [selected, setSelected] = React.useState<MentorSpecialty[]>([])
  const [slots, setSlots] = React.useState(3)
  const [busy, setBusy] = React.useState(false)

  const toggleSpecialty = (s: MentorSpecialty) =>
    setSelected((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s],
    )

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!isEligible || busy) return
    if (selected.length === 0) {
      toast.error('Pick at least one specialty.')
      return
    }
    setBusy(true)
    // Simulate a network round-trip for UX feedback.
    setTimeout(() => {
      register({
        name: name.trim() || 'You',
        username: username.trim().replace(/^@/, '') || 'you',
        bio: bio.trim() || 'Community mentor.',
        specialties: selected,
        slots,
      })
      toast.success('🎓 Mentor profile published!', {
        description: 'Mentees can now request sessions with you.',
      })
      setBusy(false)
    }, 400)
  }

  if (registration) {
    return (
      <div className="space-y-3 rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4">
        <div className="flex items-center gap-2">
          <div className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
            <Check className="h-4 w-4" />
          </div>
          <div>
            <p className="text-sm font-semibold">You&apos;re a mentor!</p>
            <p className="font-mono text-[10px] text-muted-foreground">
              Registered {new Date(registration.registeredAt).toLocaleDateString()}
            </p>
          </div>
        </div>
        <p className="text-xs text-muted-foreground">{registration.bio}</p>
        <div className="flex flex-wrap gap-1">
          {registration.specialties.map((s) => (
            <Badge key={s} variant="outline" className="gap-1 text-[10px]">
              <span aria-hidden>{specialtyEmoji(s)}</span>
              {s}
            </Badge>
          ))}
        </div>
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            unregister()
            toast.info('Mentor profile removed.')
          }}
          className="h-7 gap-1 text-xs"
        >
          <X className="h-3 w-3" />
          Unregister
        </Button>
      </div>
    )
  }

  return (
    <form onSubmit={submit} className="space-y-3 rounded-xl border border-border bg-card p-4">
      {!isEligible && (
        <div className="flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/5 p-2.5 text-[11px] text-amber-700 dark:text-amber-300">
          <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>
            Mentors must be <strong>Expert</strong> level ({formatXp(minExpertXp)} XP).
            You&apos;re at{' '}
            <strong className={level.color}>
              {level.emoji} {level.name}
            </strong>{' '}
            ({formatXp(displayXp)} XP) — {formatXp(Math.max(0, minExpertXp - displayXp))} to go.
          </span>
        </div>
      )}

      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1">
          <Label htmlFor="mt-name" className="text-[11px]">Display name</Label>
          <Input
            id="mt-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            className="h-8 text-xs"
            disabled={!isEligible}
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="mt-username" className="text-[11px]">Username</Label>
          <Input
            id="mt-username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="you"
            className="h-8 text-xs"
            disabled={!isEligible}
          />
        </div>
      </div>

      <div className="space-y-1">
        <Label htmlFor="mt-bio" className="text-[11px]">
          Short bio <span className="text-muted-foreground">({bio.length}/240)</span>
        </Label>
        <Textarea
          id="mt-bio"
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="What can you help mentees with?"
          rows={2}
          maxLength={240}
          className="resize-none text-xs"
          disabled={!isEligible}
        />
      </div>

      <div className="space-y-1.5">
        <Label className="text-[11px]">Specialties</Label>
        <div className="grid grid-cols-2 gap-1.5">
          {SPECIALTIES.map((s) => {
            const active = selected.includes(s.id)
            return (
              <button
                type="button"
                key={s.id}
                onClick={() => isEligible && toggleSpecialty(s.id)}
                disabled={!isEligible}
                aria-pressed={active}
                className={cn(
                  'flex items-start gap-1.5 rounded-lg border p-2 text-left transition',
                  active
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:border-primary/40',
                  !isEligible && 'cursor-not-allowed opacity-60',
                )}
              >
                <span className="text-sm" aria-hidden>{s.emoji}</span>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold">{s.id}</p>
                  <p className="truncate text-[9px] text-muted-foreground">{s.desc}</p>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2">
        <Label htmlFor="mt-slots" className="text-[11px]">Open slots</Label>
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            size="icon"
            variant="outline"
            className="h-7 w-7"
            onClick={() => setSlots((s) => Math.max(1, s - 1))}
            disabled={!isEligible}
            aria-label="Decrease slots"
          >
            −
          </Button>
          <span className="w-6 text-center font-mono text-xs">{slots}</span>
          <Button
            type="button"
            size="icon"
            variant="outline"
            className="h-7 w-7"
            onClick={() => setSlots((s) => Math.min(10, s + 1))}
            disabled={!isEligible}
            aria-label="Increase slots"
          >
            +
          </Button>
        </div>
      </div>

      <Button
        type="submit"
        disabled={!isEligible || busy}
        className="w-full gap-1.5"
      >
        {busy ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <GraduationCap className="h-4 w-4" />
        )}
        {isEligible ? 'Become a mentor' : `Unlock at ${formatXp(minExpertXp)} XP`}
      </Button>
    </form>
  )
}

function RequestDialog({
  mentor,
  onOpenChange,
}: {
  mentor: Mentor | null
  onOpenChange: (v: boolean) => void
}) {
  const requestMentor = useMentorship((s) => s.requestMentor)
  const [name, setName] = React.useState('')
  const [message, setMessage] = React.useState('')
  const [goal, setGoal] = React.useState('')
  const [busy, setBusy] = React.useState(false)

  React.useEffect(() => {
    if (mentor) {
      setName('')
      setMessage('')
      setGoal('')
      setBusy(false)
    }
  }, [mentor])

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!mentor || busy) return
    if (!message.trim()) {
      toast.error('Tell the mentor what you need.')
      return
    }
    setBusy(true)
    setTimeout(() => {
      requestMentor(mentor, name.trim() || 'You', message.trim(), goal.trim())
      toast.success(`📨 Mentorship request sent to ${mentor.name}!`, {
        description: 'Track progress in the Active Mentorships section below.',
      })
      setBusy(false)
      onOpenChange(false)
    }, 400)
  }

  return (
    <Dialog open={!!mentor} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md p-0 shadow-2xl">
        {mentor && (
          <>
            <DialogHeader className="border-b border-border p-4 pb-3">
              <DialogTitle className="flex items-center gap-2 text-base">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={mentor.avatar} alt={mentor.name} />
                  <AvatarFallback>{mentor.name.slice(0, 2).toUpperCase()}</AvatarFallback>
                </Avatar>
                Request mentorship
              </DialogTitle>
              <DialogDescription className="text-xs">
                Send a message to{' '}
                <span className="font-medium text-foreground">{mentor.name}</span>{' '}
                (@{mentor.username}).
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={submit} className="space-y-3 p-4">
              <div className="space-y-1">
                <Label htmlFor="rq-name" className="text-[11px]">Your name</Label>
                <Input
                  id="rq-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="h-9 text-sm"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="rq-goal" className="text-[11px]">Your goal</Label>
                <Input
                  id="rq-goal"
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  placeholder="e.g. Land a senior frontend role"
                  className="h-9 text-sm"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="rq-msg" className="text-[11px]">
                  Message <span className="text-rose-500">*</span>
                </Label>
                <Textarea
                  id="rq-msg"
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="What do you want to work on? What's your current level?"
                  rows={3}
                  maxLength={500}
                  className="resize-none text-sm"
                />
                <p className="text-right font-mono text-[9px] text-muted-foreground">
                  {message.length}/500
                </p>
              </div>
              <DialogFooter className="gap-2 pt-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => onOpenChange(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" size="sm" disabled={busy} className="gap-1.5">
                  {busy ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Send className="h-3.5 w-3.5" />
                  )}
                  Send request
                </Button>
              </DialogFooter>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}

function ActiveMentorships() {
  const hydrated = useHydratedMentorship()
  const requests = useMentorship((s) => s.requests)
  const updateProgress = useMentorship((s) => s.updateProgress)
  const completeMentorship = useMentorship((s) => s.completeMentorship)
  const cancelRequest = useMentorship((s) => s.cancelRequest)

  if (!hydrated) {
    return (
      <div className="rounded-xl border border-dashed border-border py-6 text-center text-xs text-muted-foreground">
        Loading…
      </div>
    )
  }

  if (requests.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border py-6 text-center">
        <Heart className="mx-auto mb-2 h-5 w-5 text-muted-foreground/50" />
        <p className="text-xs text-muted-foreground">
          No mentorships yet. Request a mentor above to get started.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {requests.map((r) => (
        <div
          key={r.id}
          className={cn(
            'rounded-xl border p-3 transition',
            r.status === 'completed' && 'border-emerald-500/30 bg-emerald-500/5',
            r.status === 'declined' && 'border-rose-500/30 bg-rose-500/5 opacity-70',
            (r.status === 'active' || r.status === 'pending') && 'border-border bg-card',
          )}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="truncate text-sm font-medium">{r.mentorName}</span>
                <Badge
                  variant="outline"
                  className={cn(
                    'text-[9px]',
                    r.status === 'active' && 'bg-primary/10 text-primary',
                    r.status === 'completed' && 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
                    r.status === 'declined' && 'bg-rose-500/15 text-rose-700 dark:text-rose-300',
                    r.status === 'pending' && 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
                  )}
                >
                  {r.status}
                </Badge>
              </div>
              <p className="truncate text-[10px] text-muted-foreground">
                Goal: {r.goal}
              </p>
            </div>
            <span className="shrink-0 font-mono text-[10px] text-muted-foreground">
              {new Date(r.createdAt).toLocaleDateString()}
            </span>
          </div>

          {r.status === 'active' && (
            <div className="mt-2 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-muted-foreground">Progress</span>
                <span className="font-mono text-[10px] text-muted-foreground">
                  {r.progress}%
                </span>
              </div>
              <Progress value={r.progress} className="h-1.5" />
              <div className="flex gap-1 pt-0.5">
                <Button
                  size="sm"
                  variant="outline"
                  className="h-6 flex-1 text-[10px]"
                  onClick={() => updateProgress(r.id, Math.max(0, r.progress - 10))}
                >
                  −10%
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-6 flex-1 text-[10px]"
                  onClick={() => updateProgress(r.id, Math.min(100, r.progress + 10))}
                >
                  +10%
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-6 text-[10px] text-emerald-600 dark:text-emerald-400"
                  onClick={() => {
                    completeMentorship(r.id)
                    toast.success('🎉 Mentorship completed!')
                  }}
                  aria-label="Mark complete"
                >
                  <Check className="h-3 w-3" />
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-6 text-[10px] text-rose-600 dark:text-rose-400"
                  onClick={() => {
                    cancelRequest(r.id)
                    toast.info('Mentorship cancelled.')
                  }}
                  aria-label="Cancel mentorship"
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            </div>
          )}

          {r.status === 'completed' && (
            <p className="mt-1 flex items-center gap-1 text-[10px] text-emerald-600 dark:text-emerald-400">
              <Award className="h-3 w-3" /> Completed — great work!
            </p>
          )}
        </div>
      ))}
    </div>
  )
}

/* ── Main section ─────────────────────────────────────────────────── */

export function MentorshipSection() {
  const [requestTarget, setRequestTarget] = React.useState<Mentor | null>(null)
  const [filter, setFilter] = React.useState<MentorSpecialty | 'All'>('All')

  const filtered = React.useMemo(
    () =>
      filter === 'All'
        ? MOCK_MENTORS
        : MOCK_MENTORS.filter((m) => m.specialties.includes(filter)),
    [filter],
  )

  return (
    <section aria-label="Mentorship" className="space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Find a Mentor */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Find a Mentor
            </h3>
            <Badge variant="outline" className="ml-auto text-[10px]">
              {MOCK_MENTORS.length} available
            </Badge>
          </div>

          {/* Filter chips */}
          <div className="flex flex-wrap gap-1">
            <button
              type="button"
              onClick={() => setFilter('All')}
              className={cn(
                'rounded-full px-2.5 py-1 text-[10px] font-medium transition',
                filter === 'All'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/70',
              )}
            >
              All
            </button>
            {SPECIALTIES.map((s) => (
              <button
                type="button"
                key={s.id}
                onClick={() => setFilter(s.id)}
                className={cn(
                  'flex items-center gap-0.5 rounded-full px-2.5 py-1 text-[10px] font-medium transition',
                  filter === s.id
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground hover:bg-muted/70',
                )}
              >
                <span aria-hidden>{s.emoji}</span>
                {s.id}
              </button>
            ))}
          </div>

          <div className="grid max-h-[28rem] gap-2 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            {filtered.map((m) => (
              <MentorCard key={m.id} mentor={m} onRequest={setRequestTarget} />
            ))}
            {filtered.length === 0 && (
              <div className="col-span-full rounded-xl border border-dashed border-border py-8 text-center text-xs text-muted-foreground">
                No mentors in this specialty yet.
              </div>
            )}
          </div>
        </div>

        {/* Become a Mentor */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Become a Mentor
            </h3>
          </div>
          <BecomeMentorForm />
        </div>
      </div>

      {/* Active mentorships */}
      <div className="space-y-3 rounded-2xl border border-border bg-card/60 p-4">
        <div className="flex items-center gap-2">
          <Heart className="h-4 w-4 text-rose-500" />
          <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Active Mentorships
          </h3>
        </div>
        <ActiveMentorships />
      </div>

      <RequestDialog
        mentor={requestTarget}
        onOpenChange={(v) => !v && setRequestTarget(null)}
      />
    </section>
  )
}

export default MentorshipSection
