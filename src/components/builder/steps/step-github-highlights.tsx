'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { GitBranch, GitPullRequest, Flame, GitCommit } from 'lucide-react'
import { useBuilder } from '@/lib/builder/builder-store'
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

type HighlightField = 'topPr' | 'topStreak' | 'firstContribution'

const FIELDS: { key: HighlightField; label: string; placeholder: string; icon: React.ComponentType<{ className?: string }>; hint: string }[] = [
  {
    key: 'topPr',
    label: 'Top PR',
    placeholder: 'Merged 500-line refactor in vercel/next.js',
    icon: GitPullRequest,
    hint: 'Your proudest merged pull request',
  },
  {
    key: 'topStreak',
    label: 'Top streak',
    placeholder: '127 days',
    icon: Flame,
    hint: 'Longest daily commit streak',
  },
  {
    key: 'firstContribution',
    label: 'First contribution',
    placeholder: '2018, to facebook/react',
    icon: GitCommit,
    hint: 'When and where you started',
  },
]

export function StepGithubHighlights() {
  const githubHighlights = useBuilder((s) => s.githubHighlights)
  const githubHighlightsEnabled = useBuilder((s) => s.githubHighlightsEnabled)
  const set = useBuilder((s) => s.set)
  const updateGithubHighlights = useBuilder((s) => s.updateGithubHighlights)

  const handleChange = (field: HighlightField, value: string) => {
    updateGithubHighlights(field, value)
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
            <GitBranch className="h-3.5 w-3.5" />
          </div>
          <h2 className="text-xl font-semibold tracking-tight">GitHub Highlights</h2>
        </div>
        <p className="text-sm text-muted-foreground">
          Your top GitHub moments — a quick way to brag about your best work.
        </p>
      </motion.div>

      {/* Enable toggle */}
      <motion.div variants={item} className="flex items-center justify-between rounded-xl border border-border bg-card p-3 shadow-sm">
        <div>
          <div className="text-sm font-medium">Show GitHub Highlights in README</div>
          <div className="text-xs text-muted-foreground">Toggle the highlights section on/off</div>
        </div>
        <Switch
          checked={githubHighlightsEnabled}
          onCheckedChange={(c) => set('githubHighlightsEnabled', c)}
        />
      </motion.div>

      {/* Three text inputs */}
      <motion.div variants={item} className="space-y-4 rounded-xl border border-border bg-card p-4 shadow-sm">
        <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Highlights
        </Label>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {FIELDS.map((field) => {
            const Icon = field.icon
            const value = githubHighlights[field.key]
            return (
              <div key={field.key} className="space-y-1.5">
                <Label className="flex items-center gap-1.5 text-xs">
                  <Icon className="h-3.5 w-3.5 text-primary" />
                  {field.label}
                </Label>
                <Input
                  value={value}
                  onChange={(e) => handleChange(field.key, e.target.value)}
                  placeholder={field.placeholder}
                  className="h-9 text-sm"
                />
                <p className="text-[10px] text-muted-foreground">{field.hint}</p>
              </div>
            )
          })}
        </div>
      </motion.div>

      {/* Preview cards */}
      <motion.div variants={item} className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {FIELDS.map((field) => {
          const Icon = field.icon
          const value = githubHighlights[field.key]
          return (
            <div
              key={field.key}
              className="flex items-center gap-3 rounded-xl border border-border bg-card p-3 shadow-sm"
            >
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {field.label}
                </div>
                <div className="truncate text-sm font-medium">
                  {value || <span className="text-muted-foreground/50">Not set</span>}
                </div>
              </div>
            </div>
          )
        })}
      </motion.div>
    </motion.div>
  )
}
