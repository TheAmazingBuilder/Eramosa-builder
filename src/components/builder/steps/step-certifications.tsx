'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { Award, Plus, Trash2, Pencil, Check, ExternalLink } from 'lucide-react'
import { useBuilder, CertificationEntry } from '@/lib/builder/builder-store'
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

const EMPTY_ENTRY: Omit<CertificationEntry, 'id'> = {
  name: '',
  issuer: '',
  year: '',
  url: '',
}

export function StepCertifications() {
  const certifications = useBuilder((s) => s.certifications)
  const certificationsEnabled = useBuilder((s) => s.certificationsEnabled)
  const set = useBuilder((s) => s.set)
  const addCertification = useBuilder((s) => s.addCertification)
  const updateCertification = useBuilder((s) => s.updateCertification)
  const removeCertification = useBuilder((s) => s.removeCertification)

  const [editingId, setEditingId] = React.useState<string | null>(null)
  const [draft, setDraft] = React.useState<Omit<CertificationEntry, 'id'>>(EMPTY_ENTRY)

  const handleAdd = () => {
    if (!draft.name.trim() || !draft.issuer.trim()) {
      toast.error('Name and issuer are required')
      return
    }
    addCertification(draft)
    setDraft(EMPTY_ENTRY)
    toast.success('Certification added')
  }

  const handleStartEdit = (entry: CertificationEntry) => {
    setEditingId(entry.id)
    setDraft({
      name: entry.name,
      issuer: entry.issuer,
      year: entry.year,
      url: entry.url,
    })
  }

  const handleSaveEdit = () => {
    if (!editingId) return
    if (!draft.name.trim() || !draft.issuer.trim()) {
      toast.error('Name and issuer are required')
      return
    }
    updateCertification(editingId, draft)
    setEditingId(null)
    setDraft(EMPTY_ENTRY)
    toast.success('Certification updated')
  }

  const handleCancelEdit = () => {
    setEditingId(null)
    setDraft(EMPTY_ENTRY)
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
            <Award className="h-3.5 w-3.5" />
          </div>
          <h2 className="text-xl font-semibold tracking-tight">Certifications</h2>
          <span className="rounded-full bg-primary/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-primary">
            {certifications.length}
          </span>
        </div>
        <p className="text-sm text-muted-foreground">
          Showcase your professional certifications — AWS, Google Cloud, Azure, Kubernetes, etc. Each becomes a clickable badge in your README.
        </p>
      </motion.div>

      {/* Enable toggle */}
      <motion.div variants={item} className="flex items-center justify-between rounded-xl border border-border bg-card p-3 shadow-sm">
        <div>
          <div className="text-sm font-medium">Show Certifications in README</div>
          <div className="text-xs text-muted-foreground">Toggle the certifications section on/off</div>
        </div>
        <Switch
          checked={certificationsEnabled}
          onCheckedChange={(c) => set('certificationsEnabled', c)}
        />
      </motion.div>

      {/* Add / Edit form */}
      <motion.div variants={item} className="space-y-3 rounded-xl border border-border bg-card p-4 shadow-sm">
        <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {editingId ? 'Edit certification' : 'Add certification'}
        </Label>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label className="text-xs">Name *</Label>
            <Input
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              placeholder="AWS Solutions Architect"
              className="h-9 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Issuer *</Label>
            <Input
              value={draft.issuer}
              onChange={(e) => setDraft({ ...draft, issuer: e.target.value })}
              placeholder="Amazon Web Services"
              className="h-9 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Year</Label>
            <Input
              value={draft.year}
              onChange={(e) => setDraft({ ...draft, year: e.target.value })}
              placeholder="2024"
              className="h-9 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Verify URL</Label>
            <Input
              value={draft.url}
              onChange={(e) => setDraft({ ...draft, url: e.target.value })}
              placeholder="https://credly.com/..."
              className="h-9 text-sm"
            />
          </div>
        </div>
        <div className="flex gap-2">
          {editingId ? (
            <>
              <Button onClick={handleSaveEdit} size="sm" className="gap-1.5">
                <Check className="h-3.5 w-3.5" />
                Save changes
              </Button>
              <Button onClick={handleCancelEdit} variant="outline" size="sm">
                Cancel
              </Button>
            </>
          ) : (
            <Button onClick={handleAdd} size="sm" className="gap-1.5">
              <Plus className="h-3.5 w-3.5" />
              Add certification
            </Button>
          )}
        </div>
      </motion.div>

      {/* List */}
      {certifications.length === 0 ? (
        <motion.div variants={item} className="rounded-xl border border-dashed border-border py-12 text-center">
          <Award className="mx-auto mb-3 h-8 w-8 text-muted-foreground/50" />
          <p className="text-sm text-muted-foreground">
            No certifications yet — add your first one above.
          </p>
        </motion.div>
      ) : (
        <div className="space-y-2">
          {certifications.map((entry, idx) => (
            <motion.div
              key={entry.id}
              variants={item}
              className="group flex items-center gap-3 rounded-xl border border-border bg-card p-3 shadow-sm transition hover:border-primary/30"
            >
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                <Award className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium truncate">{entry.name}</span>
                  {entry.url && (
                    <a
                      href={entry.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-muted-foreground transition hover:text-primary"
                      title="Verify"
                    >
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
                <div className="text-xs text-muted-foreground">
                  {entry.issuer}
                  {entry.year && ` · ${entry.year}`}
                </div>
              </div>
              <div className="flex items-center gap-1 opacity-0 transition group-hover:opacity-100">
                <button
                  type="button"
                  onClick={() => handleStartEdit(entry)}
                  className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground transition hover:bg-primary/10 hover:text-primary"
                  title="Edit"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => removeCertification(entry.id)}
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
