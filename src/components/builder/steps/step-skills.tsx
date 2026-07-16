'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { BarChart3, Plus, Trash2 } from 'lucide-react'
import { useBuilder, SkillEntry } from '@/lib/builder/builder-store'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { toast } from 'sonner'

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.04, delayChildren: 0.05 } },
}
const item = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3 } },
}

const LEVELS: SkillEntry['level'][] = ['beginner', 'intermediate', 'advanced', 'expert']

const LEVEL_BAR_WIDTH: Record<SkillEntry['level'], string> = {
  beginner: '25%',
  intermediate: '50%',
  advanced: '75%',
  expert: '100%',
}

const LEVEL_BAR_COLOR: Record<SkillEntry['level'], string> = {
  beginner: 'bg-muted-foreground/40',
  intermediate: 'bg-primary/60',
  advanced: 'bg-primary/80',
  expert: 'bg-primary',
}

export function StepSkills() {
  const skills = useBuilder((s) => s.skills)
  const skillsEnabled = useBuilder((s) => s.skillsEnabled)
  const set = useBuilder((s) => s.set)
  const addSkill = useBuilder((s) => s.addSkill)
  const updateSkill = useBuilder((s) => s.updateSkill)
  const removeSkill = useBuilder((s) => s.removeSkill)

  const [name, setName] = React.useState('')
  const [level, setLevel] = React.useState<SkillEntry['level']>('intermediate')

  const handleAdd = () => {
    if (!name.trim()) {
      toast.error('Skill name is required')
      return
    }
    addSkill({ name: name.trim(), level })
    setName('')
    setLevel('intermediate')
    toast.success('Skill added')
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
            <BarChart3 className="h-3.5 w-3.5" />
          </div>
          <h2 className="text-xl font-semibold tracking-tight">Skills Matrix</h2>
          <span className="rounded-full bg-primary/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-primary">
            {skills.length}
          </span>
        </div>
        <p className="text-sm text-muted-foreground">
          Your skills with proficiency levels. Each entry renders as a labeled bar in your README.
        </p>
      </motion.div>

      {/* Enable toggle */}
      <motion.div variants={item} className="flex items-center justify-between rounded-xl border border-border bg-card p-3 shadow-sm">
        <div>
          <div className="text-sm font-medium">Show Skills Matrix in README</div>
          <div className="text-xs text-muted-foreground">Toggle the skills matrix on/off</div>
        </div>
        <Switch
          checked={skillsEnabled}
          onCheckedChange={(c) => set('skillsEnabled', c)}
        />
      </motion.div>

      {/* Add form */}
      <motion.div variants={item} className="space-y-3 rounded-xl border border-border bg-card p-4 shadow-sm">
        <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Add skill
        </Label>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto]">
          <div className="space-y-1.5">
            <Label className="text-xs">Skill name *</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  handleAdd()
                }
              }}
              placeholder="TypeScript"
              className="h-9 text-sm"
            />
          </div>
          <div className="space-y-1.5 sm:w-44">
            <Label className="text-xs">Level</Label>
            <Select value={level} onValueChange={(v) => setLevel(v as SkillEntry['level'])}>
              <SelectTrigger className="h-9 rounded-lg text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LEVELS.map((l) => (
                  <SelectItem key={l} value={l}>{l}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="flex gap-2">
          <Button onClick={handleAdd} size="sm" className="gap-1.5">
            <Plus className="h-3.5 w-3.5" />
            Add skill
          </Button>
        </div>
      </motion.div>

      {/* List */}
      {skills.length === 0 ? (
        <motion.div variants={item} className="rounded-xl border border-dashed border-border py-12 text-center">
          <BarChart3 className="mx-auto mb-3 h-8 w-8 text-muted-foreground/50" />
          <p className="text-sm text-muted-foreground">
            No skills yet — add your first one above.
          </p>
        </motion.div>
      ) : (
        <div className="space-y-2">
          {skills.map((entry) => (
            <motion.div
              key={entry.id}
              variants={item}
              className="group flex items-center gap-3 rounded-xl border border-border bg-card p-3 shadow-sm transition hover:border-primary/30"
            >
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground">
                <BarChart3 className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium truncate">{entry.name}</span>
                  <span className="text-[10px] font-medium text-muted-foreground shrink-0">
                    {entry.level}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className={`h-full rounded-full transition-all ${LEVEL_BAR_COLOR[entry.level]}`}
                    style={{ width: LEVEL_BAR_WIDTH[entry.level] }}
                  />
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <Select
                  value={entry.level}
                  onValueChange={(v) => updateSkill(entry.id, { level: v as SkillEntry['level'] })}
                >
                  <SelectTrigger className="h-8 w-28 rounded-lg text-xs" title="Change level">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {LEVELS.map((l) => (
                      <SelectItem key={l} value={l}>{l}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <button
                  type="button"
                  onClick={() => removeSkill(entry.id)}
                  className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive opacity-0 group-hover:opacity-100"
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
