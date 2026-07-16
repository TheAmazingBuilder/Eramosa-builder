'use client'

/**
 * WizardStepper — the 11-step navigation.
 *
 * Steps (0–10): Identity → About → Tech Stack → AI/ML Stack → Education →
 * Experience → Personal → Career → Socials → Projects → Add-ons.
 *
 * Exports:
 *   • STEPS         — array of step metadata
 *   • SidebarNav    — desktop vertical sidebar with progress bar + per-step
 *                     metrics + pro tip footer
 *   • MobileStepper — compact horizontal stepper with progress dots
 */
import * as React from 'react'
import { motion } from 'framer-motion'
import {
  User, FileText, Layers, Cpu, GraduationCap, Briefcase, Sparkles,
  BriefcaseBusiness, Share2, FolderGit2, Puzzle, Check, ChevronRight,
  Lightbulb,
} from 'lucide-react'
import { useBuilder } from '@/lib/builder/builder-store'
import { cn } from '@/lib/utils'

export interface StepMeta {
  id: number
  name: string
  desc: string
  icon: React.ComponentType<{ className?: string }>
}

/** 11 wizard steps — matches TOTAL_STEPS in the store. */
export const STEPS: StepMeta[] = [
  { id: 0,  name: 'Identity',    desc: 'Who you are',           icon: User },
  { id: 1,  name: 'About',       desc: 'Bio & quick facts',     icon: FileText },
  { id: 2,  name: 'Tech Stack',  desc: 'Languages & tools',     icon: Layers },
  { id: 3,  name: 'AI/ML Stack', desc: 'ML & LLM tooling',      icon: Cpu },
  { id: 4,  name: 'Education',   desc: 'Degrees & certs',       icon: GraduationCap },
  { id: 5,  name: 'Experience',  desc: 'Work & skills',         icon: Briefcase },
  { id: 6,  name: 'Personal',    desc: 'Reading, goals, fun',   icon: Sparkles },
  { id: 7,  name: 'Career',      desc: 'Hire me & resume',      icon: BriefcaseBusiness },
  { id: 8,  name: 'Socials',     desc: 'Connect with me',       icon: Share2 },
  { id: 9,  name: 'Projects',    desc: 'Featured repos',        icon: FolderGit2 },
  { id: 10, name: 'Add-ons',     desc: 'Stats & widgets',       icon: Puzzle },
]

