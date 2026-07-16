'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { Languages, Plus, Trash2 } from 'lucide-react'
import { useBuilder, LanguageSpoken } from '@/lib/builder/builder-store'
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

const EMPTY_ENTRY: Omit<LanguageSpoken, 'id'> = {
  name: '',
  flag: '',
  level: 'Fluent',
}

export function StepLanguages() {
  const languagesSpoken = useBuilder((s) => s.languagesSpoken)
  const languagesSpokenEnabled = useBuilder((s) => s.languagesSpokenEnabled)
  const set = useBuilder((s) => s.set)
  const addLanguageSpoken = useBuilder((s) => s.addLanguageSpoken)
  const removeLanguageSpoken = useBuilder((s) => s.removeLanguageSpoken)

  const [draft, setDraft] = React.useState<Omit<LanguageSpoken, 'id'>>(EMPTY_ENTRY)

  const handleAdd = () => {
    if (!draft.name.trim()) {
      toast.error('Language name is required')
      return
    }
    addLanguageSpoken(draft)
    setDraft(EMPTY_ENTRY)
    toast.success('Language added')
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
            <Languages className="h-3.5 w-3.5" />
          </div>
          <h2 className="text-xl font-semibold tracking-tight">Languages Spoken</h2>
          <span className="rounded-full bg-primary/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-primary">
            {languagesSpoken.length}
          </span>
        </div>
        <p className="text-sm text-muted-foreground">
          Human languages you speak. Each entry becomes a flag-prefixed badge in your README.
        </p>
      </motion.div>

      {/* Enable toggle */}
      <motion.div variants={item} className="flex items-center justify-between rounded-xl border border-border bg-card p-3 shadow-sm">
        <div>
          <div className="text-sm font-medium">Show Languages Spoken in README</div>
          <div className="text-xs text-muted-foreground">Toggle the languages section on/off</div>
        </div>
        <Switch
          checked={languagesSpokenEnabled}
          onCheckedChange={(c) => set('languagesSpokenEnabled', c)}
        />
      </motion.div>

      {/* Add form */}
      <motion.div variants={item} className="space-y-3 rounded-xl border border-border bg-card p-4 shadow-sm">
        <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Add language
        </Label>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_80px_1fr]">
          <div className="space-y-1.5">
            <Label className="text-xs">Language *</Label>
            <Input
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              placeholder="English"
              className="h-9 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Flag</Label>
            <Input
              value={draft.flag}
              onChange={(e) => setDraft({ ...draft, flag: e.target.value })}
              placeholder="🇬🇧"
              className="h-9 text-sm text-center"
              maxLength={8}
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Level</Label>
            <Input
              value={draft.level}
              onChange={(e) => setDraft({ ...draft, level: e.target.value })}
              placeholder="Native / Fluent / Intermediate"
              className="h-9 text-sm"
            />
          </div>
        </div>
        <div className="flex gap-2">
          <Button onClick={handleAdd} size="sm" className="gap-1.5">
            <Plus className="h-3.5 w-3.5" />
            Add language
          </Button>
        </div>
      </motion.div>

      {/* List */}
      {languagesSpoken.length === 0 ? (
        <motion.div variants={item} className="rounded-xl border border-dashed border-border py-12 text-center">
          <Languages className="mx-auto mb-3 h-8 w-8 text-muted-foreground/50" />
          <p className="text-sm text-muted-foreground">
            No languages yet — add your first one above.
          </p>
        </motion.div>
      ) : (
        <div className="space-y-2">
          {languagesSpoken.map((entry) => (
            <motion.div
              key={entry.id}
              variants={item}
              className="group flex items-center gap-3 rounded-xl border border-border bg-card p-3 shadow-sm transition hover:border-primary/30"
            >
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-muted text-lg">
                {entry.flag || '🌐'}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium truncate">{entry.name}</div>
                {entry.level && (
                  <div className="text-xs text-muted-foreground">{entry.level}</div>
                )}
              </div>
              <div className="flex items-center gap-1 opacity-0 transition group-hover:opacity-100">
                <button
                  type="button"
                  onClick={() => removeLanguageSpoken(entry.id)}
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
