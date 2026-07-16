'use client'

/**
 * DiffViewerDialog — compare two saved version snapshots side by side.
 *
 * Pulls `versionHistory` from the store and renders the generated README
 * markdown for the two selected versions in a GitHub-style side-by-side diff.
 * A simple LCS-based line comparison highlights added (green) and removed
 * (red) lines. The "Current (working)" pseudo-version lets you diff the live
 * state against any saved snapshot without saving first.
 */
import * as React from 'react'
import { GitCompare, ArrowLeftRight, Plus, Minus, Equal, FileText } from 'lucide-react'
import {
  Dialog, DialogContent, DialogDescription, DialogHeader,
  DialogTitle, DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import {
  useBuilder, type VersionSnapshot,
} from '@/lib/builder/builder-store'
import { generateReadme, generateReadmeFromState } from '@/lib/builder/markdown-generator'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import {
  Tooltip, TooltipTrigger, TooltipContent, TooltipProvider,
} from '@/components/ui/tooltip'

/* ── Diff model ──────────────────────────────────────────────────── */

type DiffOp =
  | { type: 'equal'; aLine: number; bLine: number; text: string }
  | { type: 'removed'; aLine: number; text: string }
  | { type: 'added'; bLine: number; text: string }

interface DiffRow {
  kind: 'equal' | 'added' | 'removed' | 'modified'
  aLine: number | null
  bLine: number | null
  aText: string | null
  bText: string | null
}

/**
 * Compute a line-level diff between two string arrays using the classic
 * longest-common-subsequence dynamic program. Returns a flat list of ops.
 *
 * O(n·m) time and space — fine for README-sized inputs (a few hundred lines).
 */
function computeLineDiff(a: string[], b: string[]): DiffOp[] {
  const n = a.length
  const m = b.length
  // dp[i][j] = length of LCS of a[i..] and b[j..]
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0))
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i][j] = a[i] === b[j]
        ? dp[i + 1][j + 1] + 1
        : Math.max(dp[i + 1][j], dp[i][j + 1])
    }
  }

  const ops: DiffOp[] = []
  let i = 0
  let j = 0
  let aLine = 1
  let bLine = 1
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      ops.push({ type: 'equal', aLine: aLine++, bLine: bLine++, text: a[i] })
      i++
      j++
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      ops.push({ type: 'removed', aLine: aLine++, text: a[i] })
      i++
    } else {
      ops.push({ type: 'added', bLine: bLine++, text: b[j] })
      j++
    }
  }
  while (i < n) ops.push({ type: 'removed', aLine: aLine++, text: a[i++] })
  while (j < m) ops.push({ type: 'added', bLine: bLine++, text: b[j++] })
  return ops
}

/**
 * Collapse the flat op list into aligned rows for side-by-side display.
 *
 * Adjacent `removed` + `added` runs are paired into `modified` rows so a
 * changed line appears on a single row with the old text on the left and the
 * new text on the right (GitHub-style alignment).
 */
function toRows(ops: DiffOp[]): DiffRow[] {
  const rows: DiffRow[] = []
  let k = 0
  while (k < ops.length) {
    const op = ops[k]
    if (op.type === 'equal') {
      rows.push({
        kind: 'equal',
        aLine: op.aLine,
        bLine: op.bLine,
        aText: op.text,
        bText: op.text,
      })
      k++
      continue
    }
    // Gather a contiguous run of removed + added ops.
    const removed: DiffOp[] = []
    const added: DiffOp[] = []
    while (k < ops.length && (ops[k].type === 'removed' || ops[k].type === 'added')) {
      if (ops[k].type === 'removed') removed.push(ops[k])
      else added.push(ops[k])
      k++
    }
    // Pair them up into modified rows.
    const pairs = Math.min(removed.length, added.length)
    for (let p = 0; p < pairs; p++) {
      const r = removed[p] as Extract<DiffOp, { type: 'removed' }>
      const a = added[p] as Extract<DiffOp, { type: 'added' }>
      rows.push({
        kind: 'modified',
        aLine: r.aLine,
        bLine: a.bLine,
        aText: r.text,
        bText: a.text,
      })
    }
    // Leftover removed rows (deletions).
    for (let p = pairs; p < removed.length; p++) {
      const r = removed[p] as Extract<DiffOp, { type: 'removed' }>
      rows.push({ kind: 'removed', aLine: r.aLine, bLine: null, aText: r.text, bText: null })
    }
    // Leftover added rows (insertions).
    for (let p = pairs; p < added.length; p++) {
      const a = added[p] as Extract<DiffOp, { type: 'added' }>
      rows.push({ kind: 'added', aLine: null, bLine: a.bLine, aText: null, bText: a.text })
    }
  }
  return rows
}

interface DiffStats {
  added: number
  removed: number
  equal: number
}

function countStats(rows: DiffRow[]): DiffStats {
  let added = 0
  let removed = 0
  let equal = 0
  for (const r of rows) {
    if (r.kind === 'equal') equal++
    else if (r.kind === 'added') added++
    else if (r.kind === 'removed') removed++
    else if (r.kind === 'modified') {
      added++
      removed++
    }
  }
  return { added, removed, equal }
}

