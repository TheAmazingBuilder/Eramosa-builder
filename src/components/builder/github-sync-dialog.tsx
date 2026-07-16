'use client'

/**
 * GitHubSyncDialog — pull public GitHub profile data into the builder.
 *
 *   • Username input + Sync button → fetches /api/github-sync?username=X
 *   • On success: shows avatar, profile stats (repos / followers / languages),
 *     top repositories list, and detected languages.
 *   • "Apply All" imports repos as FeaturedProjects, enables the projects
 *     add-on, and merges detected languages into the tech stack.
 */
import * as React from 'react'
import { Github, RefreshCw, Loader2, Check, Star, GitFork, Users, FolderGit2, Plus } from 'lucide-react'
import {
  Dialog, DialogContent, DialogDescription, DialogHeader,
  DialogTitle, DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { useBuilder, uid, type FeaturedProject } from '@/lib/builder/builder-store'
import { toast } from 'sonner'
import {
  Tooltip, TooltipTrigger, TooltipContent, TooltipProvider,
} from '@/components/ui/tooltip'

interface GitHubRepo {
  name: string
  description: string
  url: string
  language: string | null
  stars: number
  forks: number
}

interface GitHubSyncResponse {
  username: string
  avatarUrl: string
  name: string | null
  bio: string | null
  followers: number
  following: number
  publicRepos: number
  topRepos: GitHubRepo[]
  languages: { name: string; count: number }[]
}

export function GitHubSyncDialog() {
  const [open, setOpen] = React.useState(false)
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState('')
  const [query, setQuery] = React.useState('')
  const [data, setData] = React.useState<GitHubSyncResponse | null>(null)
  const [applied, setApplied] = React.useState(false)

  const username = useBuilder((s) => s.username)
  const set = useBuilder((s) => s.set)
  const addProject = useBuilder((s) => s.addProject)
  const toggleAddon = useBuilder((s) => s.toggleAddon)
  const addons = useBuilder((s) => s.addons)
  const selectedTech = useBuilder((s) => s.selectedTech)
  const setSelectedTech = useBuilder((s) => s.setSelectedTech)

  React.useEffect(() => {
    if (open && !query) setQuery(username || '')
  }, [open, username, query])

  const handleSync = async () => {
    const u = query.trim().replace(/^@/, '')
    if (!u) {
      toast.error('Enter a GitHub username')
      return
    }
    setLoading(true)
    setError('')
    setData(null)
    setApplied(false)
    try {
      const res = await fetch(`/api/github-sync?username=${encodeURIComponent(u)}`)
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body.error || `GitHub returned ${res.status}`)
      }
      const json = (await res.json()) as GitHubSyncResponse
      setData(json)
      // Echo the username back into the builder so the rest of the app uses it.
      if (json.username) set('username', json.username)
      toast.success(`Synced @${json.username}`)
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Sync failed'
      setError(msg)
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  const handleApplyAll = () => {
    if (!data) return
    let added = 0
    for (const repo of data.topRepos.slice(0, 6)) {
      const project: FeaturedProject = {
        id: uid('proj'),
        name: repo.name,
        description: repo.description || '',
        url: repo.url,
        language: repo.language || 'Unknown',
        stars: repo.stars,
      }
      addProject(project)
      added++
    }
    // Enable the projects add-on if it's off.
    if (!addons.enabled.projects) toggleAddon('projects')
    // Merge detected languages into the tech stack (deduped, case-insensitive).
    const existing = new Set(selectedTech.map((t) => t.toLowerCase()))
    const merged = [...selectedTech]
    for (const lang of data.languages) {
      if (!existing.has(lang.name.toLowerCase())) {
        merged.push(lang.name)
        existing.add(lang.name.toLowerCase())
      }
    }
    setSelectedTech(merged)
    setApplied(true)
    toast.success(`Applied ${added} repos + ${data.languages.length} languages`)
  }

  return (
    <TooltipProvider>
      <Dialog open={open} onOpenChange={setOpen}>
        <Tooltip>
          <DialogTrigger asChild>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="GitHub sync">
                <Github className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
          </DialogTrigger>
          <TooltipContent>Sync from GitHub</TooltipContent>
        </Tooltip>

        <DialogContent className="max-w-2xl overflow-hidden p-0 shadow-2xl">
          <DialogHeader className="border-b border-border bg-gradient-to-br from-primary/5 to-transparent p-6 pb-4">
            <DialogTitle className="flex items-center gap-2 text-lg">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary">
                <Github className="h-4 w-4" />
              </span>
              GitHub sync
            </DialogTitle>
            <DialogDescription>
              Pull your public repos, languages, and stats straight into the builder.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 p-6">
            {/* Username + Sync */}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">GitHub username</Label>
              <div className="flex gap-2">
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSync()}
                  placeholder="octocat"
                  className="h-9"
                />
                <Button
                  type="button"
                  onClick={handleSync}
                  disabled={loading}
                  className="h-9 gap-1.5"
                >
                  {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
                  Sync
                </Button>
              </div>
            </div>

            {error && (
              <div className="rounded-lg border border-rose-500/30 bg-rose-500/5 px-3 py-2 text-xs text-rose-600 dark:text-rose-400">
                {error}
              </div>
            )}

            {data && (
              <>
                {/* Profile header */}
                <div className="flex items-center gap-4 rounded-xl border border-border bg-card p-4">
                  <Avatar className="h-14 w-14 border border-border">
                    <AvatarImage src={data.avatarUrl} alt={data.username} />
                    <AvatarFallback>{data.username.charAt(0).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">{data.name || data.username}</span>
                      <span className="text-xs text-muted-foreground">@{data.username}</span>
                    </div>
                    {data.bio && (
                      <p className="line-clamp-2 text-xs text-muted-foreground">{data.bio}</p>
                    )}
                  </div>
                </div>

                {/* Stats strip */}
                <div className="grid grid-cols-3 gap-2">
                  <StatCard icon={FolderGit2} label="Repos" value={data.publicRepos} />
                  <StatCard icon={Users} label="Followers" value={data.followers} />
                  <StatCard icon={GitFork} label="Following" value={data.following} />
                </div>

                {/* Top repos */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      Top repositories
                    </Label>
                    <span className="text-[10px] text-muted-foreground">{data.topRepos.length} found</span>
                  </div>
                  <div className="max-h-64 space-y-1.5 overflow-y-auto pr-1">
                    {data.topRepos.map((repo) => (
                      <div
                        key={repo.name}
                        className="flex items-start gap-2 rounded-lg border border-border bg-card p-2.5"
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="truncate text-sm font-medium">{repo.name}</span>
                            {repo.language && (
                              <Badge variant="secondary" className="h-4 px-1.5 text-[9px]">
                                {repo.language}
                              </Badge>
                            )}
                          </div>
                          {repo.description && (
                            <p className="line-clamp-1 text-[11px] text-muted-foreground">{repo.description}</p>
                          )}
                        </div>
                        <div className="flex shrink-0 items-center gap-2 text-[11px] text-muted-foreground">
                          <span className="flex items-center gap-0.5">
                            <Star className="h-3 w-3" />
                            {repo.stars}
                          </span>
                          <span className="flex items-center gap-0.5">
                            <GitFork className="h-3 w-3" />
                            {repo.forks}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Detected languages */}
                <div className="space-y-2">
                  <Label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Detected languages
                  </Label>
                  <div className="flex flex-wrap gap-1.5">
                    {data.languages.map((l) => (
                      <Badge key={l.name} variant="outline" className="gap-1">
                        {l.name}
                        <span className="text-[9px] text-muted-foreground">{l.count}</span>
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Apply all */}
                <div className="flex items-center gap-2 rounded-lg border border-primary/30 bg-primary/5 p-3">
                  <div className="flex-1">
                    <div className="text-xs font-medium">Apply everything to your README?</div>
                    <div className="text-[10px] text-muted-foreground">
                      Adds top repos as projects, enables the projects add-on, and merges detected languages into your tech stack.
                    </div>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    onClick={handleApplyAll}
                    disabled={applied}
                    className="gap-1.5"
                  >
                    {applied ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                    {applied ? 'Applied' : 'Apply All'}
                  </Button>
                </div>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </TooltipProvider>
  )
}

function StatCard({
  icon: Icon, label, value,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  value: number
}) {
  return (
    <div className="flex flex-col items-center gap-1 rounded-lg border border-border bg-card p-3">
      <Icon className="h-4 w-4 text-muted-foreground" />
      <span className="text-lg font-bold leading-none">{value.toLocaleString()}</span>
      <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</span>
    </div>
  )
}

export default GitHubSyncDialog
