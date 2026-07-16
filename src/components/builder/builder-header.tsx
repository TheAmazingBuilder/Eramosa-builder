'use client'

/**
 * BuilderHeader — the sticky top bar of the builder.
 *
 * Cleanup (v2): only essential tools remain in the header. Language switcher,
 * JSON import/export, version history, GitHub sync, OG card generator, and
 * achievements have been moved off the header (they remain accessible via the
 * command palette). What's left, left → right:
 *
 *   • Brand (EramosaLogo + "Eramosa" — click = easter egg + reload)
 *   • Creation tools: PresetPicker, GitHubImporter, AiBioGenerator,
 *     BannerGeneratorDialog, MoodPicker
 *   • Utilities: ShareDialog, DeployBar (primary), HealthScoreBadge (NEW),
 *     Community, CommandPalette trigger
 *   • Undo / Redo (reactive via useHistoryFlags)
 *   • Accent color picker (15 presets + HexColorPicker)
 *   • Headline color picker (10 presets)
 *   • Theme toggle (Sun / Moon)
 *   • GitHub external link
 *
 * The HealthScoreBadge subscribes to the entire store so it updates on every
 * keystroke. It renders a small colored disc with the score (0–100) and opens
 * a detailed breakdown dialog on click.
 */
import * as React from 'react'
import { HexColorPicker } from 'react-colorful'
import {
  Check, Palette, Sun, Moon, Github, Droplet, Undo2, Redo2,
  Users, Command as CommandIcon, X, Activity,
} from 'lucide-react'
import { useTheme } from 'next-themes'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from '@/components/ui/dialog'
import { useBuilder, useHistoryFlags } from '@/lib/builder/builder-store'
import {
  calculateHealthScore, getGrade, getScoreColor,
} from '@/lib/builder/health-score'
import type { HealthCategory, HealthReport } from '@/lib/builder/health-score'
import { toast } from 'sonner'
import { EramosaLogo } from './eramosa-logo'
import { PresetPicker } from './preset-picker'
import { GitHubImporter } from './github-importer'
import { AiBioGenerator } from './ai-bio-generator'
import { BannerGeneratorDialog } from './banner-generator-dialog'
import { DiffViewerDialog } from './diff-viewer-dialog'
import { SocialPreviewDialog } from './social-preview-dialog'
import { EmbedWidgetDialog } from './embed-widget-dialog'
import { MoodPicker } from './mood-picker'
import { ShareDialog } from './share-dialog'
import { DeployBar } from './deploy-bar'
import CommunityPage from './community-page'
import { AuthButton } from './auth-button'
import { CommandPalette } from './command-palette'
import { useEasterEggs, MatrixOverlay } from './easter-eggs'
import {
  Tooltip, TooltipTrigger, TooltipContent, TooltipProvider,
} from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

const ACCENT_PRESETS: { name: string; hex: string }[] = [
  { name: 'Dark Blue', hex: '#1e3a8a' },
  { name: 'Royal Blue', hex: '#1d4ed8' },
  { name: 'Sky', hex: '#0ea5e9' },
  { name: 'Cyan', hex: '#06b6d4' },
  { name: 'Indigo', hex: '#4f46e5' },
  { name: 'Violet', hex: '#7c3aed' },
  { name: 'Fuchsia', hex: '#c026d3' },
  { name: 'Pink', hex: '#db2777' },
  { name: 'Rose', hex: '#e11d48' },
  { name: 'Orange', hex: '#ea580c' },
  { name: 'Amber', hex: '#d97706' },
  { name: 'Lime', hex: '#65a30d' },
  { name: 'Emerald', hex: '#059669' },
  { name: 'Teal', hex: '#0d9488' },
  { name: 'Slate', hex: '#475569' },
]

const HEADLINE_PRESETS = [
  '#2f81f7', '#a371f7', '#f778ba', '#3fb950', '#e3b341',
  '#ff7b72', '#56d4dd', '#ff9bce', '#79c0ff', '#d2a8ff',
]

