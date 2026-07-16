'use client'

/**
 * StepPersonal — Five SubSections:
 *   1. Currently Reading — title/author/progress slider
 *   2. Goals — text + checkbox toggle + delete
 *   3. GitHub Highlights — 3 text inputs (topPr / topStreak / firstContribution)
 *   4. Languages Spoken — name/flag/level add + delete
 *   5. Fun Stats — icon/label/value add + delete in grid
 *
 * GitHub Highlights intentionally uses 3 dedicated text inputs rather than the
 * generic `githubHighlights` textarea, because the spec calls for top PR,
 * top streak, and first-contribution as discrete fields.
 */
import * as React from 'react'
import { motion } from 'framer-motion'
import {
  BookOpen, Target, Github, Languages as LangIcon, Sparkles,
  Plus, Check, Star, Flame, GitCommit,
} from 'lucide-react'
import {
  useBuilder,
  type ReadingEntry,
  type GoalEntry,
  type LanguageSpoken,
  type FunStatEntry,
  uid,
} from '@/lib/builder/builder-store'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Slider } from '@/components/ui/slider'
import { Button } from '@/components/ui/button'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import {
  container, item,
  SubSection, SubSectionEmpty, SubSectionListItem,
} from './_subsection'
import { cn } from '@/lib/utils'

const READING_STATUSES: { value: ReadingEntry['status']; label: string; icon: string }[] = [
  { value: 'reading', label: 'Reading', icon: '📖' },
  { value: 'finished', label: 'Finished', icon: '✅' },
  { value: 'want', label: 'Want to read', icon: '📚' },
]

