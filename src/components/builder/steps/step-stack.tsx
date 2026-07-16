'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { Check, Search, X, Layers } from 'lucide-react'
import { TECH_CATALOG, getTech } from '@/lib/builder/tech-catalog'
import { useBuilder } from '@/lib/builder/builder-store'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

type LayoutKey = 'row' | 'column' | 'centered'

const LAYOUT_OPTIONS: { value: LayoutKey; label: string; desc: string }[] = [
  { value: 'centered', label: 'Stacked', desc: 'Centered, wrapped' },
  { value: 'row', label: 'Inline', desc: 'Side by side' },
  { value: 'column', label: 'List', desc: 'One per line' },
]

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.03 } },
}
const item = {
  hidden: { opacity: 0, y: 6 },
  show: { opacity: 1, y: 0, transition: { duration: 0.25 } },
}

export function StepStack() {
  const selectedTech = useBuilder((s) => s.selectedTech)
  const toggleTech = useBuilder((s) => s.toggleTech)
  const setSelectedTech = useBuilder((s) => s.setSelectedTech)
  const stackLayout = useBuilder((s) => s.stackLayout)
  const set = useBuilder((s) => s.set)
  const [query, setQuery] = React.useState('')

  const q = query.trim().toLowerCase()

  const filtered = React.useMemo(() => {
    if (!q) return TECH_CATALOG
    return TECH_CATALOG.map((cat) => ({
      ...cat,
      items: cat.items.filter((it) => it.name.toLowerCase().includes(q)),
    })).filter((cat) => cat.items.length > 0)
  }, [q])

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
            <Layers className="h-3.5 w-3.5" />
          </div>
          <h2 className="text-xl font-semibold tracking-tight">Tech stack</h2>
        </div>
        <p className="text-sm text-muted-foreground">
          Pick what you work with. Each selection becomes a colored badge in your README.
        </p>
      </motion.div>

      {/* Selected pills */}
      <motion.div variants={item}>
        {selectedTech.length > 0 ? (
          <div className="space-y-3 rounded-xl border border-border bg-card p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="grid h-6 w-6 place-items-center rounded-md bg-primary/10 font-mono text-[10px] font-bold text-primary">
                  {selectedTech.length}
                </span>
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Selected
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTech([])}
                className="text-xs text-muted-foreground transition hover:text-destructive"
              >
                Clear all
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {selectedTech.map((name) => {
                const t = getTech(name)
                return (
                  <button
                    key={name}
                    type="button"
                    onClick={() => toggleTech(name)}
                    className="group inline-flex items-center gap-1.5 rounded-full border border-border bg-background py-1 pl-2.5 pr-1.5 text-xs font-medium shadow-sm transition hover:border-destructive/50 hover:shadow"
                  >
                    {t && (
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ background: `#${t.color}` }}
                      />
                    )}
                    {name}
                    <span className="grid h-4 w-4 place-items-center rounded-full bg-muted text-muted-foreground transition group-hover:bg-destructive group-hover:text-white">
                      <X className="h-2.5 w-2.5" />
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-border py-8 text-center">
            <p className="text-sm text-muted-foreground">
              No technologies selected yet — pick from the catalog below.
            </p>
          </div>
        )}
      </motion.div>

      {/* Search */}
      <motion.div variants={item} className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search 100+ technologies…"
          className="rounded-xl bg-card pl-10 shadow-sm"
        />
      </motion.div>

      {/* Layout selector */}
      <motion.div variants={item} className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Layout
        </span>
        <div className="flex overflow-hidden rounded-lg border border-border bg-card shadow-sm">
          {LAYOUT_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => set('stackLayout', opt.value)}
              title={opt.desc}
              className={cn(
                'px-3 py-1.5 text-xs font-medium transition',
                stackLayout === opt.value
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'bg-background hover:bg-muted/60',
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Catalog */}
      <div className="space-y-6">
        {filtered.map((cat) => {
          const selectedCount = cat.items.filter((it) =>
            selectedTech.includes(it.name),
          ).length
          return (
            <motion.section key={cat.name} variants={item} className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  <span className="h-1 w-1 rounded-full bg-primary" />
                  {cat.name}
                </h3>
                <span className={cn(
                  'rounded-full px-2 py-0.5 font-mono text-[9px] font-semibold',
                  selectedCount > 0
                    ? 'bg-primary/10 text-primary'
                    : 'bg-muted text-muted-foreground',
                )}>
                  {selectedCount}/{cat.items.length}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                {cat.items.map((it) => {
                  const on = selectedTech.includes(it.name)
                  return (
                    <button
                      key={it.name}
                      type="button"
                      onClick={() => toggleTech(it.name)}
                      className={cn(
                        'group relative flex items-center gap-2 overflow-hidden rounded-lg border px-3 py-2.5 text-left text-xs font-medium shadow-sm transition-all',
                        on
                          ? 'border-primary/40 bg-primary/5 shadow'
                          : 'border-border bg-card hover:border-primary/30 hover:bg-muted/40 hover:shadow',
                      )}
                    >
                      <span
                        className="h-3.5 w-3.5 shrink-0 rounded-sm shadow-sm"
                        style={{ background: `#${it.color}` }}
                      />
                      <span className="flex-1 truncate">{it.name}</span>
                      {on && (
                        <span className="grid h-4 w-4 place-items-center rounded-full bg-primary text-primary-foreground shadow-sm">
                          <Check className="h-2.5 w-2.5" />
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            </motion.section>
          )
        })}
        {filtered.length === 0 && (
          <div className="rounded-xl border border-dashed border-border py-12 text-center">
            <p className="text-sm text-muted-foreground">
              No technologies match &quot;{query}&quot;.
            </p>
          </div>
        )}
      </div>
    </motion.div>
  )
}
