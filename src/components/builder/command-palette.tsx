'use client'

/**
 * CommandPalette — ⌘K command palette built on the shadcn Command component.
 *
 * Reads STEPS from wizard-stepper and exposes:
 *   • Navigation actions for each wizard step
 *   • Undo (⌘Z) / Redo (⇧⌘Z) / Save version / Reset
 *   • Quick-open dialogs: Templates, Import, AI Bio, Banner, Mood, Languages,
 *     Share, JSON, Achievements
 *   • Exports: Download MD, Download HTML
 *   • Theme toggle
 *
 * A global keydown listener opens the palette on ⌘K and runs undo/redo on
 * ⌘Z / ⇧⌘Z so the shortcuts work app-wide even when the palette is closed.
 */
import * as React from 'react'
import {
  CornerDownLeft, ArrowUp, ArrowLeft,
  Undo2, Redo2, Save, RotateCcw, LayoutTemplate, Upload, Sparkles,
  Image as ImageIcon, Palette, Languages, Share2, Braces, Trophy,
  FileDown, FileCode, Sun, Moon, Command as CommandIcon,
} from 'lucide-react'
import {
  Command, CommandDialog, CommandEmpty, CommandGroup,
  CommandInput, CommandItem, CommandList, CommandSeparator, CommandShortcut,
} from '@/components/ui/command'
import {
  useBuilder, useHistoryFlags,
} from '@/lib/builder/builder-store'
import { generateReadme } from '@/lib/builder/markdown-generator'
import { generateStandaloneHtml } from '@/lib/builder/html-exporter'
import { STEPS } from './wizard-stepper'
import { useTheme } from 'next-themes'
import { toast } from 'sonner'

export interface CommandPaletteProps {
  openTemplates?: () => void
  openImport?: () => void
  openAiBio?: () => void
  openBanner?: () => void
  openMood?: () => void
  openLanguages?: () => void
  openShare?: () => void
  openJson?: () => void
  openAchievements?: () => void
}

