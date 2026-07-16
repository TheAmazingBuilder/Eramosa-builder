'use client'

/**
 * CommunityPage — full-screen community overlay.
 *
 * Props: { open, onClose }
 *
 * Architecture (real-data only):
 *   • All data comes from the `/api/community/*` Prisma-backed routes.
 *   • Auth is provided by `useAuth()` (Supabase GitHub OAuth when configured,
 *     local Prisma email/password otherwise).
 *   • The page no longer ships with any hardcoded mock user content. When
 *     the DB is empty, sections show empty-state UI ("No X yet — be the
 *     first!").
 *
 * Sections:
 *   • Header with AuthButton
 *   • Hero with live community stats (members / READMEs / likes)
 *   • Stats strip (4 cards: READMEs published, profiles shared, likes, comments)
 *   • Trending technologies (top 10 from real profile techs)
 *   • Top contributors (top 5 by README count, real users)
 *   • Daily challenge (platform content, not user data)
 *   • Community challenges (platform content)
 *   • Recent activity feed (real merged activity)
 *   • Hall of fame (derived from top contributors)
 *   • Leaderboard (real)
 *   • Mentorship (platform content)
 *   • Pinned community templates (platform content)
 *   • Community badges (badge definitions — what CAN be earned)
 *   • 5 tabs:
 *       - Gallery — community README profiles (real)
 *       - Feedback — comment wall (real)
 *       - Feature Requests — community roadmap (real)
 *       - Events — upcoming hackathons / live reviews / workshops (real)
 *       - README of Week — current winner + vote + past winners (real)
 *   • Newsletter signup
 */
import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowLeft, Heart, MessageCircle, Download, FileText, TrendingUp,
  Crown, ThumbsUp, Send, Search, Sparkles, Star,
  Flame, Award, Zap, Lightbulb, Calendar, Mail, Loader2, RefreshCw,
  LogIn, Trophy, Users, Clock, MapPin, Gift, Plus, Check,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

import { AuthButton } from './auth-button'
import { XpBadge } from './xp-badge'
import { DailyChallengeCard } from './daily-challenge-card'
import { LeaderboardSection } from './leaderboard-section'
import { MentorshipSection } from './mentorship-section'
import { SocialShareBar } from './social-share-bar'
import {
  type CommunityProfile,
  type CommunityComment,
  type FeatureRequest,
  type CommunityEvent,
  type EventType,
  type CommunityHeroStats,
  type TrendingTech,
  type TopContributor,
  type CommunityActivityItem,
  type ReadmeOfWeek,
} from '@/lib/builder/supabase-client'
import { useAuth } from '@/lib/builder/use-auth'

interface CommunityPageProps {
  open: boolean
  onClose: () => void
}

/* ── Platform-curated content (NOT user data) ─────────────────────── */
/* These are platform-defined concepts (badges you can earn, community
 * challenges hosted by Eramosa). They are not fake user content. */

const PLATFORM_CHALLENGES = [
  { id: 1, emoji: '🎨', title: 'Best Banner Design', description: 'Create the most creative custom banner using the Banner Generator.', status: 'active', reward: 'Featured spot' },
  { id: 2, emoji: '🤖', title: 'AI Bio Master', description: 'Write the funniest AI-generated bio. Community votes for the winner.', status: 'active', reward: 'Badge + pin' },
  { id: 3, emoji: '🌍', title: 'Multi-language README', description: 'Submit a README in 3+ languages. Most creative translation wins.', status: 'active', reward: 'Hall of Fame' },
] as const

/** Badge definitions — what badges CAN be earned (not who has them). */
const BADGE_DEFINITIONS = [
  { emoji: '🌱', name: 'First README', description: 'Publish your first README', color: 'from-emerald-500/20 to-emerald-500/5', ring: 'ring-emerald-500/30' },
  { emoji: '🔥', name: '7-Day Streak', description: 'Edit a README 7 days in a row', color: 'from-orange-500/20 to-orange-500/5', ring: 'ring-orange-500/30' },
  { emoji: '❤️', name: '100 Likes', description: 'Receive 100 likes on your profiles', color: 'from-rose-500/20 to-rose-500/5', ring: 'ring-rose-500/30' },
  { emoji: '💬', name: 'Conversation Starter', description: 'Post 25 comments', color: 'from-amber-500/20 to-amber-500/5', ring: 'ring-amber-500/30' },
  { emoji: '🏆', name: 'Hackathon Winner', description: 'Win a community hackathon', color: 'from-yellow-500/20 to-yellow-500/5', ring: 'ring-yellow-500/30' },
  { emoji: '🚀', name: 'Featured', description: 'Get a README featured in a collection', color: 'from-sky-500/20 to-sky-500/5', ring: 'ring-sky-500/30' },
  { emoji: '🛠️', name: 'Widget Master', description: 'Embed all 6 widget types', color: 'from-violet-500/20 to-violet-500/5', ring: 'ring-violet-500/30' },
  { emoji: '👑', name: 'README of the Week', description: 'Win the weekly README vote', color: 'from-fuchsia-500/20 to-fuchsia-500/5', ring: 'ring-fuchsia-500/30' },
] as const

/** Visual metadata for the Events tab filter chips + cards. */
const EVENT_TYPE_META: Record<EventType, { label: string; emoji: string; badge: string; chip: string }> = {
  'hackathon': {
    label: 'Hackathon', emoji: '🏆',
    badge: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
    chip: 'data-[active=true]:bg-amber-500 data-[active=true]:text-white',
  },
  'live-review': {
    label: 'Live Review', emoji: '🎙️',
    badge: 'bg-rose-500/15 text-rose-700 dark:text-rose-300',
    chip: 'data-[active=true]:bg-rose-500 data-[active=true]:text-white',
  },
  'workshop': {
    label: 'Workshop', emoji: '🛠️',
    badge: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
    chip: 'data-[active=true]:bg-emerald-500 data-[active=true]:text-white',
  },
}

const EVENT_FILTERS: { value: 'all' | EventType; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'hackathon', label: 'Hackathons' },
  { value: 'live-review', label: 'Live Reviews' },
  { value: 'workshop', label: 'Workshops' },
]

/* ── Generic API list hook (loading / error / refetch) ────────────── */

interface ApiListState<T> {
  data: T[]
  loading: boolean
  error: string | null
  refetch: () => void
  setData: (updater: (prev: T[]) => T[]) => void
}

/**
 * `useApiList` — fetch a list endpoint when `enabled` is true. Returns
 * loading/error/refetch and a `setData` mutator so callers can do optimistic
 * updates without a full refetch.
 */