/** Vertical sidebar navigation — premium editorial style. */
export function SidebarNav() {
  const step = useBuilder((s) => s.step)
  const setStep = useBuilder((s) => s.setStep)
  const username = useBuilder((s) => s.username)
  const bio = useBuilder((s) => s.bio)
  const selectedTech = useBuilder((s) => s.selectedTech)
  const selectedAiMl = useBuilder((s) => s.selectedAiMl)
  const socials = useBuilder((s) => s.socials)
  const projects = useBuilder((s) => s.projects)
  const addons = useBuilder((s) => s.addons)
  const education = useBuilder((s) => s.education)
  const certifications = useBuilder((s) => s.certifications)
  const experience = useBuilder((s) => s.experience)
  const skills = useBuilder((s) => s.skills)
  const reading = useBuilder((s) => s.reading)
  const goals = useBuilder((s) => s.goals)
  const languagesSpoken = useBuilder((s) => s.languagesSpoken)
  const funStats = useBuilder((s) => s.funStats)

  // Progress metrics per step (for badges).
  const stepMetrics: Record<number, { count: number; label: string }> = {
    0: { count: username ? 1 : 0, label: 'user' },
    1: { count: bio.trim() ? 1 : 0, label: 'bio' },
    2: { count: selectedTech.length, label: 'tech' },
    3: { count: selectedAiMl.length, label: 'tools' },
    4: { count: education.length + certifications.length, label: 'edu' },
    5: { count: experience.length + skills.length, label: 'jobs' },
    6: {
      count: reading.length + goals.length + languagesSpoken.length + funStats.length,
      label: 'items',
    },
    8: { count: socials.filter((s) => s.value.trim()).length, label: 'links' },
    9: { count: projects.length, label: 'repos' },
    10: { count: Object.values(addons.enabled).filter(Boolean).length, label: 'widgets' },
  }

  const progress = ((step + 1) / STEPS.length) * 100

  return (
    <nav className="flex h-full flex-col">
      {/* Brand / progress */}
      <div className="border-b border-border/60 p-4">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Progress
          </span>
          <span className="font-mono text-[10px] text-muted-foreground">
            {Math.round(progress)}%
          </span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-primary to-primary/70"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ type: 'spring', stiffness: 200, damping: 30 }}
          />
        </div>
      </div>

      {/* Steps */}
      <ol className="scroll-studio flex-1 space-y-1 overflow-y-auto p-3">
        {STEPS.map((s) => {
          const active = step === s.id
          const done = step > s.id
          const Icon = s.icon
          const metric = stepMetrics[s.id]
          return (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => setStep(s.id)}
                className={cn(
                  'group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all',
                  active
                    ? 'bg-primary/10 text-foreground'
                    : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground',
                )}
              >
                {active && (
                  <motion.span
                    layoutId="sidebar-active"
                    className="absolute inset-0 rounded-xl border border-primary/30 bg-primary/5"
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  />
                )}
                <span
                  className={cn(
                    'relative grid h-8 w-8 shrink-0 place-items-center rounded-lg border transition-all',
                    active
                      ? 'border-primary/30 bg-primary text-primary-foreground shadow-sm'
                      : done
                        ? 'border-primary/30 bg-primary/10 text-primary'
                        : 'border-border bg-muted/40 text-muted-foreground group-hover:border-border/80',
                  )}
                >
                  {done ? <Check className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
                </span>
                <div className="relative min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        'truncate text-sm font-medium',
                        active && 'text-foreground',
                      )}
                    >
                      {s.name}
                    </span>
                    {metric && metric.count > 0 && (
                      <span
                        className={cn(
                          'rounded-full px-1.5 py-0.5 font-mono text-[9px] font-semibold',
                          active
                            ? 'bg-primary/20 text-primary'
                            : 'bg-muted text-muted-foreground',
                        )}
                      >
                        {metric.count}
                      </span>
                    )}
                  </div>
                  <div className="truncate text-[11px] text-muted-foreground/80">
                    {s.desc}
                  </div>
                </div>
                {active && <ChevronRight className="relative h-4 w-4 text-primary" />}
              </button>
            </li>
          )
        })}
      </ol>

      {/* Footer tip */}
      <div className="border-t border-border/60 p-4">
        <div className="rounded-lg border border-border/60 bg-muted/30 p-3">
          <div className="mb-1 flex items-center gap-1.5">
            <Lightbulb className="h-3 w-3 text-primary" />
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Pro tip
            </span>
          </div>
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            Press{' '}
            <kbd className="rounded border border-border bg-background px-1 font-mono text-[9px]">
              ⌘K
            </kbd>{' '}
            for the command palette,{' '}
            <kbd className="rounded border border-border bg-background px-1 font-mono text-[9px]">
              ⌘Z
            </kbd>{' '}
            to undo.
          </p>
        </div>
      </div>
    </nav>
  )
}

/** Mobile horizontal stepper (compact, with progress dots). */
export function MobileStepper() {
  const step = useBuilder((s) => s.step)
  const setStep = useBuilder((s) => s.setStep)

  return (
    <div className="border-b border-border/60 bg-card/40 px-4 py-3">
      <div className="flex items-center gap-2">
        <span className="font-mono text-[10px] text-muted-foreground">
          {String(step + 1).padStart(2, '0')} / {String(STEPS.length).padStart(2, '0')}
        </span>
        <div className="flex flex-1 gap-1">
          {STEPS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setStep(s.id)}
              className={cn(
                'h-1.5 flex-1 rounded-full transition-all',
                step >= s.id ? 'bg-primary' : 'bg-muted',
              )}
              aria-label={s.name}
            />
          ))}
        </div>
      </div>
      <div className="mt-1.5 flex items-center justify-between">
        <span className="text-xs font-semibold">{STEPS[step].name}</span>
        <span className="text-[11px] text-muted-foreground">{STEPS[step].desc}</span>
      </div>
    </div>
  )
}

export default SidebarNav