export function CommandPalette(props: CommandPaletteProps) {
  const [open, setOpen] = React.useState(false)
  const { theme, setTheme, resolvedTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)

  const setStep = useBuilder((s) => s.setStep)
  const undo = useBuilder((s) => s.undo)
  const redo = useBuilder((s) => s.redo)
  const reset = useBuilder((s) => s.reset)
  const saveVersion = useBuilder((s) => s.saveVersion)
  const username = useBuilder((s) => s.username)
  const { canUndo, canRedo } = useHistoryFlags()

  React.useEffect(() => setMounted(true), [])

  // Global shortcuts: ⌘K opens palette, ⌘Z / ⇧⌘Z undo / redo.
  React.useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey
      if (!mod) return
      const key = e.key.toLowerCase()
      if (key === 'k') {
        e.preventDefault()
        setOpen((v) => !v)
      } else if (key === 'z' && !e.shiftKey) {
        e.preventDefault()
        if (canUndo) {
          undo()
          toast.info('Undid last change')
        }
      } else if ((key === 'z' && e.shiftKey) || key === 'y') {
        e.preventDefault()
        if (canRedo) {
          redo()
          toast.info('Redid change')
        }
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [undo, redo, canUndo, canRedo])

  const run = (fn: () => void) => () => {
    fn()
    setOpen(false)
  }

  const handleDownloadMd = () => {
    const md = generateReadme()
    downloadBlob(md, `README-${username || 'profile'}.md`, 'text/markdown')
    toast.success('README.md downloaded')
  }

  const handleDownloadHtml = () => {
    const html = generateStandaloneHtml()
    downloadBlob(html, `index-${username || 'profile'}.html`, 'text/html')
    toast.success('index.html downloaded')
  }

  const handleSaveVersion = () => {
    saveVersion(`Snapshot ${new Date().toLocaleTimeString()}`)
    toast.success('Version saved')
  }

  const handleReset = () => {
    if (confirm('Reset all fields to defaults? This cannot be undone.')) {
      reset()
      toast.success('Builder reset')
    }
  }

  const handleThemeToggle = () => {
    const next = (mounted ? resolvedTheme : theme) === 'dark' ? 'light' : 'dark'
    setTheme(next)
    toast.info(`Switched to ${next} mode`)
  }

  const isDark = mounted && (resolvedTheme === 'dark' || (!resolvedTheme && theme === 'dark'))

  return (
    <CommandDialog
      open={open}
      onOpenChange={setOpen}
      className="max-w-xl"
    >
      <CommandInput placeholder="Type a command or search…" />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>

        {/* Navigation */}
        <CommandGroup heading="Navigate">
          {STEPS.map((s) => {
            const Icon = s.icon
            return (
              <CommandItem
                key={s.id}
                value={`go to ${s.name} step ${s.id}`}
                onSelect={run(() => {
                  setStep(s.id)
                  toast.info(`Jumped to ${s.name}`)
                })}
              >
                <Icon className="h-4 w-4" />
                <span>Go to {s.name}</span>
                <CommandShortcut>{s.desc}</CommandShortcut>
              </CommandItem>
            )
          })}
        </CommandGroup>

        <CommandSeparator />

        {/* History */}
        <CommandGroup heading="History">
          <CommandItem
            value="undo"
            onSelect={run(() => {
              if (!canUndo) return toast.info('Nothing to undo')
              undo()
              toast.info('Undid last change')
            })}
            disabled={!canUndo}
          >
            <Undo2 className="h-4 w-4" />
            <span>Undo</span>
            <CommandShortcut>⌘Z</CommandShortcut>
          </CommandItem>
          <CommandItem
            value="redo"
            onSelect={run(() => {
              if (!canRedo) return toast.info('Nothing to redo')
              redo()
              toast.info('Redid change')
            })}
            disabled={!canRedo}
          >
            <Redo2 className="h-4 w-4" />
            <span>Redo</span>
            <CommandShortcut>⇧⌘Z</CommandShortcut>
          </CommandItem>
          <CommandItem value="save version snapshot" onSelect={run(handleSaveVersion)}>
            <Save className="h-4 w-4" />
            <span>Save version</span>
          </CommandItem>
          <CommandItem value="reset builder" onSelect={run(handleReset)}>
            <RotateCcw className="h-4 w-4" />
            <span>Reset builder</span>
          </CommandItem>
        </CommandGroup>

        <CommandSeparator />

        {/* Create / edit */}
        <CommandGroup heading="Create & edit">
          <CommandItem value="templates presets" onSelect={run(() => props.openTemplates?.())}>
            <LayoutTemplate className="h-4 w-4" />
            <span>Templates</span>
          </CommandItem>
          <CommandItem value="import json config" onSelect={run(() => props.openImport?.())}>
            <Upload className="h-4 w-4" />
            <span>Import config</span>
          </CommandItem>
          <CommandItem value="ai bio generator" onSelect={run(() => props.openAiBio?.())}>
            <Sparkles className="h-4 w-4" />
            <span>AI Bio</span>
          </CommandItem>
          <CommandItem value="banner generator" onSelect={run(() => props.openBanner?.())}>
            <ImageIcon className="h-4 w-4" />
            <span>Banner</span>
          </CommandItem>
          <CommandItem value="mood picker theme" onSelect={run(() => props.openMood?.())}>
            <Palette className="h-4 w-4" />
            <span>Mood</span>
          </CommandItem>
          <CommandItem value="languages translations" onSelect={run(() => props.openLanguages?.())}>
            <Languages className="h-4 w-4" />
            <span>Languages</span>
          </CommandItem>
        </CommandGroup>

        <CommandSeparator />

        {/* Share / export */}
        <CommandGroup heading="Share & export">
          <CommandItem value="share link" onSelect={run(() => props.openShare?.())}>
            <Share2 className="h-4 w-4" />
            <span>Share</span>
          </CommandItem>
          <CommandItem value="json export import" onSelect={run(() => props.openJson?.())}>
            <Braces className="h-4 w-4" />
            <span>JSON</span>
          </CommandItem>
          <CommandItem value="download markdown readme" onSelect={run(handleDownloadMd)}>
            <FileDown className="h-4 w-4" />
            <span>Download MD</span>
          </CommandItem>
          <CommandItem value="download html standalone" onSelect={run(handleDownloadHtml)}>
            <FileCode className="h-4 w-4" />
            <span>Download HTML</span>
          </CommandItem>
        </CommandGroup>

        <CommandSeparator />

        {/* Misc */}
        <CommandGroup heading="More">
          <CommandItem value="achievements trophies" onSelect={run(() => props.openAchievements?.())}>
            <Trophy className="h-4 w-4" />
            <span>Achievements</span>
          </CommandItem>
          <CommandItem value="toggle theme dark light" onSelect={run(handleThemeToggle)}>
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            <span>Toggle theme</span>
            <CommandShortcut>{isDark ? '→ Light' : '→ Dark'}</CommandShortcut>
          </CommandItem>
        </CommandGroup>

        <CommandSeparator />

        {/* Shortcut hints */}
        <CommandGroup heading="Shortcuts">
          <HintItem keys="⌘ K" label="Open this palette" icon={CommandIcon} />
          <HintItem keys="⌘ Z" label="Undo" icon={Undo2} />
          <HintItem keys="⇧ ⌘ Z" label="Redo" icon={Redo2} />
          <HintItem keys="← →" label="Navigate steps" icon={ArrowLeft} />
          <HintItem keys="↑ ↓" label="Move selection" icon={ArrowUp} />
          <HintItem keys="↵" label="Run selected" icon={CornerDownLeft} />
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  )
}

function HintItem({
  keys, label, icon: Icon,
}: {
  keys: string
  label: string
  icon: React.ComponentType<{ className?: string }>
}) {
  return (
    <CommandItem value={`hint ${label}`} disabled>
      <Icon className="h-4 w-4 text-muted-foreground" />
      <span className="text-muted-foreground">{label}</span>
      <CommandShortcut>{keys}</CommandShortcut>
    </CommandItem>
  )
}

/** Trigger a browser download for a string blob. */
function downloadBlob(content: string, filename: string, type: string) {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export default CommandPalette