function useApiList<T>(url: string | null, enabled: boolean): ApiListState<T> {
  const [data, setData] = React.useState<T[]>([])
  const [loading, setLoading] = React.useState(enabled)
  const [error, setError] = React.useState<string | null>(null)
  const [nonce, setNonce] = React.useState(0)

  React.useEffect(() => {
    if (!enabled || !url) {
      setLoading(false)
      return
    }
    let cancelled = false
    setLoading(true)
    setError(null)
    fetch(url, { cache: 'no-store' })
      .then(async (r) => {
        if (!r.ok) throw new Error(`Request failed (${r.status})`)
        const json = await r.json()
        if (cancelled) return
        // The community routes return { profiles: [] } / { comments: [] } / etc.
        // Find the first array property.
        const arr = Object.values(json).find((v) => Array.isArray(v)) as T[] | undefined
        setData(arr ?? [])
      })
      .catch((err) => {
        if (cancelled) return
        setError(err instanceof Error ? err.message : 'Failed to load.')
      })
      .finally(() => !cancelled && setLoading(false))
    return () => { cancelled = true }
  }, [url, enabled, nonce])

  return {
    data,
    loading,
    error,
    refetch: () => setNonce((n) => n + 1),
    setData: (updater) => setData((prev) => updater(prev)),
  }
}

/** Generic single-object API hook (for /stats, /readme-of-week, etc.). */
function useApiObject<T>(url: string | null, enabled: boolean): {
  data: T | null
  loading: boolean
  error: string | null
  refetch: () => void
} {
  const [data, setData] = React.useState<T | null>(null)
  const [loading, setLoading] = React.useState(enabled)
  const [error, setError] = React.useState<string | null>(null)
  const [nonce, setNonce] = React.useState(0)

  React.useEffect(() => {
    if (!enabled || !url) {
      setLoading(false)
      return
    }
    let cancelled = false
    setLoading(true)
    setError(null)
    fetch(url, { cache: 'no-store' })
      .then(async (r) => {
        if (!r.ok) throw new Error(`Request failed (${r.status})`)
        const json = await r.json()
        if (cancelled) return
        setData(json as T)
      })
      .catch((err) => {
        if (cancelled) return
        setError(err instanceof Error ? err.message : 'Failed to load.')
      })
      .finally(() => !cancelled && setLoading(false))
    return () => { cancelled = true }
  }, [url, enabled, nonce])

  return { data, loading, error, refetch: () => setNonce((n) => n + 1) }
}

/* ── Small UI primitives ──────────────────────────────────────────── */

function HeroStat({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex items-baseline gap-1.5">
      <span className="text-2xl font-bold tracking-tight">{value}</span>
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  )
}

function SectionHeader({ icon: Icon, title, accent }: { icon: React.ComponentType<{ className?: string }>; title: string; accent: string }) {
  return (
    <div className="mb-4 flex items-center gap-2">
      <Icon className={cn('h-4 w-4', accent)} />
      <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">{title}</h3>
    </div>
  )
}

function CenteredSpinner({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border py-12 text-muted-foreground">
      <Loader2 className="h-5 w-5 animate-spin text-primary" />
      <span className="text-xs">{label}</span>
    </div>
  )
}

function ErrorRetry({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-rose-500/40 bg-rose-500/5 py-10 text-center">
      <p className="max-w-xs text-xs text-rose-600 dark:text-rose-400">{message}</p>
      <Button size="sm" variant="outline" onClick={onRetry} className="gap-1.5">
        <RefreshCw className="h-3.5 w-3.5" />
        Retry
      </Button>
    </div>
  )
}

/** Inline "Sign in to <action>" prompt — shown when no user is signed in. */
function SignInPrompt({ action, compact = false }: { action: string; compact?: boolean }) {
  return (
    <div className={cn(
      'flex items-center gap-2 rounded-lg border border-dashed border-primary/40 bg-primary/5',
      compact ? 'px-3 py-2' : 'px-4 py-3',
    )}>
      <LogIn className="h-4 w-4 shrink-0 text-primary" />
      <span className="flex-1 text-xs text-muted-foreground">
        <span className="font-medium text-foreground">Sign in</span> to {action}.
      </span>
      <AuthButton />
    </div>
  )
}

function EmptyState({ icon: Icon, message }: { icon: React.ComponentType<{ className?: string }>; message: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border py-10 text-center">
      <Icon className="h-6 w-6 text-muted-foreground/60" />
      <p className="max-w-xs text-xs text-muted-foreground">{message}</p>
    </div>
  )
}

/* ── Submit Profile dialog (Gallery tab) ──────────────────────────── */

