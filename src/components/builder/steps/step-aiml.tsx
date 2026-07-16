'use client'

/**
 * StepAiMl — AI/ML tools catalog with search, 3 layouts (badges / list / table)
 * and a master enable toggle.
 *
 * Features:
 *   • Search bar (filters tools by name)
 *   • Layout selector — badges / list / table
 *   • Master enable toggle (hides catalog when off)
 *   • Selected pills with "Clear all"
 *   • Catalog grouped by category with color dots and checkmarks
 */
import * as React from 'react'
import { motion } from 'framer-motion'
import {
  Search, Cpu, Grid3x3, List, Table as TableIcon, X, Check, Sparkles,
} from 'lucide-react'
import { AI_ML_CATALOG, type AiMlCategory } from '@/lib/builder/aiml-catalog'
import { useBuilder, type AiMlLayout } from '@/lib/builder/builder-store'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import { container, item } from './_subsection'
import { cn } from '@/lib/utils'

const LAYOUTS: {
  value: AiMlLayout
  label: string
  icon: React.ComponentType<{ className?: string }>
}[] = [
  { value: 'badges', label: 'Badges', icon: Grid3x3 },
  { value: 'list', label: 'List', icon: List },
  { value: 'compact', label: 'Table', icon: TableIcon },
]

export function StepAiMl() {
  const selectedAiMl = useBuilder((s) => s.selectedAiMl)
  const aiMlLayout = useBuilder((s) => s.aiMlLayout)
  const aiMlEnabled = useBuilder((s) => s.aiMlEnabled)
  const toggleAiMl = useBuilder((s) => s.toggleAiMl)
  const setAiMlLayout = useBuilder((s) => s.setAiMlLayout)
  const set = useBuilder((s) => s.set)
  const [query, setQuery] = React.useState('')

  const q = query.trim().toLowerCase()
  const categories = React.useMemo(() => {
    const map = new Map<AiMlCategory, typeof AI_ML_CATALOG>()
    for (const it of AI_ML_CATALOG) {
      if (q && !it.name.toLowerCase().includes(q)) continue
      const arr = map.get(it.category) ?? []
      arr.push(it)
      map.set(it.category, arr)
    }
    return Array.from(map.entries())
  }, [q])

  const toggleEnabled = () => set('aiMlEnabled', !aiMlEnabled)
  const clearAll = () => set('selectedAiMl', [])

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
            <Cpu className="h-3.5 w-3.5" />
          </div>
          <h2 className="text-xl font-semibold tracking-tight">AI/ML stack</h2>
          <span className="rounded-full bg-primary/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-primary">
            {selectedAiMl.length} selected
          </span>
        </div>
        <p className="text-sm text-muted-foreground">
          Showcase the AI/ML tools you work with — from deep learning frameworks
          to vector DBs and LLM tooling.
        </p>
      </motion.div>

      {/* Master toggle + layout switch */}
      <motion.div
        variants={item}
        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-3 shadow-sm"
      >
        <label className="flex items-center gap-2 text-sm font-medium">
          <Switch checked={aiMlEnabled} onCheckedChange={toggleEnabled} />
          Show AI/ML section in README
        </label>
        <div className="flex items-center gap-1 rounded-lg border border-border bg-muted/30 p-0.5">
          {LAYOUTS.map((l) => {
            const Icon = l.icon
            const active = aiMlLayout === l.value
            return (
              <button
                key={l.value}
                type="button"
                onClick={() => setAiMlLayout(l.value)}
                className={cn(
                  'flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium transition',
                  active
                    ? 'bg-background text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <Icon className="h-3 w-3" />
                {l.label}
              </button>
            )
          })}
        </div>
      </motion.div>

      {!aiMlEnabled ? (
        <motion.div
          variants={item}
          className="rounded-lg border border-dashed border-border p-6 text-center text-xs text-muted-foreground"
        >
          Enable the AI/ML section above to start selecting tools.
        </motion.div>
      ) : (
        <>
          {/* Search */}
          <motion.div variants={item} className="relative">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search AI/ML tools…"
              className="h-9 rounded-lg pl-9"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label="Clear"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </motion.div>

          {/* Selected pills */}
          {selectedAiMl.length > 0 && (
            <motion.div
              variants={item}
              className="space-y-2 rounded-xl border border-primary/30 bg-primary/5 p-3"
            >
              <div className="flex items-center justify-between">
                <Label className="flex items-center gap-1.5 text-xs font-medium">
                  <Sparkles className="h-3 w-3 text-primary" />
                  Selected ({selectedAiMl.length})
                </Label>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={clearAll}
                  className="h-7 gap-1.5 text-[11px] text-muted-foreground hover:text-destructive"
                >
                  <X className="h-3 w-3" />
                  Clear all
                </Button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {selectedAiMl.map((name) => {
                  const cat = AI_ML_CATALOG.find((c) => c.name === name)
                  return (
                    <span
                      key={name}
                      className="flex items-center gap-1.5 rounded-full border border-border bg-background px-2 py-0.5 text-[11px] font-medium"
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ background: cat ? `#${cat.color}` : '#888' }}
                      />
                      {name}
                      <button
                        type="button"
                        onClick={() => toggleAiMl(name)}
                        aria-label={`Remove ${name}`}
                        className="text-muted-foreground transition hover:text-destructive"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  )
                })}
              </div>
            </motion.div>
          )}

          {/* Catalog by category */}
          {categories.length === 0 ? (
            <motion.div
              variants={item}
              className="rounded-lg border border-dashed border-border p-6 text-center text-xs text-muted-foreground"
            >
              No tools match &ldquo;{query}&rdquo;.
            </motion.div>
          ) : aiMlLayout === 'badges' ? (
            <div className="space-y-5">
              {categories.map(([cat, items]) => (
                <motion.div key={cat} variants={item}>
                  <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    {cat}
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {items.map((it) => {
                      const on = selectedAiMl.includes(it.name)
                      return (
                        <button
                          key={it.name}
                          type="button"
                          onClick={() => toggleAiMl(it.name)}
                          className={cn(
                            'flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition',
                            on
                              ? 'border-transparent text-white shadow-sm'
                              : 'border-border bg-background hover:bg-muted/40',
                          )}
                          style={on ? { background: `#${it.color}` } : undefined}
                        >
                          {on && <Check className="h-3 w-3" />}
                          {it.name}
                        </button>
                      )
                    })}
                  </div>
                </motion.div>
              ))}
            </div>
          ) : aiMlLayout === 'list' ? (
            <div className="space-y-3">
              {categories.map(([cat, items]) => (
                <motion.div key={cat} variants={item}>
                  <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    {cat}
                  </h3>
                  <div className="space-y-1.5">
                    {items.map((it) => {
                      const on = selectedAiMl.includes(it.name)
                      return (
                        <button
                          key={it.name}
                          type="button"
                          onClick={() => toggleAiMl(it.name)}
                          className={cn(
                            'flex w-full items-center gap-3 rounded-lg border p-2.5 text-left transition',
                            on
                              ? 'border-primary/40 bg-primary/5'
                              : 'border-border hover:bg-muted/30',
                          )}
                        >
                          <span
                            className="grid h-7 w-7 place-items-center rounded-md text-[10px] font-bold text-white"
                            style={{ background: `#${it.color}` }}
                          >
                            {it.name.slice(0, 2)}
                          </span>
                          <div className="flex-1">
                            <div className="text-sm font-medium">{it.name}</div>
                            <div className="text-[10px] text-muted-foreground">
                              {it.category}
                            </div>
                          </div>
                          {on && (
                            <span className="grid h-5 w-5 place-items-center rounded-full bg-primary/15 text-primary">
                              <Check className="h-3 w-3" />
                            </span>
                          )}
                        </button>
                      )
                    })}
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            // compact / table layout
            <motion.div
              variants={item}
              className="overflow-hidden rounded-lg border border-border"
            >
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-10"></TableHead>
                    <TableHead>Tool</TableHead>
                    <TableHead className="hidden sm:table-cell">Category</TableHead>
                    <TableHead className="w-16 text-right">Color</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {categories.flatMap(([cat, items]) =>
                    items.map((it) => {
                      const on = selectedAiMl.includes(it.name)
                      return (
                        <TableRow
                          key={it.name}
                          onClick={() => toggleAiMl(it.name)}
                          className={cn('cursor-pointer', on && 'bg-primary/5')}
                        >
                          <TableCell>
                            <span
                              className={cn(
                                'grid h-5 w-5 place-items-center rounded border transition',
                                on
                                  ? 'border-primary bg-primary text-primary-foreground'
                                  : 'border-border',
                              )}
                            >
                              {on && <Check className="h-3 w-3" />}
                            </span>
                          </TableCell>
                          <TableCell className="font-medium">{it.name}</TableCell>
                          <TableCell className="hidden text-muted-foreground sm:table-cell">
                            {cat}
                          </TableCell>
                          <TableCell className="text-right">
                            <span
                              className="inline-block h-3 w-3 rounded-full"
                              style={{ background: `#${it.color}` }}
                            />
                          </TableCell>
                        </TableRow>
                      )
                    }),
                  )}
                </TableBody>
              </Table>
            </motion.div>
          )}
        </>
      )}
    </motion.div>
  )
}

export default StepAiMl