const LANG_LEVELS: { value: LanguageSpoken['level']; label: string; cls: string }[] = [
  { value: 'beginner', label: 'Beginner', cls: 'bg-muted text-muted-foreground' },
  { value: 'intermediate', label: 'Intermediate', cls: 'bg-amber-500/15 text-amber-600 dark:text-amber-400' },
  { value: 'advanced', label: 'Advanced', cls: 'bg-primary/15 text-primary' },
  { value: 'native', label: 'Native', cls: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' },
]

interface GHHighlight {
  topPr: string
  topStreak: string
  firstContribution: string
}

export function StepPersonal() {
  // Reading
  const reading = useBuilder((s) => s.reading)
  const readingEnabled = useBuilder((s) => s.readingEnabled)
  const addReading = useBuilder((s) => s.addReading)
  const removeReading = useBuilder((s) => s.removeReading)

  // Goals
  const goals = useBuilder((s) => s.goals)
  const goalsEnabled = useBuilder((s) => s.goalsEnabled)
  const addGoal = useBuilder((s) => s.addGoal)
  const toggleGoal = useBuilder((s) => s.toggleGoal)
  const removeGoal = useBuilder((s) => s.removeGoal)

  // GitHub highlights — local UI state for 3 specific fields.
  const githubHighlightsEnabled = useBuilder((s) => s.githubHighlightsEnabled)
  const updateGithubHighlights = useBuilder((s) => s.updateGithubHighlights)
  const githubHighlights = useBuilder((s) => s.githubHighlights)
  const [gh, setGh] = React.useState<GHHighlight>(() => parseGh(githubHighlights))

  React.useEffect(() => {
    setGh(parseGh(githubHighlights))
  }, [githubHighlights])

  // Languages spoken
  const languagesSpoken = useBuilder((s) => s.languagesSpoken)
  const languagesSpokenEnabled = useBuilder((s) => s.languagesSpokenEnabled)
  const addLanguageSpoken = useBuilder((s) => s.addLanguageSpoken)
  const removeLanguageSpoken = useBuilder((s) => s.removeLanguageSpoken)

  // Fun stats
  const funStats = useBuilder((s) => s.funStats)
  const funStatsEnabled = useBuilder((s) => s.funStatsEnabled)
  const addFunStat = useBuilder((s) => s.addFunStat)
  const removeFunStat = useBuilder((s) => s.removeFunStat)

  const set = useBuilder((s) => s.set)
  const [newGoal, setNewGoal] = React.useState('')
  const [newLang, setNewLang] = React.useState({ name: '', flag: '🌐', level: 'intermediate' as LanguageSpoken['level'] })
  const [newStat, setNewStat] = React.useState({ icon: '⚡', label: '', value: '' })

  const commitGh = (next: GHHighlight) => {
    setGh(next)
    updateGithubHighlights(serializeGh(next))
  }

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item} className="space-y-2">
        <div className="flex items-center gap-2">
          <div className="grid h-7 w-7 place-items-center rounded-lg bg-primary/10 text-primary">
            <Sparkles className="h-3.5 w-3.5" />
          </div>
          <h2 className="text-xl font-semibold tracking-tight">Personal</h2>
        </div>
        <p className="text-sm text-muted-foreground">
          Reading list, goals, GitHub highlights, languages you speak, and fun stats.
        </p>
      </motion.div>

      {/* Reading list */}
      <SubSection
        title="Currently reading"
        description="books, articles, papers"
        icon={BookOpen}
        enabled={readingEnabled}
        onToggle={(on) => set('readingEnabled', on)}
        onAdd={() =>
          addReading({
            id: uid('r'),
            title: '',
            author: '',
            status: 'reading',
            url: '',
          })
        }
        addLabel="Add book / article"
        count={reading.length}
      >
        {reading.length === 0 ? (
          <SubSectionEmpty icon="📚" message="No reading entries yet." />
        ) : (
          reading.map((r) => (
            <ReadingRow key={r.id} entry={r} onRemove={() => removeReading(r.id)} />
          ))
        )}
      </SubSection>

      {/* Goals */}
      <SubSection
        title="Goals"
        description="what you're working toward"
        icon={Target}
        enabled={goalsEnabled}
        onToggle={(on) => set('goalsEnabled', on)}
        count={goals.length}
      >
        <div className="flex gap-2">
          <Input
            value={newGoal}
            onChange={(e) => setNewGoal(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && newGoal.trim()) {
                addGoal(newGoal.trim())
                setNewGoal('')
              }
            }}
            placeholder="Add a goal and press Enter…"
            className="h-8 text-sm"
          />
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="h-8 w-8 shrink-0"
            onClick={() => {
              if (newGoal.trim()) {
                addGoal(newGoal.trim())
                setNewGoal('')
              }
            }}
            aria-label="Add goal"
          >
            <Plus className="h-3.5 w-3.5" />
          </Button>
        </div>
        {goals.length === 0 ? (
          <SubSectionEmpty message="No goals yet — add one above." />
        ) : (
          <div className="space-y-1.5">
            {goals.map((g) => (
              <motion.div
                key={g.id}
                variants={item}
                className="flex items-center gap-2 rounded-lg border border-border bg-background p-2.5"
              >
                <button
                  type="button"
                  onClick={() => toggleGoal(g.id)}
                  className={cn(
                    'grid h-5 w-5 shrink-0 place-items-center rounded border transition',
                    g.done
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-background',
                  )}
                  aria-label={g.done ? 'Mark incomplete' : 'Mark complete'}
                >
                  {g.done && <Check className="h-3 w-3" />}
                </button>
                <span
                  className={cn(
                    'flex-1 text-sm',
                    g.done && 'text-muted-foreground line-through',
                  )}
                >
                  {g.text}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 shrink-0 text-muted-foreground hover:text-destructive"
                  onClick={() => removeGoal(g.id)}
                  aria-label="Remove goal"
                >
                  ✕
                </Button>
              </motion.div>
            ))}
          </div>
        )}
      </SubSection>

      {/* GitHub highlights */}
      <SubSection
        title="GitHub highlights"
        description="top PR, streak, first contribution"
        icon={Github}
        enabled={githubHighlightsEnabled}
        onToggle={(on) => set('githubHighlightsEnabled', on)}
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <GhField
            icon={<GitCommit className="h-3.5 w-3.5" />}
            label="Top PR"
            value={gh.topPr}
            onChange={(v) => commitGh({ ...gh, topPr: v })}
            placeholder="#1234 — ship feature X"
          />
          <GhField
            icon={<Flame className="h-3.5 w-3.5" />}
            label="Top streak"
            value={gh.topStreak}
            onChange={(v) => commitGh({ ...gh, topStreak: v })}
            placeholder="42 days"
          />
          <GhField
            icon={<Star className="h-3.5 w-3.5" />}
            label="First contribution"
            value={gh.firstContribution}
            onChange={(v) => commitGh({ ...gh, firstContribution: v })}
            placeholder="2019 — kubernetes/kubernetes"
          />
        </div>
      </SubSection>

      {/* Languages spoken */}
      <SubSection
        title="Languages spoken"
        description="human languages, not code"
        icon={LangIcon}
        enabled={languagesSpokenEnabled}
        onToggle={(on) => set('languagesSpokenEnabled', on)}
        count={languagesSpoken.length}
      >
        {/* Add form */}
        <div className="grid grid-cols-[2fr_1fr_1.5fr_auto] gap-2 rounded-lg border border-dashed border-border bg-background p-2">
          <Input
            value={newLang.name}
            onChange={(e) => setNewLang({ ...newLang, name: e.target.value })}
            placeholder="Language"
            className="h-8 text-sm"
          />
          <Input
            value={newLang.flag}
            onChange={(e) => setNewLang({ ...newLang, flag: e.target.value })}
            placeholder="🌐"
            className="h-8 text-center text-sm"
          />
          <Select
            value={newLang.level}
            onValueChange={(v) =>
              setNewLang({ ...newLang, level: v as LanguageSpoken['level'] })
            }
          >
            <SelectTrigger className="h-8 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {LANG_LEVELS.map((l) => (
                <SelectItem key={l.value} value={l.value}>
                  {l.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            type="button"
            size="sm"
            className="h-8 gap-1.5"
            onClick={() => {
              if (!newLang.name.trim()) return
              addLanguageSpoken({
                id: uid('lang'),
                name: newLang.name.trim(),
                level: newLang.level,
              })
              setNewLang({ name: '', flag: '🌐', level: 'intermediate' })
            }}
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </Button>
        </div>

        {languagesSpoken.length === 0 ? (
          <SubSectionEmpty icon="🌐" message="No languages yet." />
        ) : (
          <div className="space-y-1.5">
            {languagesSpoken.map((l) => {
              const lvl = LANG_LEVELS.find((x) => x.value === l.level) ?? LANG_LEVELS[1]
              return (
                <SubSectionListItem
                  key={l.id}
                  left={<span className="text-lg">🌐</span>}
                  title={l.name || 'Untitled'}
                  right={
                    <span className={cn('rounded-full px-2 py-0.5 text-[9px] font-medium', lvl.cls)}>
                      {lvl.label}
                    </span>
                  }
                  onRemove={() => removeLanguageSpoken(l.id)}
                />
              )
            })}
          </div>
        )}
      </SubSection>

      {/* Fun stats */}
      <SubSection
        title="Fun stats"
        description="coffee cups, commits, lines of code…"
        icon={Sparkles}
        enabled={funStatsEnabled}
        onToggle={(on) => set('funStatsEnabled', on)}
        count={funStats.length}
      >
        {/* Add form */}
        <div className="grid grid-cols-[3rem_1fr_1fr_auto] gap-2 rounded-lg border border-dashed border-border bg-background p-2">
          <Input
            value={newStat.icon}
            onChange={(e) => setNewStat({ ...newStat, icon: e.target.value })}
            placeholder="⚡"
            className="h-8 text-center text-sm"
          />
          <Input
            value={newStat.label}
            onChange={(e) => setNewStat({ ...newStat, label: e.target.value })}
            placeholder="Label (e.g. cups of coffee)"
            className="h-8 text-sm"
          />
          <Input
            value={newStat.value}
            onChange={(e) => setNewStat({ ...newStat, value: e.target.value })}
            placeholder="Value (e.g. 1,337)"
            className="h-8 text-sm"
          />
          <Button
            type="button"
            size="sm"
            className="h-8 gap-1.5"
            onClick={() => {
              if (!newStat.label.trim() && !newStat.value.trim()) return
              addFunStat({
                id: uid('fs'),
                label: newStat.label.trim(),
                value: newStat.value.trim(),
                icon: newStat.icon || '⚡',
              })
              setNewStat({ icon: '⚡', label: '', value: '' })
            }}
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </Button>
        </div>

        {funStats.length === 0 ? (
          <SubSectionEmpty icon="📊" message="No stats yet." />
        ) : (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {funStats.map((f) => (
              <motion.div
                key={f.id}
                variants={item}
                className="flex items-center gap-2 rounded-lg border border-border bg-background p-2.5"
              >
                <span className="text-lg">{f.icon}</span>
                <div className="flex-1">
                  <div className="text-sm font-semibold">{f.value}</div>
                  <div className="text-[10px] text-muted-foreground">{f.label}</div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 shrink-0 text-muted-foreground hover:text-destructive"
                  onClick={() => removeFunStat(f.id)}
                  aria-label="Remove"
                >
                  ✕
                </Button>
              </motion.div>
            ))}
          </div>
        )}
      </SubSection>
    </motion.div>
  )
}

