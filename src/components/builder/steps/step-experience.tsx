'use client'

/**
 * StepExperience — Work History + Skills Matrix (with progress bars) + Open
 * Source subsections.
 *
 * The Skills Matrix groups skills by category, shows a coloured progress bar
 * per skill, and allows inline level changes via a Select. Open Source rows
 * expose external links.
 */
import * as React from 'react'
import { motion } from 'framer-motion'
import { Briefcase, Target, GitBranch, Star, ExternalLink } from 'lucide-react'
import {
  useBuilder,
  type ExperienceEntry,
  type SkillEntry,
  type OpenSourceEntry,
  uid,
} from '@/lib/builder/builder-store'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Button } from '@/components/ui/button'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import {
  container, item,
  SubSection, SubSectionCard, SubSectionEmpty, SubSectionListItem,
} from './_subsection'
import { cn } from '@/lib/utils'

const SKILL_LEVELS: { value: SkillEntry['level']; label: string; pct: number; color: string }[] = [
  { value: 'beginner', label: 'Beginner', pct: 25, color: 'bg-amber-500' },
  { value: 'intermediate', label: 'Intermediate', pct: 55, color: 'bg-sky-500' },
  { value: 'advanced', label: 'Advanced', pct: 80, color: 'bg-emerald-500' },
  { value: 'expert', label: 'Expert', pct: 100, color: 'bg-primary' },
]

