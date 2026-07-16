'use client'

/**
 * GitHubImporter — fetch a public GitHub profile to pre-fill the builder.
 *
 * Tries the proxied route `/api/github-sync?username=X` first (which adds
 * server-side rate-limiting, validation, and a richer payload), then falls
 * back to the GitHub REST API directly via `fetchGitHubProfile`. Shows the
 * avatar, name, follower count, and public repo count, and an Apply button
 * that calls `loadPreset` with the converted profile data.
 */
import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Github, Loader2, Download, AlertCircle, CheckCircle2, Users, FolderGit2,
} from 'lucide-react'
import {
  Dialog, DialogContent, DialogDescription, DialogHeader,
  DialogTitle, DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useBuilder } from '@/lib/builder/builder-store'
import {
  fetchGitHubProfile,
  profileToBuilderPatch,
  type GitHubProfile,
} from '@/lib/builder/github-importer'
import { toast } from 'sonner'
import {
  Tooltip, TooltipTrigger, TooltipContent, TooltipProvider,
} from '@/components/ui/tooltip'

type Status = 'idle' | 'loading' | 'success' | 'error'

export function GitHubImporter() {
  const [open, setOpen] = React.useState(false)
  const [username, setUsername] = React.useState('')
  const [status, setStatus] = React.useState<Status>('idle')
  const [error, setError] = React.useState('')
  const [profile, setProfile] = React.useState<GitHubProfile | null>(null)

  const loadPreset = useBuilder((s) => s.loadPreset)
  const currentUsername = useBuilder((s) => s.username)

  const handleFetch = async () => {
    const u = username.trim() || currentUsername
    if (!u) {
      setStatus('error')
      setError('Enter a GitHub username')
      return
    }

    setStatus('loading')
    setError('')
    setProfile(null)

    // 1. Try the proxy API first — server-side rate-limited + validated.
    try {
      const res = await fetch(`/api/github-sync?username=${encodeURIComponent(u)}`)
      if (res.ok) {
        const data = await res.json().catch(() => null)
        if (data?.profile) {
          setProfile(data.profile as GitHubProfile)
          setStatus('success')
          return
        }
      } else if (res.status === 404) {
        const data = await res.json().catch(() => null)
        setStatus('error')
        setError(data?.error || `GitHub user "${u}" was not found.`)
        return
      } else if (res.status === 429) {
        // Rate-limited by the proxy — surface a friendly message.
        setStatus('error')
        setError('Rate limit reached. Trying the public GitHub API directly…')
        // Fall through to the direct-API fallback below.
      }
      // Other errors (5xx, etc.) → fall through to direct API.
    } catch {
      // Network/CORS error → fall through to direct API.
    }

    // 2. Fallback: hit the GitHub REST API directly from the browser.
    const result = await fetchGitHubProfile(u)
    if (!result.success || !result.profile) {
      setStatus('error')
      setError(result.error || 'Failed to fetch profile')
      return
    }
    setProfile(result.profile)
    setStatus('success')
  }

  const handleApply = () => {
    if (!profile) return
    const patch = profileToBuilderPatch(profile)
    loadPreset(patch)
    toast.success(`Imported profile for @${profile.login}`)
    setOpen(false)
    setStatus('idle')
    setUsername('')
    setProfile(null)
  }

  return (
    <TooltipProvider>
      <Dialog open={open} onOpenChange={setOpen}>
        <Tooltip>
          <DialogTrigger asChild>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Import from GitHub">
                <Github className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
          </DialogTrigger>
          <TooltipContent>Import from GitHub</TooltipContent>
        </Tooltip>

        <DialogContent className="max-w-md overflow-hidden p-0 shadow-2xl">
          <DialogHeader className="border-b border-border bg-gradient-to-br from-primary/5 to-transparent p-6 pb-4">
            <DialogTitle className="flex items-center gap-2 text-lg">
              <div className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary">
                <Github className="h-4 w-4" />
              </div>
              Import from GitHub
            </DialogTitle>
            <DialogDescription>
              Fetch your public GitHub profile to pre-fill the README. No auth needed.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 p-6">
            <div className="space-y-2">
              <Label htmlFor="gh-username" className="text-xs font-medium">
                GitHub username
              </Label>
              <div className="flex gap-2">
                <Input
                  id="gh-username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value.replace(/\s+/g, ''))}
                  placeholder={currentUsername || 'octocat'}
                  onKeyDown={(e) => e.key === 'Enter' && handleFetch()}
                  className="flex-1"
                />
                <Button
                  type="button"
                  onClick={handleFetch}
                  disabled={status === 'loading'}
                  className="gap-2"
                >
                  {status === 'loading' ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Download className="h-4 w-4" />
                  )}
                  Fetch
                </Button>
              </div>
            </div>

            <AnimatePresence mode="wait">
              {status === 'error' && (
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-xs text-destructive"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <div>
                    <div className="font-medium">Import failed</div>
                    <div className="opacity-80">{error}</div>
                  </div>
                </motion.div>
              )}

              {status === 'success' && profile && (
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="space-y-3 rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-4"
                >
                  <div className="flex items-center gap-2 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" />
                    Profile found
                  </div>

                  <div className="flex items-center gap-3">
                    <img
                      src={profile.avatar_url}
                      alt={`${profile.login} avatar`}
                      className="h-12 w-12 rounded-full border-2 border-border"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold">
                        {profile.name || profile.login}
                      </div>
                      <div className="text-xs text-muted-foreground">@{profile.login}</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <Stat
                      icon={<Users className="h-3.5 w-3.5" />}
                      label="Followers"
                      value={profile.followers}
                    />
                    <Stat
                      icon={<FolderGit2 className="h-3.5 w-3.5" />}
                      label="Public repos"
                      value={profile.public_repos}
                    />
                  </div>

                  {profile.bio && (
                    <p className="line-clamp-2 text-xs text-muted-foreground">{profile.bio}</p>
                  )}

                  <Button
                    type="button"
                    onClick={handleApply}
                    className="w-full gap-2"
                    size="sm"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Apply to README
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="rounded-lg border border-border/60 bg-muted/30 p-3 text-xs text-muted-foreground">
              <div className="mb-1 font-medium text-foreground">What gets imported:</div>
              <ul className="list-inside list-disc space-y-0.5 opacity-80">
                <li>Username, bio, location, company</li>
                <li>GitHub, Twitter, website social links</li>
                <li>About facts (working on, fun fact, portfolio)</li>
              </ul>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </TooltipProvider>
  )
}

function Stat({
  icon, label, value,
}: {
  icon: React.ReactNode
  label: string
  value: number
}) {
  return (
    <div className="flex items-center gap-2 rounded-md border border-border/60 bg-background/60 px-2.5 py-1.5">
      <span className="text-muted-foreground">{icon}</span>
      <div className="min-w-0 flex-1">
        <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
        <div className="text-sm font-semibold tabular-nums">{value.toLocaleString()}</div>
      </div>
    </div>
  )
}

export default GitHubImporter
