'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { GitCompare, Plus, Trash2 } from 'lucide-react'
import { useBuilder, StackDecisionEntry } from '@/lib/builder/builder-store'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.04, delayChildren: 0.05 } },
}
const item = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3 } },
}

const EMPTY_ENTRY: Omit<StackDecisionEntry, 'id'> = {
  choice: '',
  reason: '',
}

export function StepStackDecisions() {
  const stackDecisions = useBuilder((s) => s.stackDecisions)
  const stackDecisionsEnabled = useBuilder((s) => s.stackDecisionsEnabled)
  const set = useBuilder((s) => s.set)
  const addStackDecision = useBuilder((s) => s.addStackDecision)
  const removeStackDecision = useBuilder((s) => s.removeStackDecision)

  const [draft, setDraft] = React.useState<Omit<StackDecisionEntry, 'id'>>(EMPTY_ENTRY)

  const handleAdd = () => {
    if (!draft.choice.trim() || !draft.reason.trim()) {
      toast.error('Choice and reason are required')
      return
    }
    addStackDecision(draft)
    setDraft(EMPTY_ENTRY)
    toast.success('Stack decision added')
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
            <GitCompare className="h-3.5 w-3.5" />
          </div>
          <h2 className="text-xl font-semibold tracking-tight">Stack Decisions</h2>
          <span className="rounded-full bg-primary/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-primary">
            {stackDecisions.length}
          </span>
        </div>
        <p className="text-sm text-muted-foreground">
          Why you chose X over Y. A great way to show engineering judgment in your README.
        </p>
      </motion.div>

      {/* Enable toggle */}
      <motion.div variants={item} className="flex items-center justify-between rounded-xl border border-border bg-card p-3 shadow-sm">
        <div>
          <div className="text-sm font-medium">Show Stack Decisions in README</div>
          <div className="text-xs text-muted-foreground">Toggle the stack decisions section on/off</div>
        </div>
        <Switch
          checked={stackDecisionsEnabled}
          onCheckedChange={(c) => set('stackDecisionsEnabled', c)}
        />
      </motion.div>

      {/* Add form */}
      <motion.div variants={item} className="space-y-3 rounded-xl border border-border bg-card p-4 shadow-sm">
        <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Add decision
        </Label>
        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label className="text-xs">Choice *</Label>
            <Input
              value={draft.choice}
              onChange={(e) => setDraft({ ...draft, choice: e.target.value })}
              placeholder="React over Vue"
              className="h-9 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Reason *</Label>
            <Textarea
              value={draft.reason}
              onChange={(e) => setDraft({ ...draft, reason: e.target.value })}
              placeholder="The ecosystem is larger, hiring is easier, and the mental model fits our team..."
              className="min-h-16 text-sm"
            />
          </div>
        </div>
        <div className="flex gap-2">
          <Button onClick={handleAdd} size="sm" className="gap-1.5">
            <Plus className="h-3.5 w-3.5" />
            Add decision
          </Button>
        </div>
      </motion.div>

      {/* List */}
      {stackDecisions.length === 0 ? (
        <motion.div variants={item} className="rounded-xl border border-dashed border-border py-12 text-center">
          <GitCompare className="mx-auto mb-3 h-8 w-8 text-muted-foreground/50" />
          <p className="text-sm text-muted-foreground">
            No stack decisions yet — add your first one above.
          </p>
        </motion.div>
      ) : (
        <div className="space-y-2">
          {stackDecisions.map((entry) => (
            <motion.div
              key={entry.id}
              variants={item}
              className="group flex items-start gap-3 rounded-xl border border-border bg-card p-3 shadow-sm transition hover:border-primary/30"
            >
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                <GitCompare className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium truncate">{entry.choice}</div>
                <div className="mt-1 text-xs text-muted-foreground/80 line-clamp-3">
                  {entry.reason}
                </div>
              </div>
              <div className="flex items-center gap-1 opacity-0 transition group-hover:opacity-100">
                <button
                  type="button"
                  onClick={() => removeStackDecision(entry.id)}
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
