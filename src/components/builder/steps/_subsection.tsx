'use client'

/**
 * _subsection.tsx — reusable building blocks for the extended profile step
 * components (education, experience, personal, career, …).
 *
 * Exports:
 *   • item                  — framer-motion item variant (use with parent stagger)
 *   • SubSection            — labelled, toggleable section with header + body
 *   • SubSectionCard        — single item card with edit/remove controls
 *   • SubSectionEmpty       — empty-state placeholder
 *   • SubSectionListItem    — compact read-only row (for non-editable lists)
 *
 * All children animate using the shared `item` variant so step components
 * can keep their motion config DRY.
 */
import * as React from 'react'
import { motion, type Variants } from 'framer-motion'
import { ChevronDown, Plus, Trash2, Pencil, Check, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { cn } from '@/lib/utils'

/* ── Shared framer-motion variant ─────────────────────────────────── */

export const item: Variants = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: [0.4, 0, 0.2, 1] } },
}

export const container: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.05, delayChildren: 0.04 } },
}

/* ── SubSection ─────────────────────────────────────────────────── */

export interface SubSectionProps {
  title: string
  description?: string
  icon?: React.ComponentType<{ className?: string }>
  /** Master toggle for the whole subsection. */
  enabled: boolean
  onToggle: (on: boolean) => void
  /** Optional "Add" button on the right of the header. */
  onAdd?: () => void
  addLabel?: string
  count?: number
  /** Hide the toggle (e.g. when the parent step already has a master toggle). */
  hideToggle?: boolean
  children: React.ReactNode
}

export function SubSection({
  title,
  description,
  icon: Icon,
  enabled,
  onToggle,
  onAdd,
  addLabel = 'Add',
  count,
  hideToggle,
  children,
}: SubSectionProps) {
  const [open, setOpen] = React.useState(true)
  return (
    <motion.section
      variants={item}
      initial="hidden"
      animate="show"
      className="overflow-hidden rounded-xl border border-border bg-card shadow-sm"
    >
      <header className="flex items-center gap-3 border-b border-border bg-muted/20 p-3">
        {Icon && (
          <div
            className={cn(
              'grid h-8 w-8 shrink-0 place-items-center rounded-lg transition',
              enabled
                ? 'bg-primary/10 text-primary'
                : 'bg-muted text-muted-foreground',
            )}
          >
            <Icon className="h-4 w-4" />
          </div>
        )}
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="flex flex-1 items-center gap-2 text-left"
        >
          <span className="text-sm font-semibold">{title}</span>
          {typeof count === 'number' && count > 0 && (
            <span className="rounded-full bg-muted px-1.5 py-0.5 font-mono text-[9px] font-semibold text-muted-foreground">
              {count}
            </span>
          )}
          {description && (
            <span className="hidden text-[11px] text-muted-foreground sm:inline">
              · {description}
            </span>
          )}
          <ChevronDown
            className={cn(
              'ml-auto h-3.5 w-3.5 text-muted-foreground transition',
              open && 'rotate-180',
            )}
          />
        </button>
        {!hideToggle && <Switch checked={enabled} onCheckedChange={onToggle} aria-label={`Toggle ${title}`} />}
      </header>

      {enabled && open && (
        <div className="space-y-2 p-3">
          {children}
          {onAdd && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onAdd}
              className="w-full gap-1.5 border-dashed text-xs"
            >
              <Plus className="h-3.5 w-3.5" />
              {addLabel}
            </Button>
          )}
        </div>
      )}

      {!enabled && !hideToggle && (
        <div className="p-3 text-center text-[11px] text-muted-foreground">
          Enable to add {title.toLowerCase()} entries.
        </div>
      )}
    </motion.section>
  )
}

/* ── SubSectionCard ────────────────────────────────────────────── */

export interface SubSectionCardProps {
  title: string
  subtitle?: string
  meta?: string
  children?: React.ReactNode
  editing?: boolean
  onEdit?: () => void
  onSave?: () => void
  onCancel?: () => void
  onRemove?: () => void
}

export function SubSectionCard({
  title,
  subtitle,
  meta,
  children,
  editing,
  onEdit,
  onSave,
  onCancel,
  onRemove,
}: SubSectionCardProps) {
  return (
    <motion.div
      variants={item}
      className="rounded-lg border border-border bg-background p-3 transition hover:border-primary/30"
    >
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="truncate text-sm font-medium">{title}</span>
            {meta && (
              <span className="rounded-full bg-muted px-1.5 py-0.5 font-mono text-[9px] text-muted-foreground">
                {meta}
              </span>
            )}
          </div>
          {subtitle && (
            <div className="truncate text-[11px] text-muted-foreground">{subtitle}</div>
          )}
        </div>
        <div className="flex items-center gap-1">
          {editing ? (
            <>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-emerald-600 hover:bg-emerald-500/10"
                onClick={onSave}
                aria-label="Save"
              >
                <Check className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={onCancel}
                aria-label="Cancel"
              >
                <X className="h-3.5 w-3.5" />
              </Button>
            </>
          ) : (
            <>
              {onEdit && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={onEdit}
                  aria-label="Edit"
                >
                  <Pencil className="h-3 w-3" />
                </Button>
              )}
              {onRemove && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-destructive hover:bg-destructive/10 hover:text-destructive"
                  onClick={onRemove}
                  aria-label="Remove"
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              )}
            </>
          )}
        </div>
      </div>
      {editing && children && (
        <div className="mt-3 space-y-2 border-t border-border pt-3">{children}</div>
      )}
    </motion.div>
  )
}

/* ── SubSectionEmpty ───────────────────────────────────────────── */

export function SubSectionEmpty({
  message = 'No entries yet. Click "Add" to create one.',
  icon,
}: {
  message?: string
  icon?: React.ReactNode
}) {
  return (
    <motion.div
      variants={item}
      className="rounded-lg border border-dashed border-border p-6 text-center text-xs text-muted-foreground"
    >
      {icon && <div className="mb-1 text-2xl">{icon}</div>}
      {message}
    </motion.div>
  )
}

/* ── SubSectionListItem ────────────────────────────────────────── */

export interface SubSectionListItemProps {
  left?: React.ReactNode
  title: string
  subtitle?: string
  right?: React.ReactNode
  onRemove?: () => void
}

export function SubSectionListItem({
  left,
  title,
  subtitle,
  right,
  onRemove,
}: SubSectionListItemProps) {
  return (
    <motion.div
      variants={item}
      className="flex items-center gap-2 rounded-lg border border-border bg-background p-2.5"
    >
      {left && <div className="shrink-0">{left}</div>}
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-medium">{title}</div>
        {subtitle && (
          <div className="truncate text-[11px] text-muted-foreground">{subtitle}</div>
        )}
      </div>
      {right && <div className="shrink-0">{right}</div>}
      {onRemove && (
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6 shrink-0 text-destructive hover:bg-destructive/10 hover:text-destructive"
          onClick={onRemove}
          aria-label="Remove"
        >
          <Trash2 className="h-3 w-3" />
        </Button>
      )}
    </motion.div>
  )
}