export function StepExperience() {
  const experience = useBuilder((s) => s.experience)
  const experienceEnabled = useBuilder((s) => s.experienceEnabled)
  const addExperience = useBuilder((s) => s.addExperience)
  const updateExperience = useBuilder((s) => s.updateExperience)
  const removeExperience = useBuilder((s) => s.removeExperience)

  const skills = useBuilder((s) => s.skills)
  const skillsEnabled = useBuilder((s) => s.skillsEnabled)
  const addSkill = useBuilder((s) => s.addSkill)
  const updateSkill = useBuilder((s) => s.updateSkill)
  const removeSkill = useBuilder((s) => s.removeSkill)

  const openSource = useBuilder((s) => s.openSource)
  const openSourceEnabled = useBuilder((s) => s.openSourceEnabled)
  const addOpenSource = useBuilder((s) => s.addOpenSource)
  const removeOpenSource = useBuilder((s) => s.removeOpenSource)
  const set = useBuilder((s) => s.set)

  const [editingExp, setEditingExp] = React.useState<string | null>(null)
  const [newOssName, setNewOssName] = React.useState('')
  const [newOssUrl, setNewOssUrl] = React.useState('')

  const handleAddExperience = () => {
    const e: ExperienceEntry = {
      id: uid('exp'),
      company: '',
      role: '',
      startDate: '',
      endDate: '',
      description: '',
      current: false,
    }
    addExperience(e)
    setEditingExp(e.id)
  }

  const handleAddSkill = (category = 'General') => {
    addSkill({
      id: uid('skill'),
      name: '',
      level: 'intermediate',
      category,
    })
  }

  const handleAddOpenSource = () => {
    if (!newOssName.trim() && !newOssUrl.trim()) return
    const match = newOssUrl.match(/github\.com\/([^/]+\/[^/]+)/)
    const name = newOssName.trim() || match?.[1] || newOssUrl.trim()
    addOpenSource({
      id: uid('oss'),
      name,
      description: '',
      url: newOssUrl.trim(),
      stars: 0,
    })
    setNewOssName('')
    setNewOssUrl('')
  }

  // Skills grouped by category for the matrix.
  const skillsByCategory = React.useMemo(() => {
    const map = new Map<string, SkillEntry[]>()
    for (const s of skills) {
      const cat = s.category || 'General'
      const arr = map.get(cat) ?? []
      arr.push(s)
      map.set(cat, arr)
    }
    return Array.from(map.entries())
  }, [skills])

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item} className="space-y-2">
        <div className="flex items-center gap-2">
          <div className="grid h-7 w-7 place-items-center rounded-lg bg-primary/10 text-primary">
            <Briefcase className="h-3.5 w-3.5" />
          </div>
          <h2 className="text-xl font-semibold tracking-tight">Experience</h2>
        </div>
        <p className="text-sm text-muted-foreground">
          Work history, skills matrix, and open-source contributions.
        </p>
      </motion.div>

      {/* Work history */}
      <SubSection
        title="Work history"
        description="roles & companies"
        icon={Briefcase}
        enabled={experienceEnabled}
        onToggle={(on) => set('experienceEnabled', on)}
        onAdd={handleAddExperience}
        addLabel="Add work experience"
        count={experience.length}
      >
        {experience.length === 0 ? (
          <SubSectionEmpty
            icon="💼"
            message="No work history yet. Click Add work experience to add one."
          />
        ) : (
          experience.map((e) => (
            <SubSectionCard
              key={e.id}
              title={e.role || 'Untitled role'}
              subtitle={e.company}
              meta={[e.startDate, e.current ? 'present' : e.endDate].filter(Boolean).join(' — ')}
              editing={editingExp === e.id}
              onEdit={() => setEditingExp(e.id)}
              onSave={() => setEditingExp(null)}
              onCancel={() => setEditingExp(null)}
              onRemove={() => removeExperience(e.id)}
            >
              <ExperienceForm
                entry={e}
                onChange={(patch) => updateExperience(e.id, patch)}
              />
            </SubSectionCard>
          ))
        )}
      </SubSection>

      {/* Skills matrix */}
      <SubSection
        title="Skills matrix"
        description="categorised with levels"
        icon={Target}
        enabled={skillsEnabled}
        onToggle={(on) => set('skillsEnabled', on)}
        onAdd={() => handleAddSkill()}
        addLabel="Add skill"
        count={skills.length}
      >
        {skills.length === 0 ? (
          <SubSectionEmpty
            icon="🎯"
            message="No skills yet. Click Add skill to add one."
          />
        ) : (
          <div className="space-y-3">
            {skillsByCategory.map(([cat, list]) => (
              <div
                key={cat}
                className="rounded-lg border border-border bg-background p-3"
              >
                <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {cat}
                </div>
                <div className="space-y-1.5">
                  {list.map((sk) => {
                    const level =
                      SKILL_LEVELS.find((l) => l.value === sk.level) ?? SKILL_LEVELS[1]
                    return (
                      <motion.div
                        key={sk.id}
                        variants={item}
                        className="flex items-center gap-2"
                      >
                        <Input
                          value={sk.name}
                          onChange={(e) => updateSkill(sk.id, { name: e.target.value })}
                          placeholder="Skill name"
                          className="h-8 w-32 text-xs sm:w-40"
                        />
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                          <div
                            className={cn('h-full rounded-full transition-all', level.color)}
                            style={{ width: `${level.pct}%` }}
                          />
                        </div>
                        <Select
                          value={sk.level}
                          onValueChange={(v) =>
                            updateSkill(sk.id, { level: v as SkillEntry['level'] })
                          }
                        >
                          <SelectTrigger className="h-8 w-24 rounded-md text-xs sm:w-28">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {SKILL_LEVELS.map((l) => (
                              <SelectItem key={l.value} value={l.value}>
                                {l.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 shrink-0 text-muted-foreground hover:text-destructive"
                          onClick={() => removeSkill(sk.id)}
                          aria-label="Remove skill"
                        >
                          ✕
                        </Button>
                      </motion.div>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </SubSection>

      {/* Open source */}
      <SubSection
        title="Open source"
        description="repos you maintain or contribute to"
        icon={GitBranch}
        enabled={openSourceEnabled}
        onToggle={(on) => set('openSourceEnabled', on)}
        count={openSource.length}
      >
        {/* Add form */}
        <div className="grid grid-cols-1 gap-2 rounded-lg border border-dashed border-border bg-background p-3 sm:grid-cols-[1fr_2fr_auto]">
          <Input
            value={newOssName}
            onChange={(e) => setNewOssName(e.target.value)}
            placeholder="Title"
            className="h-8 text-sm"
          />
          <Input
            value={newOssUrl}
            onChange={(e) => setNewOssUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                handleAddOpenSource()
              }
            }}
            placeholder="https://github.com/owner/repo"
            className="h-8 text-sm"
          />
          <Button
            type="button"
            size="sm"
            onClick={handleAddOpenSource}
            className="h-8 gap-1.5"
          >
            <GitBranch className="h-3.5 w-3.5" />
            Add
          </Button>
        </div>

        {openSource.length === 0 ? (
          <SubSectionEmpty
            icon="🔮"
            message="No open source entries yet — add a repo above."
          />
        ) : (
          openSource.map((o) => (
            <SubSectionListItem
              key={o.id}
              left={
                <span className="grid h-7 w-7 place-items-center rounded-md bg-primary/10 text-primary">
                  <GitBranch className="h-3.5 w-3.5" />
                </span>
              }
              title={o.name || 'Untitled project'}
              subtitle={o.description}
              right={
                <div className="flex flex-col items-end gap-0.5 text-[10px] text-muted-foreground">
                  {o.stars > 0 && (
                    <span className="flex items-center gap-0.5">
                      <Star className="h-2.5 w-2.5 text-amber-500" />
                      {o.stars}
                    </span>
                  )}
                  {o.url && (
                    <a
                      href={o.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-0.5 text-primary hover:underline"
                    >
                      <ExternalLink className="h-2.5 w-2.5" />
                      repo
                    </a>
                  )}
                </div>
              }
              onRemove={() => removeOpenSource(o.id)}
            />
          ))
        )}
      </SubSection>
    </motion.div>
  )
}

/* ── Forms ──────────────────────────────────────────────────────── */

function ExperienceForm({
  entry,
  onChange,
}: {
  entry: ExperienceEntry
  onChange: (patch: Partial<ExperienceEntry>) => void
}) {
  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      <Field label="Role">
        <Input
          value={entry.role}
          onChange={(e) => onChange({ role: e.target.value })}
          className="h-8 text-sm"
          placeholder="Senior Engineer"
        />
      </Field>
      <Field label="Company">
        <Input
          value={entry.company}
          onChange={(e) => onChange({ company: e.target.value })}
          className="h-8 text-sm"
          placeholder="Acme Inc."
        />
      </Field>
      <Field label="Start">
        <Input
          value={entry.startDate}
          onChange={(e) => onChange({ startDate: e.target.value })}
          className="h-8 text-sm"
          placeholder="2022-01"
        />
      </Field>
      <div className="flex items-end gap-2">
        <Field label="End">
          <Input
            value={entry.endDate}
            onChange={(e) => onChange({ endDate: e.target.value })}
            disabled={entry.current}
            className="h-8 text-sm"
            placeholder="2024-01"
          />
        </Field>
        <label className="flex items-center gap-1.5 pb-1.5 text-xs">
          <Switch
            checked={entry.current}
            onCheckedChange={(c) => onChange({ current: c })}
          />
          Current
        </label>
      </div>
      <div className="sm:col-span-2">
        <Field label="Description">
          <Textarea
            value={entry.description}
            onChange={(e) => onChange({ description: e.target.value })}
            rows={3}
            className="resize-none text-sm"
            placeholder="What did you ship? What did you learn?"
          />
        </Field>
      </div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <Label className="text-[11px] text-muted-foreground">{label}</Label>
      {children}
    </div>
  )
}

export default StepExperience