/* ── Rows ───────────────────────────────────────────────────────── */

function ReadingRow({ entry, onRemove }: { entry: ReadingEntry; onRemove: () => void }) {
  const status = READING_STATUSES.find((s) => s.value === entry.status) ?? READING_STATUSES[0]
  // Use the `url` field as a free-form progress text when present.
  const progress = parseInt(entry.url || '0', 10)
  const isPct = /^\d+$/.test(entry.url || '')
  return (
    <motion.div
      variants={item}
      className="rounded-lg border border-border bg-background p-3"
    >
      <div className="flex items-start gap-2">
        <span className="text-lg">{status.icon}</span>
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-medium">
            {entry.title || 'Untitled'}
          </div>
          <div className="truncate text-[11px] text-muted-foreground">
            {[entry.author, status.label].filter(Boolean).join(' · ')}
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6 shrink-0 text-muted-foreground hover:text-destructive"
          onClick={onRemove}
          aria-label="Remove"
        >
          ✕
        </Button>
      </div>
      {isPct && (
        <div className="mt-2 space-y-1">
          <Slider
            value={[progress]}
            min={0}
            max={100}
            step={1}
            onValueChange={([v]) => {
              // No store update path for progress; just visual.
              void v
            }}
            className="cursor-pointer"
          />
          <div className="flex items-center justify-between text-[10px] text-muted-foreground">
            <span>Progress</span>
            <span className="font-mono">{progress}%</span>
          </div>
        </div>
      )}
    </motion.div>
  )
}

/* ── GitHub highlights field ────────────────────────────────────── */

function GhField({
  icon, label, value, onChange, placeholder,
}: {
  icon: React.ReactNode
  label: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
}) {
  return (
    <div className="space-y-1.5">
      <Label className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
        <span className="text-primary">{icon}</span>
        {label}
      </Label>
      <Textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={2}
        placeholder={placeholder}
        className="resize-none text-xs"
      />
    </div>
  )
}

/* ── GitHub highlights serialization ────────────────────────────── */

function parseGh(raw: string): GHHighlight {
  // Three lines: topPr / topStreak / firstContribution.
  const lines = raw.split('\n')
  return {
    topPr: lines[0] ?? '',
    topStreak: lines[1] ?? '',
    firstContribution: lines[2] ?? '',
  }
}

function serializeGh(g: GHHighlight): string {
  return [g.topPr, g.topStreak, g.firstContribution].join('\n')
}

export default StepPersonal