/* ── Version option model ────────────────────────────────────────── */

interface VersionOption {
  id: string
  label: string
  sublabel: string
  markdown: string
}

const CURRENT_ID = '__current__'

function buildOptions(history: VersionSnapshot[]): VersionOption[] {
  const current: VersionOption = {
    id: CURRENT_ID,
    label: 'Current (working)',
    sublabel: 'live state — not yet saved',
    markdown: generateReadme(),
  }
  const saved: VersionOption[] = history.map((v) => ({
    id: v.id,
    label: v.label,
    sublabel: new Date(v.timestamp).toLocaleString(),
    markdown: generateReadmeFromState(v.state),
  }))
  // Newest first — matches the version history dialog ordering.
  return [current, ...saved.reverse()]
}

/* ── Component ───────────────────────────────────────────────────── */

export function DiffViewerDialog() {
  const [open, setOpen] = React.useState(false)
  const versionHistory = useBuilder((s) => s.versionHistory)

  const options = React.useMemo(() => (open ? buildOptions(versionHistory) : []), [open, versionHistory])

  // Default: A = oldest, B = newest (or current). Falls back gracefully when
  // there are fewer than two saved versions.
  const [aId, setAId] = React.useState<string>('')
  const [bId, setBId] = React.useState<string>('')

  // Initialise / fix up selections whenever the option list changes.
  React.useEffect(() => {
    if (options.length === 0) return
    setAId((prev) => (options.some((o) => o.id === prev) ? prev : options[options.length - 1].id))
    setBId((prev) => (options.some((o) => o.id === prev) ? prev : options[0].id))
  }, [options])

  const optionA = options.find((o) => o.id === aId) ?? null
  const optionB = options.find((o) => o.id === bId) ?? null

  const { rows, stats } = React.useMemo(() => {
    if (!optionA || !optionB) return { rows: [] as DiffRow[], stats: { added: 0, removed: 0, equal: 0 } }
    const aLines = optionA.markdown.split('\n')
    const bLines = optionB.markdown.split('\n')
    const ops = computeLineDiff(aLines, bLines)
    const r = toRows(ops)
    return { rows: r, stats: countStats(r) }
  }, [optionA, optionB])

  const handleSwap = () => {
    setAId(bId)
    setBId(aId)
  }

  const hasEnough = options.length >= 2

  return (
    <TooltipProvider>
      <Dialog open={open} onOpenChange={setOpen}>
        <Tooltip>
          <DialogTrigger asChild>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Diff viewer">
                <GitCompare className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
          </DialogTrigger>
          <TooltipContent>Diff viewer</TooltipContent>
        </Tooltip>

        <DialogContent className="flex max-h-[92vh] max-w-5xl flex-col overflow-hidden p-0 shadow-2xl">
          {/* Header */}
          <DialogHeader className="border-b border-border bg-gradient-to-br from-primary/5 to-transparent p-5 pb-4">
            <DialogTitle className="flex items-center gap-2 text-lg">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary">
                <GitCompare className="h-4 w-4" />
              </span>
              Diff viewer
              {hasEnough && (
                <span className="ml-1 rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                  {options.length} versions
                </span>
              )}
            </DialogTitle>
            <DialogDescription>
              Compare two saved snapshots side by side. Added lines are green, removed lines are red.
            </DialogDescription>
          </DialogHeader>

          {/* Version selectors */}
          <div className="grid grid-cols-1 gap-3 border-b border-border bg-card/40 p-4 sm:grid-cols-[1fr_auto_1fr] sm:items-end">
            <div className="space-y-1.5">
              <label className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Version A
              </label>
              <Select value={aId} onValueChange={setAId} disabled={!hasEnough}>
                <SelectTrigger className="h-9 w-full"><SelectValue placeholder="Select version" /></SelectTrigger>
                <SelectContent>
                  {options.map((o) => (
                    <SelectItem key={o.id} value={o.id} disabled={o.id === bId}>
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-center pb-1">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="h-9 w-9"
                    onClick={handleSwap}
                    disabled={!hasEnough}
                    aria-label="Swap versions"
                  >
                    <ArrowLeftRight className="h-3.5 w-3.5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Swap A ↔ B</TooltipContent>
              </Tooltip>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Version B
              </label>
              <Select value={bId} onValueChange={setBId} disabled={!hasEnough}>
                <SelectTrigger className="h-9 w-full"><SelectValue placeholder="Select version" /></SelectTrigger>
                <SelectContent>
                  {options.map((o) => (
                    <SelectItem key={o.id} value={o.id} disabled={o.id === aId}>
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Stats bar */}
          {hasEnough && (
            <div className="flex items-center gap-4 border-b border-border bg-muted/20 px-4 py-2 text-[11px]">
              <span className="flex items-center gap-1.5 font-medium text-emerald-600 dark:text-emerald-400">
                <Plus className="h-3 w-3" />
                {stats.added} added
              </span>
              <span className="flex items-center gap-1.5 font-medium text-rose-600 dark:text-rose-400">
                <Minus className="h-3 w-3" />
                {stats.removed} removed
              </span>
              <span className="flex items-center gap-1.5 font-medium text-muted-foreground">
                <Equal className="h-3 w-3" />
                {stats.equal} unchanged
              </span>
              <span className="ml-auto font-mono text-[10px] text-muted-foreground">
                {optionA?.markdown.length.toLocaleString() ?? 0} → {optionB?.markdown.length.toLocaleString() ?? 0} chars
              </span>
            </div>
          )}

          {/* Diff body */}
          <div className="flex-1 overflow-hidden">
            {!hasEnough ? (
              <div className="flex h-full flex-col items-center justify-center gap-3 p-12 text-center">
                <div className="grid h-12 w-12 place-items-center rounded-full bg-muted text-muted-foreground">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-medium">Not enough versions to compare</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Save at least one snapshot from the version history dialog, then come back here
                    to diff it against your current working state.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-1"
                  onClick={() => {
                    setOpen(false)
                    toast.info('Open the version history panel to save a snapshot')
                  }}
                >
                  Got it
                </Button>
              </div>
            ) : (
              <div className="scroll-studio h-full overflow-auto">
                {/* Column headers */}
                <div className="sticky top-0 z-10 grid grid-cols-2 border-b border-border bg-card/80 backdrop-blur-sm">
                  <div
                    className="border-r border-border px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground"
                    title={optionA?.sublabel}
                  >
                    {optionA?.label}
                  </div>
                  <div
                    className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground"
                    title={optionB?.sublabel}
                  >
                    {optionB?.label}
                  </div>
                </div>

                {/* Diff rows */}
                <div className="font-mono text-[12px] leading-relaxed">
                  {rows.length === 0 ? (
                    <div className="px-3 py-8 text-center text-xs text-muted-foreground">
                      Nothing to compare.
                    </div>
                  ) : (
                    rows.map((row, idx) => (
                      <DiffRowView key={idx} row={row} />
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between border-t border-border bg-muted/30 px-4 py-2">
            <span className="text-[10px] text-muted-foreground">
              Line-by-line LCS diff · side-by-side view
            </span>
            <span className="font-mono text-[10px] text-muted-foreground">README.md</span>
          </div>
        </DialogContent>
      </Dialog>
    </TooltipProvider>
  )
}

/* ── Row renderer ────────────────────────────────────────────────── */

function DiffRowView({ row }: { row: DiffRow }) {
  // Equal rows are neutral on both sides.
  // Modified rows: left is "removed" tint, right is "added" tint.
  // Removed rows: left is removed tint, right is empty gutter.
  // Added rows: left is empty gutter, right is added tint.
  const leftTint =
    row.kind === 'removed' || row.kind === 'modified'
      ? 'bg-rose-500/10'
      : ''
  const rightTint =
    row.kind === 'added' || row.kind === 'modified'
      ? 'bg-emerald-500/10'
      : ''
  const leftSign = row.kind === 'removed' ? '-' : row.kind === 'modified' ? '~' : ' '
  const rightSign = row.kind === 'added' ? '+' : row.kind === 'modified' ? '~' : ' '

  return (
    <div className="grid grid-cols-2 border-b border-border/40 last:border-b-0">
      {/* Left (version A) */}
      <div className={cn('flex min-w-0 items-start border-r border-border/60', leftTint)}>
        <span className="w-10 shrink-0 select-none px-1.5 py-0.5 text-right text-[10px] text-muted-foreground/70">
          {row.aLine ?? ''}
        </span>
        <span className="w-4 shrink-0 select-none py-0.5 text-center text-[10px] text-muted-foreground/70">
          {leftSign}
        </span>
        <code
          className={cn(
            'min-w-0 flex-1 whitespace-pre-wrap break-words px-2 py-0.5',
            row.kind === 'removed' && 'text-rose-700 dark:text-rose-300',
            row.kind === 'modified' && 'text-rose-700 dark:text-rose-300',
          )}
        >
          {row.aText ?? ''}
        </code>
      </div>
      {/* Right (version B) */}
      <div className={cn('flex min-w-0 items-start', rightTint)}>
        <span className="w-10 shrink-0 select-none px-1.5 py-0.5 text-right text-[10px] text-muted-foreground/70">
          {row.bLine ?? ''}
        </span>
        <span className="w-4 shrink-0 select-none py-0.5 text-center text-[10px] text-muted-foreground/70">
          {rightSign}
        </span>
        <code
          className={cn(
            'min-w-0 flex-1 whitespace-pre-wrap break-words px-2 py-0.5',
            row.kind === 'added' && 'text-emerald-700 dark:text-emerald-300',
            row.kind === 'modified' && 'text-emerald-700 dark:text-emerald-300',
          )}
        >
          {row.bText ?? ''}
        </code>
      </div>
    </div>
  )
}

export default DiffViewerDialog
