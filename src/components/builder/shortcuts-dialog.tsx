'use client'

/**
 * ShortcutsDialog — a tidy table of every keyboard shortcut in Eramosa.
 *
 * Grouped into: Global, Navigation, History, Dialogs, Editor.
 */
import * as React from 'react'
import { Keyboard, Command as CommandIcon } from 'lucide-react'
import {
  Dialog, DialogContent, DialogDescription, DialogHeader,
  DialogTitle, DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import {
  Tooltip, TooltipTrigger, TooltipContent, TooltipProvider,
} from '@/components/ui/tooltip'

interface Shortcut {
  keys: string[]
  description: string
}

interface ShortcutGroup {
  title: string
  shortcuts: Shortcut[]
}

const GROUPS: ShortcutGroup[] = [
  {
    title: 'Global',
    shortcuts: [
      { keys: ['⌘', 'K'], description: 'Open command palette' },
      { keys: ['⌘', 'Z'], description: 'Undo last change' },
      { keys: ['⇧', '⌘', 'Z'], description: 'Redo (or ⌘Y)' },
      { keys: ['Esc'], description: 'Close dialog / overlay' },
      { keys: ['?'], description: 'Open this shortcuts dialog' },
    ],
  },
  {
    title: 'Navigation',
    shortcuts: [
      { keys: ['→'], description: 'Next wizard step' },
      { keys: ['←'], description: 'Previous wizard step' },
      { keys: ['↑', '↓'], description: 'Move selection in lists / palette' },
      { keys: ['↵'], description: 'Run selected command' },
    ],
  },
  {
    title: 'Dialogs & tools',
    shortcuts: [
      { keys: ['⌘', 'B'], description: 'Toggle banner generator' },
      { keys: ['⌘', 'M'], description: 'Open mood picker' },
      { keys: ['⌘', 'L'], description: 'Open languages' },
      { keys: ['⌘', 'S'], description: 'Save version snapshot' },
      { keys: ['⌘', 'E'], description: 'Export / JSON dialog' },
    ],
  },
  {
    title: 'Editor',
    shortcuts: [
      { keys: ['⌘', 'A'], description: 'Select all in current input' },
      { keys: ['Tab'], description: 'Move between fields' },
      { keys: ['⇧', '↵'], description: 'New line in single-line inputs' },
      { keys: ['⌘', '/'], description: 'Toggle preview-only mode' },
    ],
  },
  {
    title: 'Easter eggs',
    shortcuts: [
      { keys: ['↑', '↑', '↓', '↓', '←', '→', '←', '→', 'B', 'A'], description: 'Konami code → The Matrix' },
      { keys: ['Click logo ×7'], description: 'Hidden achievement' },
    ],
  },
]

export function ShortcutsDialog() {
  const [open, setOpen] = React.useState(false)

  return (
    <TooltipProvider>
      <Dialog open={open} onOpenChange={setOpen}>
        <Tooltip>
          <DialogTrigger asChild>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Keyboard shortcuts">
                <Keyboard className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
          </DialogTrigger>
          <TooltipContent>Keyboard shortcuts</TooltipContent>
        </Tooltip>

        <DialogContent className="max-w-2xl overflow-hidden p-0 shadow-2xl">
          <DialogHeader className="border-b border-border bg-gradient-to-br from-primary/5 to-transparent p-6 pb-4">
            <DialogTitle className="flex items-center gap-2 text-lg">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary">
                <Keyboard className="h-4 w-4" />
              </span>
              Keyboard shortcuts
            </DialogTitle>
            <DialogDescription>
              Fly through the builder without leaving your keyboard.
            </DialogDescription>
          </DialogHeader>

          <div className="max-h-[60vh] overflow-y-auto p-6">
            <div className="space-y-6">
              {GROUPS.map((group) => (
                <section key={group.title}>
                  <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    <CommandIcon className="h-3 w-3" />
                    {group.title}
                  </h3>
                  <div className="overflow-hidden rounded-lg border border-border">
                    <table className="w-full text-sm">
                      <tbody className="divide-y divide-border">
                        {group.shortcuts.map((s) => (
                          <tr key={s.description} className="transition-colors hover:bg-muted/40">
                            <td className="px-3 py-2">
                              <div className="flex flex-wrap items-center gap-1">
                                {s.keys.map((k, i) => (
                                  <React.Fragment key={i}>
                                    {i > 0 && <span className="text-[10px] text-muted-foreground">+</span>}
                                    <kbd
                                      className="inline-flex h-6 min-w-[24px] items-center justify-center rounded border border-border bg-muted px-1.5 font-mono text-[11px] font-medium shadow-sm"
                                    >
                                      {k}
                                    </kbd>
                                  </React.Fragment>
                                ))}
                              </div>
                            </td>
                            <td className="px-3 py-2 text-xs text-muted-foreground">
                              {s.description}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              ))}
            </div>

            <div className="mt-6 rounded-lg border border-border/60 bg-muted/30 px-3 py-2 text-[11px] text-muted-foreground">
              On Windows / Linux, replace <kbd className="rounded border border-border bg-background px-1 font-mono">⌘</kbd> with{' '}
              <kbd className="rounded border border-border bg-background px-1 font-mono">Ctrl</kbd> and{' '}
              <kbd className="rounded border border-border bg-background px-1 font-mono">↵</kbd> with{' '}
              <kbd className="rounded border border-border bg-background px-1 font-mono">Enter</kbd>.
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </TooltipProvider>
  )
}

export default ShortcutsDialog