export function BuilderHeader() {
  const { theme, setTheme, resolvedTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)
  const accentColor = useBuilder((s) => s.accentColor)
  const headlineColor = useBuilder((s) => s.headlineColor)
  const set = useBuilder((s) => s.set)
  const undo = useBuilder((s) => s.undo)
  const redo = useBuilder((s) => s.redo)
  const { canUndo, canRedo } = useHistoryFlags()

  const [communityOpen, setCommunityOpen] = React.useState(false)
  const [showMatrix, setShowMatrix] = React.useState(false)

  // Easter eggs: Konami code → Matrix overlay; 7 logo clicks → toast.
  const { registerLogoClick } = useEasterEggs({
    onKonami: () => {
      setShowMatrix(true)
      toast.success('🟢 The Matrix has you')
    },
    onLogoClicks: (count) => {
      if (count === 1) toast.info('👋 Welcome back')
      if (count === 3) toast.info('💡 Did you know? Try ⌘K')
    },
  })

  React.useEffect(() => setMounted(true), [])
  const isDark = mounted && (resolvedTheme === 'dark' || (!resolvedTheme && theme === 'dark'))

  const handleLogoClick = () => {
    registerLogoClick()
    toast.info('Refreshing builder…')
    setTimeout(() => window.location.reload(), 400)
  }

  const applyAccent = (hex: string) => {
    set('accentColor', hex)
    document.documentElement.style.setProperty('--primary', hexToOklch(hex))
    document.documentElement.style.setProperty('--ring', hexToOklch(hex))
  }

  return (
    <TooltipProvider delayDuration={300}>
      <header className="sticky top-0 z-40 border-b border-border/60 glass-strong">
        <div className="flex h-16 items-center gap-2 px-3 sm:gap-3 sm:px-4 lg:px-6">
          {/* Brand — click triggers easter egg + reload */}
          <button
            type="button"
            onClick={handleLogoClick}
            className="group flex items-center gap-2.5 rounded-lg p-1 transition hover:bg-muted/40"
            aria-label="Eramosa — refresh"
          >
            <div
              className="grid h-9 w-9 place-items-center rounded-xl text-white shadow-lg transition-transform group-hover:scale-105"
              style={{
                background: `linear-gradient(135deg, ${accentColor}, ${shade(accentColor, -28)})`,
                boxShadow: `0 4px 14px ${accentColor}40`,
              }}
            >
              <EramosaLogo size={20} className="text-white" />
            </div>
            <div className="hidden leading-tight sm:block">
              <div className="text-[15px] font-semibold tracking-tight">
                <span className="brand-grad">Eramosa</span>
              </div>
              <div className="text-[11px] text-muted-foreground">
                GitHub README builder · live preview
              </div>
            </div>
          </button>

          {/* Right-side actions */}
          <div className="ml-auto flex items-center gap-1">
            {/* Creation tools */}
            <PresetPicker />
            <GitHubImporter />
            <AiBioGenerator />
            <BannerGeneratorDialog />
            <MoodPicker />

            <div className="mx-1 hidden h-6 w-px bg-border sm:block" />

            {/* Utilities */}
            <ShareDialog />
            <SocialPreviewDialog />
            <EmbedWidgetDialog />
            <DiffViewerDialog />
            <DeployBar variant="default" />

            {/* Health score badge */}
            <HealthScoreBadge />

            {/* Community */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => setCommunityOpen(true)}
                  aria-label="Community"
                >
                  <Users className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Community</TooltipContent>
            </Tooltip>

            {/* Auth — sign-in / account menu (hidden when API is not configured) */}
            <AuthButton />

            {/* Command palette trigger */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => {
                    window.dispatchEvent(
                      new KeyboardEvent('keydown', { key: 'k', metaKey: true }),
                    )
                  }}
                  aria-label="Command palette"
                >
                  <CommandIcon className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Command palette (⌘K)</TooltipContent>
            </Tooltip>

            <div className="mx-1 hidden h-6 w-px bg-border sm:block" />

            {/* Undo / Redo */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={undo}
                  disabled={!canUndo}
                  aria-label="Undo"
                >
                  <Undo2 className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Undo (⌘Z)</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={redo}
                  disabled={!canRedo}
                  aria-label="Redo"
                >
                  <Redo2 className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Redo (⇧⌘Z)</TooltipContent>
            </Tooltip>

            <div className="mx-1 hidden h-6 w-px bg-border sm:block" />

            {/* Accent picker — 15 presets + custom HexColorPicker */}
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  aria-label="Accent color"
                >
                  <span
                    className="h-4 w-4 rounded-full border border-border/60 shadow-sm"
                    style={{ background: accentColor }}
                  />
                </Button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-80 p-4 shadow-2xl">
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      UI Accent
                    </div>
                    <div className="text-[10px] text-muted-foreground/70">
                      Affects buttons, borders, highlights
                    </div>
                  </div>
                  <Droplet className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {ACCENT_PRESETS.map((p) => (
                    <button
                      key={p.hex}
                      type="button"
                      title={p.name}
                      onClick={() => applyAccent(p.hex)}
                      className="group relative aspect-square rounded-lg border border-border/50 transition-all hover:scale-110 hover:border-border"
                      style={{ background: p.hex }}
                    >
                      {accentColor.toLowerCase() === p.hex.toLowerCase() && (
                        <Check className="absolute inset-0 m-auto h-4 w-4 text-white drop-shadow-md" />
                      )}
                    </button>
                  ))}
                </div>
                <div className="mt-4 space-y-2">
                  <Label className="text-xs font-medium">Custom color</Label>
                  <div className="flex items-center gap-3 rounded-lg border border-border bg-muted/30 p-3">
                    <HexColorPicker
                      color={accentColor}
                      onChange={applyAccent}
                      style={{ width: 140, height: 140 }}
                    />
                    <div className="flex flex-1 flex-col gap-2">
                      <input
                        type="color"
                        value={accentColor}
                        onChange={(e) => applyAccent(e.target.value)}
                        className="h-10 w-full cursor-pointer rounded-md border border-border"
                      />
                      <input
                        type="text"
                        value={accentColor}
                        onChange={(e) => {
                          const v = e.target.value
                          if (/^#?[0-9a-fA-F]{0,6}$/.test(v)) {
                            const hex = v.startsWith('#') ? v : `#${v}`
                            set('accentColor', hex)
                            if (/^#[0-9a-fA-F]{6}$/.test(hex)) applyAccent(hex)
                          }
                        }}
                        className="h-9 w-full rounded-md border border-border bg-background px-2.5 font-mono text-xs uppercase"
                      />
                      <div className="text-[10px] text-muted-foreground">
                        {ACCENT_PRESETS.find(
                          (p) => p.hex.toLowerCase() === accentColor.toLowerCase(),
                        )?.name || 'Custom'}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between rounded-lg border border-border/60 bg-muted/30 px-3 py-2">
                  <div>
                    <div className="text-xs font-medium">Sync headline color</div>
                    <div className="text-[10px] text-muted-foreground">
                      Apply accent to README headlines too
                    </div>
                  </div>
                  <Switch
                    checked={accentColor.toLowerCase() === headlineColor.toLowerCase()}
                    onCheckedChange={(c) => c && set('headlineColor', accentColor)}
                  />
                </div>
              </PopoverContent>
            </Popover>

            {/* Headline color picker — 10 presets */}
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  aria-label="Headline color"
                >
                  <span
                    className="h-4 w-4 rounded-full border border-border/60"
                    style={{ background: headlineColor }}
                  />
                </Button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-64 p-4 shadow-2xl">
                <div className="mb-3 flex items-center gap-2">
                  <Palette className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Headline color
                    </div>
                    <div className="text-[10px] text-muted-foreground/70">
                      Used by the animated typing SVG
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {HEADLINE_PRESETS.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => set('headlineColor', hex)}
                      className="relative aspect-square rounded-lg border border-border/50 transition-all hover:scale-110"
                      style={{ background: hex }}
                    >
                      {headlineColor.toLowerCase() === hex.toLowerCase() && (
                        <Check className="absolute inset-0 m-auto h-3.5 w-3.5 text-white drop-shadow" />
                      )}
                    </button>
                  ))}
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <input
                    type="color"
                    value={headlineColor}
                    onChange={(e) => set('headlineColor', e.target.value)}
                    className="h-9 w-12 cursor-pointer rounded-md border border-border"
                  />
                  <input
                    type="text"
                    value={headlineColor}
                    onChange={(e) => {
                      const v = e.target.value
                      if (/^#?[0-9a-fA-F]{0,6}$/.test(v)) {
                        set('headlineColor', v.startsWith('#') ? v : `#${v}`)
                      }
                    }}
                    className="h-9 flex-1 rounded-md border border-border bg-background px-2.5 font-mono text-xs uppercase"
                  />
                </div>
              </PopoverContent>
            </Popover>

            {/* Theme toggle */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => setTheme(isDark ? 'light' : 'dark')}
                  aria-label="Toggle theme"
                >
                  {mounted ? (
                    isDark ? (
                      <Sun className="h-4 w-4" />
                    ) : (
                      <Moon className="h-4 w-4" />
                    )
                  ) : (
                    <Sun className="h-4 w-4 opacity-0" />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent>Toggle theme</TooltipContent>
            </Tooltip>

            {/* GitHub link (external — github.com/TheAmazingBuilder) */}
            <Tooltip>
              <TooltipTrigger asChild>
                <a
                  href="https://github.com/TheAmazingBuilder"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="grid h-8 w-8 place-items-center rounded-md text-muted-foreground transition hover:bg-muted hover:text-foreground"
                  aria-label="GitHub repository"
                >
                  <Github className="h-4 w-4" />
                </a>
              </TooltipTrigger>
              <TooltipContent>@TheAmazingBuilder on GitHub</TooltipContent>
            </Tooltip>
          </div>
        </div>

        {/* Command palette — mounts the global keydown listener */}
        <CommandPalette />

        {/* Community page overlay (open state controlled) */}
        <CommunityPage open={communityOpen} onClose={() => setCommunityOpen(false)} />

        {/* Matrix easter egg overlay */}
        {showMatrix && (
          <MatrixOverlayLazy onClose={() => setShowMatrix(false)} />
        )}
      </header>
    </TooltipProvider>
  )
}

/* ── Health Score Badge + Dialog ──────────────────────────────────── */

/**
 * HealthScoreBadge — a small circular disc showing the live README health
 * score (0–100). Subscribes to the entire builder store via `useBuilder()`
 * (no selector) so it updates on every keystroke. Clicking opens the
 * full breakdown dialog.
 *
 * Extracted into its own component so the parent header doesn't re-render
 * on every state change — only the badge does.
 */
function HealthScoreBadge() {
  const [open, setOpen] = React.useState(false)
  // Subscribe to the entire store — the score depends on ~15 fields, so a
  // granular selector would be unwieldy. The badge re-renders on every
  // change; the parent header does not.
  const state = useBuilder()
  const report = React.useMemo(() => calculateHealthScore(state), [state])
  const color = scoreHex(report.score)

  return (
    <>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="grid h-8 w-8 place-items-center rounded-full text-[10px] font-bold text-white shadow-md transition hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            style={{ background: color }}
            aria-label={`README health: ${report.score} out of 100, grade ${report.grade}`}
          >
            {report.score}
          </button>
        </TooltipTrigger>
        <TooltipContent className="flex items-center gap-1.5">
          <Activity className="h-3 w-3" />
          README Health: {report.score}/100 · Grade {report.grade}
        </TooltipContent>
      </Tooltip>

      <HealthScoreDialog open={open} onOpenChange={setOpen} report={report} />
    </>
  )
}

/**
 * HealthScoreDialog — full breakdown of the README health report.
 *
 *   • Large score disc (colored by score band)
 *   • Letter grade (A/B/C/D/F)
 *   • Per-category subtotals
 *   • Every check, grouped by category, with passed/failed icon and an
 *     optional hint when failed
 */
function HealthScoreDialog({
  open,
  onOpenChange,
  report,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  report: HealthReport
}) {
  const categories: HealthCategory[] = [
    'completeness',
    'visual',
    'accessibility',
    'best-practices',
  ]
  const categoryLabels: Record<HealthCategory, string> = {
    completeness: 'Completeness',
    visual: 'Visual',
    accessibility: 'Accessibility',
    'best-practices': 'Best Practices',
  }
  const grade = getGrade(report.score)
  const scoreColorText = getScoreColor(report.score)
  const scoreColorBg = scoreHex(report.score)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90vh] max-w-2xl flex-col overflow-hidden p-0 shadow-2xl">
        {/* Header */}
        <DialogHeader className="border-b border-border bg-gradient-to-br from-primary/5 to-transparent p-6 pb-4">
          <DialogTitle className="flex items-center gap-2 text-lg">
            <span
              className="grid h-8 w-8 place-items-center rounded-lg text-white"
              style={{ background: scoreColorBg }}
            >
              <Activity className="h-4 w-4" />
            </span>
            README Health
          </DialogTitle>
          <DialogDescription>
            How ready is your README? Fix the failed checks to raise your score.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-6">
          {/* Score summary */}
          <section className="flex items-center gap-6 rounded-2xl border border-border bg-muted/30 p-5">
            {/* Big score disc */}
            <div
              className="grid h-24 w-24 shrink-0 place-items-center rounded-full text-white shadow-lg"
              style={{ background: scoreColorBg }}
            >
              <div className="text-center">
                <div className="text-3xl font-bold leading-none">{report.score}</div>
                <div className="mt-0.5 text-[10px] opacity-80">/ 100</div>
              </div>
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-baseline gap-3">
                <span className={cn('text-5xl font-bold leading-none', scoreColorText)}>
                  {grade}
                </span>
                <span className="text-xs uppercase tracking-wider text-muted-foreground">
                  Grade
                </span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-[11px] sm:grid-cols-4">
                {categories.map((c) => {
                  const cat = report.categories[c]
                  const pct =
                    cat.subtotal === 0
                      ? 0
                      : Math.round((cat.passed / Math.max(1, cat.total)) * 100)
                  return (
                    <div key={c} className="flex flex-col">
                      <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                        {categoryLabels[c]}
                      </span>
                      <span className="font-mono text-xs font-semibold">
                        {cat.passed}/{cat.total}
                        <span className="ml-1 text-muted-foreground">·{pct}%</span>
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          </section>

          {/* Category breakdown */}
          <div className="mt-5 space-y-5">
            {categories.map((cat) => {
              const catChecks = report.checks.filter((c) => c.category === cat)
              const passedCount = catChecks.filter((c) => c.passed).length
              return (
                <section key={cat}>
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                      {categoryLabels[cat]}
                    </h3>
                    <span className="font-mono text-[10px] text-muted-foreground">
                      {passedCount}/{catChecks.length} passed
                    </span>
                  </div>
                  <ul className="space-y-1.5">
                    {catChecks.map((check) => (
                      <li
                        key={check.id}
                        className={cn(
                          'flex items-start gap-2.5 rounded-lg border px-3 py-2 text-sm transition-colors',
                          check.passed
                            ? 'border-transparent bg-muted/20'
                            : 'border-border bg-muted/30',
                        )}
                      >
                        {check.passed ? (
                          <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-emerald-500/15">
                            <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                          </span>
                        ) : (
                          <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-red-500/15">
                            <X className="h-3 w-3 text-red-600 dark:text-red-400" />
                          </span>
                        )}
                        <div className="min-w-0 flex-1">
                          <div
                            className={cn(
                              'text-[13px]',
                              check.passed
                                ? 'text-muted-foreground'
                                : 'font-medium text-foreground',
                            )}
                          >
                            {check.label}
                          </div>
                          {!check.passed && check.hint && (
                            <div className="mt-0.5 text-[11px] text-muted-foreground">
                              {check.hint}
                            </div>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              )
            })}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

/** Hex color for a given score band — used for the badge + dialog disc. */
function scoreHex(score: number): string {
  if (score >= 80) return '#10b981' // emerald-500
  if (score >= 65) return '#eab308' // yellow-500
  if (score >= 45) return '#f97316' // orange-500
  return '#ef4444' // red-500
}

/* ── Matrix overlay (lazy — only loaded when triggered) ─────────── */

function MatrixOverlayLazy({ onClose }: { onClose: () => void }) {
  return <MatrixOverlay onClose={onClose} />
}

/* ── Color helpers ──────────────────────────────────────────────── */

/** Lighten/darken a hex color by a percentage (-100..100). */
export function shade(hex: string, percent: number): string {
  const h = hex.replace('#', '')
  if (h.length !== 6) return hex
  const r = parseInt(h.slice(0, 2), 16)
  const g = parseInt(h.slice(2, 4), 16)
  const b = parseInt(h.slice(4, 6), 16)
  const t = percent < 0 ? 0 : 255
  const p = Math.abs(percent) / 100
  const nr = Math.round((t - r) * p) + r
  const ng = Math.round((t - g) * p) + g
  const nb = Math.round((t - b) * p) + b
  return `#${[nr, ng, nb]
    .map((x) => x.toString(16).padStart(2, '0'))
    .join('')}`
}

/**
 * Convert hex → oklch using the correct sRGB→OKLab matrix.
 * Falls back to the hex itself if parsing fails.
 */
export function hexToOklch(hex: string): string {
  const h = hex.replace('#', '')
  if (h.length !== 6) return hex
  const r = parseInt(h.slice(0, 2), 16) / 255
  const g = parseInt(h.slice(2, 4), 16) / 255
  const b = parseInt(h.slice(4, 6), 16) / 255
  const lin = (c: number) =>
    c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
  const R = lin(r),
    G = lin(g),
    B = lin(b)
  const l = 0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B
  const m = 0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B
  const s = 0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B
  const cbrt = (x: number) => Math.cbrt(Math.max(0, x))
  const l_ = cbrt(l),
    m_ = cbrt(m),
    s_ = cbrt(s)
  const L = 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_
  const A = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_
  const Bb = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_
  const C = Math.sqrt(A * A + Bb * Bb)
  let H = (Math.atan2(Bb, A) * 180) / Math.PI
  if (H < 0) H += 360
  return `oklch(${L.toFixed(3)} ${C.toFixed(3)} ${H.toFixed(1)})`
}

/** Hook: react to accent color changes by setting CSS vars. */
export function useAccentSync() {
  const accentColor = useBuilder((s) => s.accentColor)
  React.useEffect(() => {
    document.documentElement.style.setProperty('--primary', hexToOklch(accentColor))
    document.documentElement.style.setProperty('--ring', hexToOklch(accentColor))
  }, [accentColor])
}

export default BuilderHeader
