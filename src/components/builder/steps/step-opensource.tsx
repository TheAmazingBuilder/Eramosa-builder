'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { GitPullRequest, Plus, Trash2, ExternalLink } from 'lucide-react'
import { useBuilder, OpenSourceEntry } from '@/lib/builder/builder-store'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { toast } from 'sonner'

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.04, delayChildren: 0.05 } },
}
const item = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3 } },
}

const EMPTY_ENTRY: Omit<OpenSourceEntry, 'id'> = {
  repo: '',
  title: '',
  url: '',
}

export function StepOpenSource() {
  const openSource = useBuilder((s) => s.openSource)
  const openSourceEnabled = useBuilder((s) => s.openSourceEnabled)
  const set = useBuilder((s) => s.set)
  const addOpenSource = useBuilder((s) => s.addOpenSource)
  const removeOpenSource = useBuilder((s) => s.removeOpenSource)

  const [draft, setDraft] = React.useState<Omit<OpenSourceEntry, 'id'>>(EMPTY_ENTRY)

  const handleAdd = () => {
    if (!draft.repo.trim() || !draft.title.trim()) {
      toast.error('Repo and title are required')
      return
    }
    addOpenSource(draft)
    setDraft(EMPTY_ENTRY)
    toast.success('Open source contribution added')
  }

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      <motion.div variants={item} className="space-y-2">
        <div className="flex items-center gap-2">
          <div className="grid h-7 w-7 place-items-center rounded-lg bg-primary/10 text-primary">
            <GitPullRequest className="h-3.5 w-3.5" />
          </div>
          <h2 className="text-xl font-semibold tracking-tight">Open Source</h2>
          <span className="rounded-full bg-primary/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-primary">
            {openSource.length}
          </span>
        </div>
        <p className="text-sm text-muted-foreground">
          Notable PRs and contributions you've made across the open source community.
        </p>
      </motion.div>

      {/* Enable toggle */}
      <motion.div variants={item} className="flex items-center justify-between rounded-xl border border-border bg-card p-3 shadow-sm">
        <div>
          <div className="text-sm font-medium">Show Open Source section in README</div>
          <div className="text-xs text-muted-foreground">Toggle the open source contributions on/off</div>
        </div>
        <Switch
          checked={openSourceEnabled}
          onCheckedChange={(c) => set('openSourceEnabled', c)}
        />
      </motion.div>

      {/* Add form */}
      <motion.div variants={item} className="space-y-3 rounded-xl border border-border bg-card p-4 shadow-sm">
        <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Add contribution
        </Label>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label className="text-xs">Repo *</Label>
            <Input
              value={draft.repo}
              onChange={(e) => setDraft({ ...draft, repo: e.target.value })}
              placeholder="vercel/next.js"
              className="h-9 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Title *</Label>
            <Input
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              placeholder="Fix hydration mismatch in SSR"
              className="h-9 text-sm"
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label className="text-xs">PR / Issue URL</Label>
            <Input
              value={draft.url}
              onChange={(e) => setDraft({ ...draft, url: e.target.value })}
              placeholder="https://github.com/vercel/next.js/pull/12345"
              className="h-9 text-sm"
            />
          </div>
        </div>
        <div className="flex gap-2">
          <Button onClick={handleAdd} size="sm" className="gap-1.5">
            <Plus className="h-3.5 w-3.5" />
            Add contribution
          </Button>
        </div>
      </motion.div>

      {/* List */}
      {openSource.length === 0 ? (
        <motion.div variants={item} className="rounded-xl border border-dashed border-border py-12 text-center">
          <GitPullRequest className="mx-auto mb-3 h-8 w-8 text-muted-foreground/50" />
          <p className="text-sm text-muted-foreground">
            No contributions yet — add your first one above.
          </p>
        </motion.div>
      ) : (
        <div className="space-y-2">
          {openSource.map((entry) => (
            <motion.div
              key={entry.id}
              variants={item}
              className="group flex items-center gap-3 rounded-xl border border-border bg-card p-3 shadow-sm transition hover:border-primary/30"
            >
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                <GitPullRequest className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium truncate">{entry.title}</span>
                  {entry.url && (
                    <a
                      href={entry.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-muted-foreground transition hover:text-primary"
                      title="Open PR"
                    >
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
                <div className="text-xs text-muted-foreground font-mono truncate">
                  {entry.repo}
                </div>
              </div>
              <div className="flex items-center gap-1 opacity-0 transition group-hover:opacity-100">
                <button
                  type="button"
                  onClick={() => removeOpenSource(entry.id)}
                  className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"
                  title="Delete"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  )
}