function SubmitProfileDialog({
  open, onOpenChange, onSubmit,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  onSubmit: (data: { name: string; username: string; bio: string; techs: string[] }) => Promise<void>
}) {
  const [name, setName] = React.useState('')
  const [username, setUsername] = React.useState('')
  const [bio, setBio] = React.useState('')
  const [techs, setTechs] = React.useState('')
  const [busy, setBusy] = React.useState(false)

  const reset = () => { setName(''); setUsername(''); setBio(''); setTechs('') }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (busy) return
    setBusy(true)
    try {
      await onSubmit({
        name: name.trim(),
        username: username.trim().replace(/^@/, ''),
        bio: bio.trim(),
        techs: techs.split(',').map((t) => t.trim()).filter(Boolean).slice(0, 12),
      })
      reset()
      onOpenChange(false)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to submit.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(v) => { onOpenChange(v); if (!v) reset() }}>
      <DialogContent className="max-w-md p-0 shadow-2xl">
        <DialogHeader className="border-b border-border px-6 pb-4 pt-6">
          <DialogTitle className="text-lg">Submit your README</DialogTitle>
          <DialogDescription className="text-xs">
            Show off your README to the community. Others can like and discover your work.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-3 px-6 py-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="sp-name" className="text-xs">Display name *</Label>
              <Input id="sp-name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Ada Lovelace" className="h-9 text-sm" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="sp-username" className="text-xs">Username *</Label>
              <Input id="sp-username" required value={username} onChange={(e) => setUsername(e.target.value)} placeholder="ada-l" className="h-9 text-sm" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="sp-bio" className="text-xs">Bio * <span className="text-muted-foreground">({bio.length}/600)</span></Label>
            <Textarea id="sp-bio" required maxLength={600} value={bio} onChange={(e) => setBio(e.target.value)} rows={3} placeholder="A short bio — what you build, what you love." className="resize-none text-sm" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="sp-techs" className="text-xs">Tech stack <span className="text-muted-foreground">(comma-separated)</span></Label>
            <Input id="sp-techs" value={techs} onChange={(e) => setTechs(e.target.value)} placeholder="TypeScript, Next.js, Prisma" className="h-9 text-sm" />
          </div>
          <DialogFooter className="gap-2 pt-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" size="sm" disabled={busy} className="gap-1.5">
              {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Submit
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

/* ── Submit Feature dialog (Feature Requests tab) ─────────────────── */

function SubmitFeatureDialog({
  open, onOpenChange, onSubmit,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  onSubmit: (data: { title: string; description: string; category: string }) => Promise<void>
}) {
  const [title, setTitle] = React.useState('')
  const [description, setDescription] = React.useState('')
  const [category, setCategory] = React.useState('UX')
  const [busy, setBusy] = React.useState(false)

  const reset = () => { setTitle(''); setDescription(''); setCategory('UX') }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (busy) return
    setBusy(true)
    try {
      await onSubmit({ title: title.trim(), description: description.trim(), category })
      reset()
      onOpenChange(false)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to submit.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(v) => { onOpenChange(v); if (!v) reset() }}>
      <DialogContent className="max-w-md p-0 shadow-2xl">
        <DialogHeader className="border-b border-border px-6 pb-4 pt-6">
          <DialogTitle className="text-lg">Request a feature</DialogTitle>
          <DialogDescription className="text-xs">
            Tell us what you&apos;d love to see in Eramosa. The community can upvote your request.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-3 px-6 py-4">
          <div className="space-y-1.5">
            <Label htmlFor="sf-title" className="text-xs">Title * <span className="text-muted-foreground">({title.length}/140)</span></Label>
            <Input id="sf-title" required maxLength={140} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Drag-and-drop tech stack reordering" className="h-9 text-sm" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="sf-desc" className="text-xs">Description * <span className="text-muted-foreground">({description.length}/1000)</span></Label>
            <Textarea id="sf-desc" required maxLength={1000} value={description} onChange={(e) => setDescription(e.target.value)} rows={4} placeholder="Explain the problem and your proposed solution." className="resize-none text-sm" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="sf-cat" className="text-xs">Category</Label>
            <select
              id="sf-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              <option value="UX">UX</option>
              <option value="Themes">Themes</option>
              <option value="Export">Export</option>
              <option value="API">API</option>
              <option value="AI">AI</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <DialogFooter className="gap-2 pt-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" size="sm" disabled={busy} className="gap-1.5">
              {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Submit
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

/* ── Newsletter section ───────────────────────────────────────────── */

function NewsletterSection() {
  const [email, setEmail] = React.useState('')
  const [busy, setBusy] = React.useState(false)

  const subscribe = async (e: React.FormEvent) => {
    e.preventDefault()
    const value = email.trim()
    if (!value) return
    setBusy(true)
    try {
      const res = await fetch('/api/community/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: value }),
      })
      const data = await res.json().catch(() => null)
      if (!res.ok) throw new Error(data?.error ?? 'Subscription failed.')
      toast.success(data?.alreadySubscribed ? "You're already subscribed!" : 'Subscribed! 🎉')
      setEmail('')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Subscription failed.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="mt-10 overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-primary/10 via-primary/5 to-transparent p-6 sm:p-8">
      <div className="grid items-center gap-6 sm:grid-cols-2">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <Mail className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Community newsletter
            </h3>
          </div>
          <h4 className="text-xl font-bold tracking-tight">
            Get the best Eramosa READMEs in your inbox.
          </h4>
          <p className="mt-2 text-sm text-muted-foreground">
            Weekly drop: featured profiles, new templates, hackathon reminders, and the README-of-the-week winner. No spam, unsubscribe anytime.
          </p>
        </div>
        <form onSubmit={subscribe} className="flex flex-col gap-2 sm:items-end">
          <div className="flex w-full flex-col gap-2 sm:flex-row">
            <Input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="h-9 text-sm"
            />
            <Button type="submit" size="sm" disabled={busy} className="gap-1.5 sm:w-auto">
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Mail className="h-3.5 w-3.5" />}
              Subscribe
            </Button>
          </div>
          <p className="text-[10px] text-muted-foreground">No spam. Unsubscribe anytime.</p>
        </form>
      </div>
    </section>
  )
}

/* ── Main component ───────────────────────────────────────────────── */

function CommunityPage({ open, onClose }: CommunityPageProps) {
  const { user } = useAuth()
  const [search, setSearch] = React.useState('')

  // Live data — all from real API routes.
  const statsQ = useApiObject<{ hero: CommunityHeroStats; statStrip: Array<{ key: string; label: string; value: number }>; trending: TrendingTech[] }>(
    '/api/community/stats', open,
  )
  const contributorsQ = useApiList<TopContributor>('/api/community/contributors?limit=5', open)
  const activityQ = useApiList<CommunityActivityItem>('/api/community/activity?limit=20', open)
  const readmeOfWeekQ = useApiObject<ReadmeOfWeek>('/api/community/readme-of-week', open)

  // README of Week local vote state (only tracks this session).
  const [voted, setVoted] = React.useState(false)
  const voteCount = readmeOfWeekQ.data?.current?.votes ?? 0
  const [localVoteBoost, setLocalVoteBoost] = React.useState(0)

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 overflow-y-auto bg-background"
          role="dialog"
          aria-modal="true"
          aria-label="Eramosa Community"
        >
          {/* Header (with AuthButton on the right) */}
          <header className="sticky top-0 z-10 border-b border-border bg-background/80 backdrop-blur-md">
            <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
              <Button variant="ghost" size="sm" onClick={onClose} className="gap-1.5">
                <ArrowLeft className="h-4 w-4" />
                <span className="hidden sm:inline">Back to builder</span>
                <span className="sm:hidden">Back</span>
              </Button>
              <h1 className="flex items-center gap-2 text-base font-bold tracking-tight sm:text-lg">
                <Sparkles className="h-5 w-5 text-primary" />
                Eramosa Community
                <XpBadge compact />
              </h1>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="hidden gap-1 text-[10px] text-emerald-600 dark:text-emerald-400 sm:inline-flex">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Live
                </Badge>
                <AuthButton />
              </div>
            </div>
          </header>

          <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
            {/* Hero */}
            <motion.section
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="relative overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-primary/10 via-primary/5 to-transparent p-8 sm:p-12"
            >
              <div className="relative z-10">
                <Badge variant="secondary" className="mb-3 gap-1">
                  <Flame className="h-3 w-3" />
                  Live community
                </Badge>
                <h2 className="max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">
                  Where README makers ship, share & shine.
                </h2>
                <p className="mt-3 max-w-xl text-sm text-muted-foreground">
                  Browse community profiles, give feedback, vote for the README of the week, and discover trending tech stacks.
                </p>
                <div className="mt-5 flex flex-wrap gap-4 text-sm">
                  <HeroStat
                    value={(statsQ.data?.hero.members ?? 0).toLocaleString()}
                    label="members"
                  />
                  <HeroStat
                    value={(statsQ.data?.hero.readmes ?? 0).toLocaleString()}
                    label="READMEs"
                  />
                  <HeroStat
                    value={(statsQ.data?.hero.likes ?? 0).toLocaleString()}
                    label="likes"
                  />
                </div>
              </div>
              <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-primary/20 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-16 -left-16 h-56 w-56 rounded-full bg-primary/10 blur-3xl" />
            </motion.section>

            {/* Stats strip */}
            <section className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
              {(statsQ.data?.statStrip ?? []).map((s) => {
                const Icon = s.key === 'readmes' || s.key === 'exports'
                  ? FileText
                  : s.key === 'likes' ? Heart : MessageCircle
                const color = s.key === 'readmes' || s.key === 'exports'
                  ? 'text-sky-500'
                  : s.key === 'likes' ? 'text-rose-500' : 'text-amber-500'
                return (
                  <div key={s.key} className="rounded-xl border border-border bg-card p-4">
                    <Icon className={cn('mb-2 h-5 w-5', color)} />
                    <div className="text-2xl font-bold leading-none">{s.value.toLocaleString()}</div>
                    <div className="mt-1 text-[11px] text-muted-foreground">{s.label}</div>
                  </div>
                )
              })}
              {statsQ.loading && !statsQ.data && (
                <div className="col-span-2 rounded-xl border border-dashed border-border py-8 text-center text-xs text-muted-foreground lg:col-span-4">
                  Loading stats…
                </div>
              )}
            </section>

            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              {/* Trending technologies */}
              <section className="rounded-2xl border border-border bg-card p-5">
                <div className="mb-4 flex items-center gap-2">
                  <Zap className="h-4 w-4 text-primary" />
                  <h3 className="text-sm font-semibold">Trending technologies</h3>
                </div>
                {statsQ.loading && <CenteredSpinner label="Loading trending tech…" />}
                {statsQ.error && !statsQ.loading && <ErrorRetry message={statsQ.error} onRetry={statsQ.refetch} />}
                {!statsQ.loading && !statsQ.error && (statsQ.data?.trending?.length ?? 0) === 0 && (
                  <EmptyState icon={Zap} message="No tech tags yet. Be the first to submit a README with a tech stack!" />
                )}
                {!statsQ.loading && !statsQ.error && (statsQ.data?.trending?.length ?? 0) > 0 && (
                  <div className="space-y-2">
                    {statsQ.data!.trending.map((t, i) => (
                      <div key={t.name} className="flex items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-muted/40">
                        <span className="w-5 font-mono text-xs text-muted-foreground">{i + 1}</span>
                        <span className="flex-1 text-sm font-medium">{t.name}</span>
                        <span className="font-mono text-xs text-muted-foreground">{t.count.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Top contributors */}
              <section className="rounded-2xl border border-border bg-card p-5">
                <div className="mb-4 flex items-center gap-2">
                  <Award className="h-4 w-4 text-primary" />
                  <h3 className="text-sm font-semibold">Top contributors</h3>
                </div>
                {contributorsQ.loading && <CenteredSpinner label="Loading contributors…" />}
                {contributorsQ.error && !contributorsQ.loading && <ErrorRetry message={contributorsQ.error} onRetry={contributorsQ.refetch} />}
                {!contributorsQ.loading && !contributorsQ.error && contributorsQ.data.length === 0 && (
                  <EmptyState icon={Award} message="No contributors yet. Be the first to submit a README!" />
                )}
                {!contributorsQ.loading && !contributorsQ.error && contributorsQ.data.length > 0 && (
                  <div className="space-y-3">
                    {contributorsQ.data.map((c, i) => (
                      <div key={c.userId ?? c.username} className="flex items-center gap-3">
                        <span className="w-4 text-center font-mono text-xs text-muted-foreground">{i + 1}</span>
                        <Avatar className="h-9 w-9 border border-border">
                          <AvatarImage src={c.avatarUrl ?? `https://i.pravatar.cc/80?u=${c.username}`} alt={c.name} />
                          <AvatarFallback>{c.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="truncate text-sm font-medium">{c.name}</div>
                          <div className="truncate text-[11px] text-muted-foreground">@{c.username}</div>
                        </div>
                        <div className="text-right">
                          <div className="font-mono text-sm font-semibold">{c.readmes}</div>
                          <div className="text-[9px] uppercase tracking-wider text-muted-foreground">READMEs</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>

            {/* Daily Challenge (platform content) */}
            <section className="mt-8">
              <DailyChallengeCard />
            </section>

            {/* Community Challenges (platform-curated) */}
            <section className="mt-8">
              <SectionHeader icon={Flame} title="Community Challenges" accent="text-orange-500" />
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {PLATFORM_CHALLENGES.map((ch) => (
                  <div key={ch.id} className="rounded-xl border border-border bg-card p-4 shadow-sm transition hover:border-primary/30">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-2xl">{ch.emoji}</span>
                      <span className={cn('rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide', ch.status === 'active' ? 'bg-emerald-500/15 text-emerald-500' : 'bg-muted text-muted-foreground')}>
                        {ch.status}
                      </span>
                    </div>
                    <h4 className="text-sm font-semibold">{ch.title}</h4>
                    <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{ch.description}</p>
                    <div className="mt-3 flex items-center justify-between text-[10px] text-muted-foreground">
                      <span className="inline-flex items-center gap-1"><Gift className="h-3 w-3" /> Reward</span>
                      <span className="font-medium text-primary">{ch.reward}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Activity Feed (real) */}
            <section className="mt-8">
              <SectionHeader icon={Zap} title="Recent Activity" accent="text-amber-500" />
              {activityQ.loading && <CenteredSpinner label="Loading activity…" />}
              {activityQ.error && !activityQ.loading && <ErrorRetry message={activityQ.error} onRetry={activityQ.refetch} />}
              {!activityQ.loading && !activityQ.error && activityQ.data.length === 0 && (
                <EmptyState icon={Zap} message="No activity yet. Be the first to submit a profile, post a comment, or join an event!" />
              )}
              {!activityQ.loading && !activityQ.error && activityQ.data.length > 0 && (
                <div className="space-y-2">
                  {activityQ.data.map((a) => (
                    <div key={a.id} className="flex items-center gap-3 rounded-lg border border-border bg-card/60 p-3 text-xs">
                      <Avatar className="h-7 w-7 border border-border">
                        <AvatarImage src={a.avatarUrl ?? `https://i.pravatar.cc/40?u=${a.user}`} alt={a.user} />
                        <AvatarFallback>{a.user.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <span className="font-medium">{a.user}</span>
                        <span className="text-muted-foreground"> {a.action} </span>
                        <span className="font-medium text-primary">{a.target}</span>
                      </div>
                      <span className="shrink-0 text-[10px] text-muted-foreground">{timeAgo(a.createdAt)}</span>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Hall of Fame (derived from top contributors) */}
            <section className="mt-8">
              <SectionHeader icon={Crown} title="Hall of Fame" accent="text-amber-500" />
              {contributorsQ.loading && <CenteredSpinner label="Loading hall of fame…" />}
              {!contributorsQ.loading && contributorsQ.data.length === 0 && (
                <EmptyState icon={Crown} message="No hall of famers yet. The top contributors will appear here." />
              )}
              {!contributorsQ.loading && contributorsQ.data.length > 0 && (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {contributorsQ.data.slice(0, 4).map((c, i) => {
                    const trophy = ['🏆', '👑', '🥇', '🥈'][i] ?? '⭐'
                    const title = ['README Pioneer', 'Top Contributor', 'Community MVP', 'Rising Star'][i] ?? 'Contributor'
                    return (
                      <div key={c.userId ?? c.username} className="flex flex-col items-center rounded-xl border border-border bg-gradient-to-br from-card to-muted/20 p-4 text-center shadow-sm">
                        <div className="text-3xl mb-2">{trophy}</div>
                        <Avatar className="h-12 w-12 border-2 border-amber-500/30">
                          <AvatarImage src={c.avatarUrl ?? `https://i.pravatar.cc/80?u=${c.username}`} alt={c.name} />
                          <AvatarFallback>{c.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div className="mt-2 text-sm font-semibold">{c.name}</div>
                        <div className="text-[10px] text-muted-foreground">{title}</div>
                        <div className="mt-1 text-[10px] font-medium text-amber-500">{c.readmes} READMEs · {c.totalLikes} likes</div>
                      </div>
                    )
                  })}
                </div>
              )}
            </section>

            {/* Leaderboard */}
            <section className="mt-8">
              <LeaderboardSection />
            </section>

            {/* Mentorship */}
            <section className="mt-8">
              <MentorshipSection />
            </section>

            {/* Community Badges (definitions, not user data) */}
            <section className="mt-8">
              <SectionHeader icon={Trophy} title="Community Badges" accent="text-amber-500" />
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {BADGE_DEFINITIONS.map((b) => (
                  <div
                    key={b.name}
                    className={cn(
                      'flex items-center gap-3 rounded-xl border border-border bg-gradient-to-br p-3 ring-1 ring-inset',
                      b.color, b.ring,
                    )}
                  >
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-background/70 text-lg">
                      {b.emoji}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold">{b.name}</div>
                      <div className="truncate text-[10px] text-muted-foreground">{b.description}</div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Tabs: Gallery / Feedback / Feature Requests / Events / README of Week */}
            <section className="mt-8">
              <Tabs defaultValue="gallery">
                <TabsList className="w-full justify-start overflow-x-auto">
                  <TabsTrigger value="gallery" className="gap-1.5">
                    <Sparkles className="h-3.5 w-3.5" />
                    Gallery
                  </TabsTrigger>
                  <TabsTrigger value="feedback" className="gap-1.5">
                    <MessageCircle className="h-3.5 w-3.5" />
                    Feedback
                  </TabsTrigger>
                  <TabsTrigger value="features" className="gap-1.5">
                    <Lightbulb className="h-3.5 w-3.5" />
                    Feature Requests
                  </TabsTrigger>
                  <TabsTrigger value="events" className="gap-1.5">
                    <Calendar className="h-3.5 w-3.5" />
                    Events
                  </TabsTrigger>
                  <TabsTrigger value="week" className="gap-1.5">
                    <Crown className="h-3.5 w-3.5" />
                    README of Week
                  </TabsTrigger>
                </TabsList>

                {/* Gallery tab */}
                <TabsContent value="gallery" className="mt-4 space-y-4">
                  <GalleryTab authed={!!user} search={search} setSearch={setSearch} />
                </TabsContent>

                {/* Feedback tab */}
                <TabsContent value="feedback" className="mt-4 space-y-4">
                  <FeedbackTab authed={!!user} />
                </TabsContent>

                {/* Feature Requests tab */}
                <TabsContent value="features" className="mt-4 space-y-4">
                  <FeaturesTab authed={!!user} />
                </TabsContent>

                {/* Events tab */}
                <TabsContent value="events" className="mt-4 space-y-4">
                  <EventsTab authed={!!user} />
                </TabsContent>

                {/* README of Week tab */}
                <TabsContent value="week" className="mt-4 space-y-4">
                  {readmeOfWeekQ.loading && <CenteredSpinner label="Loading README of the week…" />}
                  {readmeOfWeekQ.error && !readmeOfWeekQ.loading && (
                    <ErrorRetry message={readmeOfWeekQ.error} onRetry={readmeOfWeekQ.refetch} />
                  )}
                  {!readmeOfWeekQ.loading && !readmeOfWeekQ.error && !readmeOfWeekQ.data?.current && (
                    <EmptyState icon={Crown} message="No README of the Week yet. Submit your README to the gallery — the most-liked one wins!" />
                  )}
                  {!readmeOfWeekQ.loading && !readmeOfWeekQ.error && readmeOfWeekQ.data?.current && (
                    <>
                      <div className="relative overflow-hidden rounded-2xl border-2 border-amber-500/40 bg-gradient-to-br from-amber-500/10 to-transparent p-6">
                        <div className="absolute right-4 top-4">
                          <Crown className="h-8 w-8 text-amber-500 drop-shadow-[0_0_10px_rgba(245,158,11,0.5)]" />
                        </div>
                        <div className="flex items-start gap-4">
                          <Avatar className="h-16 w-16 border-2 border-amber-500/40">
                            <AvatarImage src={readmeOfWeekQ.data.current.avatarUrl ?? `https://i.pravatar.cc/80?u=${readmeOfWeekQ.data.current.username}`} alt={readmeOfWeekQ.data.current.name} />
                            <AvatarFallback>{readmeOfWeekQ.data.current.name.charAt(0)}</AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <Badge variant="secondary" className="mb-1 gap-1 bg-amber-500/15 text-amber-700 dark:text-amber-300">
                              <Star className="h-3 w-3 fill-current" />
                              This week&apos;s winner
                            </Badge>
                            <h3 className="text-lg font-bold">{readmeOfWeekQ.data.current.title}</h3>
                            <p className="mt-1 text-xs text-muted-foreground">
                              by @{readmeOfWeekQ.data.current.username}
                            </p>
                            <p className="mt-2 text-sm text-muted-foreground">{readmeOfWeekQ.data.current.excerpt}</p>
                            <div className="mt-3 flex flex-wrap gap-1.5">
                              {readmeOfWeekQ.data.current.techs.map((t) => (
                                <Badge key={t} variant="outline" className="text-[10px]">{t}</Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                        <div className="mt-4 flex items-center justify-between">
                          <span className="font-mono text-sm text-muted-foreground">
                            {(voteCount + localVoteBoost).toLocaleString()} likes
                          </span>
                          <Button
                            size="sm"
                            onClick={() => {
                              if (voted) return
                              setVoted(true)
                              setLocalVoteBoost((c) => c + 1)
                              toast.success('Thanks for supporting this README!')
                            }}
                            disabled={voted}
                            className="gap-1.5"
                          >
                            <Crown className="h-3.5 w-3.5" />
                            {voted ? 'Voted' : 'Like this README'}
                          </Button>
                        </div>
                      </div>

                      {readmeOfWeekQ.data.past.length > 0 && (
                        <div>
                          <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                            Top READMEs
                          </h4>
                          <div className="space-y-1.5">
                            {readmeOfWeekQ.data.past.map((w) => (
                              <div
                                key={w.id}
                                className="flex items-center justify-between rounded-lg border border-border bg-card px-3 py-2 text-sm"
                              >
                                <div>
                                  <div className="font-medium">{w.title}</div>
                                  <div className="text-[11px] text-muted-foreground">by {w.name}</div>
                                </div>
                                <Badge variant="outline" className="text-[10px]">{w.votes} likes</Badge>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </TabsContent>
              </Tabs>
            </section>

            {/* Social share */}
            <section className="mt-8">
              <SocialShareBar />
            </section>

            {/* Newsletter signup */}
            <NewsletterSection />

            {/* Footer */}
            <div className="mt-10 border-t border-border pt-6 text-center text-xs text-muted-foreground">
              Community data is live — fetched from the Eramosa community API. Sign in to post, like, vote, and join events.
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/* ── Gallery tab ──────────────────────────────────────────────────── */

function GalleryTab({
  authed, search, setSearch,
}: {
  authed: boolean
  search: string
  setSearch: (v: string) => void
}) {
  const [submitOpen, setSubmitOpen] = React.useState(false)
  const { data: apiProfiles, loading, error, refetch, setData } = useApiList<CommunityProfile>(
    '/api/community/profiles?limit=40',
    true,
  )

  const [busyId, setBusyId] = React.useState<string | null>(null)

  const toggleLike = async (p: CommunityProfile) => {
    if (!authed) {
      toast.info('Sign in to like profiles.')
      return
    }
    // Optimistic update.
    setData((prev) => prev.map((x) => x.id === p.id
      ? { ...x, likedByMe: !x.likedByMe, likes: x.likes + (x.likedByMe ? -1 : 1) }
      : x))
    setBusyId(p.id)
    try {
      const res = await fetch(`/api/community/profiles/${p.id}/like`, { method: 'POST' })
      const data = await res.json().catch(() => null)
      if (!res.ok) throw new Error(data?.error ?? 'Failed to toggle like.')
      setData((prev) => prev.map((x) => x.id === p.id ? { ...x, likes: data.likes, likedByMe: data.liked } : x))
    } catch (err) {
      setData((prev) => prev.map((x) => x.id === p.id
        ? { ...x, likedByMe: !x.likedByMe, likes: x.likes + (x.likedByMe ? -1 : 1) }
        : x))
      toast.error(err instanceof Error ? err.message : 'Failed to toggle like.')
    } finally {
      setBusyId(null)
    }
  }

  const submitProfile = async (input: { name: string; username: string; bio: string; techs: string[] }) => {
    if (!authed) {
      toast.info('Sign in to submit your README.')
      return
    }
    const res = await fetch('/api/community/profiles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    })
    const data = await res.json().catch(() => null)
    if (!res.ok) throw new Error(data?.error ?? 'Failed to submit.')
    setData((prev) => [data.profile, ...prev])
    toast.success('Your README is now in the gallery!')
  }

  const filtered = apiProfiles.filter((p) => {
    const q = search.toLowerCase().trim()
    if (!q) return true
    return (
      p.name.toLowerCase().includes(q) ||
      p.username.toLowerCase().includes(q) ||
      p.bio.toLowerCase().includes(q) ||
      p.techs.some((t) => t.toLowerCase().includes(q))
    )
  })

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-sm flex-1">
          <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search profiles, tech, bios…"
            className="pl-9"
          />
        </div>
        {!authed ? (
          <SignInPrompt action="submit your README" />
        ) : (
          <Button size="sm" className="gap-1.5" onClick={() => setSubmitOpen(true)}>
            <Sparkles className="h-3.5 w-3.5" />
            Submit your README
          </Button>
        )}
      </div>

      <SubmitProfileDialog
        open={submitOpen}
        onOpenChange={setSubmitOpen}
        onSubmit={submitProfile}
      />

      {loading && <CenteredSpinner label="Loading profiles…" />}
      {error && !loading && <ErrorRetry message={error} onRetry={refetch} />}

      {!loading && !error && (
        <>
          {filtered.length === 0 && (
            <EmptyState icon={Sparkles} message="No profiles yet. Be the first to submit your README to the gallery!" />
          )}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((p, idx) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(idx * 0.03, 0.3) }}
                className="flex flex-col rounded-xl border border-border bg-card p-4 transition-shadow hover:shadow-md"
              >
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10 border border-border">
                    <AvatarImage src={p.avatarUrl ?? `https://i.pravatar.cc/80?u=${p.username}`} alt={p.name} />
                    <AvatarFallback>{p.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold">{p.name}</div>
                    <div className="truncate text-[11px] text-muted-foreground">@{p.username}</div>
                  </div>
                </div>
                <p className="mt-3 line-clamp-3 flex-1 text-xs leading-relaxed text-muted-foreground">
                  {p.bio}
                </p>
                <div className="mt-3 flex flex-wrap gap-1">
                  {p.techs.map((t) => (
                    <Badge key={t} variant="secondary" className="text-[10px]">{t}</Badge>
                  ))}
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-border/60 pt-3">
                  <button
                    type="button"
                    onClick={() => toggleLike(p)}
                    disabled={busyId === p.id}
                    className={cn(
                      'flex items-center gap-1.5 text-xs font-medium transition disabled:opacity-50',
                      p.likedByMe ? 'text-rose-500' : 'text-muted-foreground hover:text-rose-500',
                    )}
                  >
                    <Heart className={cn('h-3.5 w-3.5', p.likedByMe && 'fill-current')} />
                    {p.likes}
                  </button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 gap-1 text-[11px]"
                    onClick={() => toast.info(`Opening @${p.username}'s README…`)}
                  >
                    View
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        </>
      )}
    </>
  )
}

/* ── Feedback tab ─────────────────────────────────────────────────── */

function FeedbackTab({ authed }: { authed: boolean }) {
  const { data: apiComments, loading, error, refetch, setData } = useApiList<CommunityComment>(
    '/api/community/comments?limit=50',
    true,
  )
  const [draft, setDraft] = React.useState('')
  const [busy, setBusy] = React.useState(false)
  const [busyId, setBusyId] = React.useState<string | null>(null)

  const submit = async () => {
    const text = draft.trim()
    if (!text) return
    if (!authed) {
      toast.info('Sign in to post a comment.')
      return
    }
    setBusy(true)
    try {
      const res = await fetch('/api/community/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      })
      const data = await res.json().catch(() => null)
      if (!res.ok) throw new Error(data?.error ?? 'Failed to post.')
      setData((prev) => [data.comment, ...prev])
      setDraft('')
      toast.success('Comment posted')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to post.')
    } finally {
      setBusy(false)
    }
  }

  const likeComment = async (c: CommunityComment) => {
    if (!authed) {
      toast.info('Sign in to like comments.')
      return
    }
    setData((prev) => prev.map((x) => x.id === c.id
      ? { ...x, likedByMe: !x.likedByMe, likes: x.likes + (x.likedByMe ? -1 : 1) }
      : x))
    setBusyId(c.id)
    try {
      const res = await fetch(`/api/community/comments/${c.id}/like`, { method: 'POST' })
      const data = await res.json().catch(() => null)
      if (!res.ok) throw new Error(data?.error ?? 'Failed to toggle like.')
      setData((prev) => prev.map((x) => x.id === c.id ? { ...x, likes: data.likes, likedByMe: data.liked } : x))
    } catch (err) {
      setData((prev) => prev.map((x) => x.id === c.id
        ? { ...x, likedByMe: !x.likedByMe, likes: x.likes + (x.likedByMe ? -1 : 1) }
        : x))
      toast.error(err instanceof Error ? err.message : 'Failed to toggle like.')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <>
      <div className="rounded-xl border border-border bg-card p-4">
        {!authed ? (
          <SignInPrompt action="post a comment" />
        ) : (
          <>
            <Label className="text-xs font-medium">Leave feedback</Label>
            <Textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Share an idea, feature request, or kind word…"
              rows={3}
              maxLength={1000}
              className="mt-2 resize-none text-sm"
            />
            <div className="mt-2 flex items-center justify-between">
              <span className="text-[10px] text-muted-foreground">{draft.length}/1000</span>
              <Button size="sm" onClick={submit} disabled={busy || !draft.trim()} className="gap-1.5">
                {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                Post comment
              </Button>
            </div>
          </>
        )}
      </div>

      {loading && <CenteredSpinner label="Loading comments…" />}
      {error && !loading && <ErrorRetry message={error} onRetry={refetch} />}

      {!loading && !error && (
        <div className="space-y-2">
          {apiComments.length === 0 && (
            <EmptyState icon={MessageCircle} message="No comments yet — be the first!" />
          )}
          {apiComments.map((c) => (
            <div key={c.id} className="flex gap-3 rounded-xl border border-border bg-card p-3">
              <Avatar className="h-8 w-8 border border-border">
                <AvatarImage src={c.avatarUrl ?? `https://i.pravatar.cc/40?u=${c.author}`} alt={c.author} />
                <AvatarFallback>{c.author.charAt(0)}</AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">{c.author}</span>
                  <span className="text-[10px] text-muted-foreground">{timeAgo(c.createdAt)}</span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{c.text}</p>
                <button
                  type="button"
                  onClick={() => likeComment(c)}
                  disabled={busyId === c.id}
                  className={cn(
                    'mt-2 flex items-center gap-1 text-[11px] font-medium transition disabled:opacity-50',
                    c.likedByMe ? 'text-rose-500' : 'text-muted-foreground hover:text-rose-500',
                  )}
                >
                  <ThumbsUp className={cn('h-3 w-3', c.likedByMe && 'fill-current')} />
                  {c.likes}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  )
}

/* ── Features tab ─────────────────────────────────────────────────── */

const STATUS_META: Record<FeatureRequest['status'], { label: string; chip: string }> = {
  open: { label: 'Open', chip: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' },
  planned: { label: 'Planned', chip: 'bg-sky-500/15 text-sky-700 dark:text-sky-300' },
  shipped: { label: 'Shipped', chip: 'bg-violet-500/15 text-violet-700 dark:text-violet-300' },
}

function FeaturesTab({ authed }: { authed: boolean }) {
  const [submitOpen, setSubmitOpen] = React.useState(false)
  const { data: apiFeatures, loading, error, refetch, setData } = useApiList<FeatureRequest>(
    '/api/community/features?limit=50',
    true,
  )
  const [busyId, setBusyId] = React.useState<string | null>(null)

  const submitFeature = async (input: { title: string; description: string; category: string }) => {
    if (!authed) {
      toast.info('Sign in to submit a feature request.')
      return
    }
    const res = await fetch('/api/community/features', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    })
    const data = await res.json().catch(() => null)
    if (!res.ok) throw new Error(data?.error ?? 'Failed to submit.')
    setData((prev) => [data.feature, ...prev])
    toast.success('Feature request posted!')
  }

  const toggleVote = async (f: FeatureRequest) => {
    if (!authed) {
      toast.info('Sign in to vote.')
      return
    }
    setData((prev) => prev.map((x) => x.id === f.id
      ? { ...x, votedByMe: !x.votedByMe, votes: x.votes + (x.votedByMe ? -1 : 1) }
      : x))
    setBusyId(f.id)
    try {
      const res = await fetch(`/api/community/features/${f.id}/vote`, { method: 'POST' })
      const data = await res.json().catch(() => null)
      if (!res.ok) throw new Error(data?.error ?? 'Failed to toggle vote.')
      setData((prev) => prev.map((x) => x.id === f.id ? { ...x, votes: data.votes, votedByMe: data.voted } : x))
    } catch (err) {
      setData((prev) => prev.map((x) => x.id === f.id
        ? { ...x, votedByMe: !x.votedByMe, votes: x.votes + (x.votedByMe ? -1 : 1) }
        : x))
      toast.error(err instanceof Error ? err.message : 'Failed to toggle vote.')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-xs text-muted-foreground">
          {apiFeatures.length} request{apiFeatures.length === 1 ? '' : 's'} · sorted by votes
        </div>
        {!authed ? (
          <SignInPrompt action="submit a feature request" />
        ) : (
          <Button size="sm" className="gap-1.5" onClick={() => setSubmitOpen(true)}>
            <Lightbulb className="h-3.5 w-3.5" />
            New request
          </Button>
        )}
      </div>

      <SubmitFeatureDialog
        open={submitOpen}
        onOpenChange={setSubmitOpen}
        onSubmit={submitFeature}
      />

      {loading && <CenteredSpinner label="Loading feature requests…" />}
      {error && !loading && <ErrorRetry message={error} onRetry={refetch} />}

      {!loading && !error && (
        <div className="space-y-2">
          {apiFeatures.length === 0 && (
            <EmptyState icon={Lightbulb} message="No feature requests yet — be the first to suggest one." />
          )}
          {apiFeatures.map((f) => {
            const status = STATUS_META[f.status]
            return (
              <div key={f.id} className="flex gap-3 rounded-xl border border-border bg-card p-4">
                <button
                  type="button"
                  onClick={() => toggleVote(f)}
                  disabled={busyId === f.id}
                  className={cn(
                    'flex w-14 shrink-0 flex-col items-center justify-center rounded-lg border border-border py-2 transition',
                    f.votedByMe
                      ? 'border-primary/40 bg-primary/10 text-primary'
                      : 'hover:border-primary/30 hover:bg-muted/40',
                    busyId === f.id && 'opacity-50',
                  )}
                  aria-label={f.votedByMe ? 'Remove vote' : 'Upvote'}
                >
                  {busyId === f.id
                    ? <Loader2 className="h-4 w-4 animate-spin" />
                    : <ThumbsUp className={cn('h-4 w-4', f.votedByMe && 'fill-current')} />}
                  <span className="mt-0.5 font-mono text-sm font-bold">{f.votes}</span>
                </button>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-sm font-semibold">{f.title}</h4>
                    <Badge className={cn('border-0 text-[9px] font-semibold uppercase tracking-wide', status.chip)}>
                      {status.label}
                    </Badge>
                    <Badge variant="outline" className="text-[9px]">{f.category}</Badge>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground line-clamp-3">{f.description}</p>
                  <div className="mt-2 text-[10px] text-muted-foreground">
                    {f.authorName ? `@${f.authorName}` : 'anonymous'} · {timeAgo(f.createdAt)}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </>
  )
}

/* ── Events tab ───────────────────────────────────────────────────── */

function EventCard({
  event: e, busy, onToggleJoin,
}: {
  event: CommunityEvent
  busy: boolean
  onToggleJoin: () => void
}) {
  const meta = EVENT_TYPE_META[e.type]
  const date = new Date(e.date)
  const full = e.maxParticipants != null && e.participants >= e.maxParticipants
  const joinedOrFull = e.joinedByMe || full

  return (
    <div className="flex flex-col rounded-xl border border-border bg-card p-4 transition hover:border-primary/30">
      <div className="mb-2 flex items-start justify-between">
        <span className="text-2xl">{e.emoji}</span>
        <Badge className={cn('border-0 text-[9px] font-semibold uppercase tracking-wide', meta.badge)}>
          {meta.label}
        </Badge>
      </div>
      <h4 className="text-sm font-semibold">{e.title}</h4>
      <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{e.description}</p>
      <div className="mt-3 space-y-1 text-[11px] text-muted-foreground">
        <div className="flex items-center gap-1.5">
          <Calendar className="h-3 w-3" />
          {date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
        </div>
        {e.hostName && (
          <div className="flex items-center gap-1.5">
            <Users className="h-3 w-3" />
            Hosted by {e.hostName}
          </div>
        )}
        <div className="flex items-center gap-1.5">
          <Users className="h-3 w-3" />
          {e.participants}{e.maxParticipants ? ` / ${e.maxParticipants}` : ''} participants
        </div>
        {e.prize && (
          <div className="flex items-center gap-1.5">
            <Gift className="h-3 w-3" />
            {e.prize}
          </div>
        )}
      </div>
      <Button
        size="sm"
        variant={e.joinedByMe ? 'secondary' : 'default'}
        disabled={busy || (full && !e.joinedByMe)}
        onClick={onToggleJoin}
        className="mt-3 gap-1.5"
      >
        {busy ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : e.joinedByMe ? (
          <Check className="h-3.5 w-3.5" />
        ) : (
          <Plus className="h-3.5 w-3.5" />
        )}
        {e.joinedByMe ? 'Joined' : full ? 'Full' : 'Join'}
      </Button>
    </div>
  )
}

function EventsTab({ authed }: { authed: boolean }) {
  const [filter, setFilter] = React.useState<'all' | EventType>('all')

  const url = filter !== 'all'
    ? `/api/community/events?type=${filter}`
    : '/api/community/events'
  const { data: apiEvents, loading, error, refetch, setData } = useApiList<CommunityEvent>(url, true)
  const [busyId, setBusyId] = React.useState<string | null>(null)

  const toggleJoin = async (e: CommunityEvent) => {
    if (!authed) {
      toast.info('Sign in to join events.')
      return
    }
    setBusyId(e.id)
    try {
      const res = await fetch(`/api/community/events/${e.id}/join`, { method: 'POST' })
      const data = await res.json().catch(() => null)
      if (!res.ok) throw new Error(data?.error ?? 'Failed to toggle RSVP.')
      setData((prev) => prev.map((x) => x.id === e.id
        ? { ...x, joinedByMe: data.joined, participants: data.participants }
        : x))
      toast.success(data.joined ? `Joined "${e.title}"! 🎉` : `Left "${e.title}".`)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to toggle RSVP.')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        {EVENT_FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            onClick={() => setFilter(f.value)}
            data-active={filter === f.value}
            className={cn(
              'rounded-full border border-border px-3 py-1 text-xs font-medium transition',
              'data-[active=true]:border-transparent data-[active=true]:text-white',
              filter === f.value
                ? EVENT_TYPE_META[f.value === 'all' ? 'hackathon' : f.value].chip
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {f.value !== 'all' && <span className="mr-1">{EVENT_TYPE_META[f.value].emoji}</span>}
            {f.label}
          </button>
        ))}
        <Badge variant="outline" className="ml-auto gap-1 text-[10px]">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          {apiEvents.length} upcoming
        </Badge>
      </div>

      {loading && <CenteredSpinner label="Loading events…" />}
      {error && !loading && <ErrorRetry message={error} onRetry={refetch} />}

      {!loading && !error && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {apiEvents.length === 0 && (
            <div className="col-span-full">
              <EmptyState icon={Calendar} message="No events match this filter." />
            </div>
          )}
          {apiEvents.map((e) => (
            <EventCard
              key={e.id}
              event={e}
              busy={busyId === e.id}
              onToggleJoin={() => toggleJoin(e)}
            />
          ))}
        </div>
      )}
    </>
  )
}

/* ── Tiny date helper ─────────────────────────────────────────────── */

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const sec = Math.max(1, Math.floor(diff / 1000))
  if (sec < 60) return `${sec}s ago`
  const min = Math.floor(sec / 60)
  if (min < 60) return `${min}m ago`
  const hr = Math.floor(min / 60)
  if (hr < 24) return `${hr}h ago`
  const day = Math.floor(hr / 24)
  if (day < 7) return `${day}d ago`
  const wk = Math.floor(day / 7)
  if (wk < 5) return `${wk}w ago`
  const mo = Math.floor(day / 30)
  if (mo < 12) return `${mo}mo ago`
  return `${Math.floor(day / 365)}y ago`
}

export default CommunityPage
