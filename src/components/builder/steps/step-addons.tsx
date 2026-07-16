'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import {
  BarChart3, Flame, Trophy, Eye, Activity, Waves,
  Keyboard, FileText, Calendar, MessageSquare, Heart, Languages, Sparkles,
} from 'lucide-react'
import { useBuilder, AddonKey, AddonState } from '@/lib/builder/builder-store'
import {
  getExtendedAddonCategories, getExtendedAddonsByCategory,
} from '@/lib/builder/extended-addons'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'

interface AddonMeta {
  key: AddonKey
  name: string
  desc: string
  icon: React.ComponentType<{ className?: string }>
  category: 'Stats' | 'Visual' | 'Engagement'
}

const ADDON_META: AddonMeta[] = [
  { key: 'stats', name: 'GitHub Stats Card', desc: 'Stars, commits, PRs, issues and rank in a compact card.', icon: BarChart3, category: 'Stats' },
  { key: 'streak', name: 'Streak Stats', desc: 'Current and longest contribution streak.', icon: Flame, category: 'Stats' },
  { key: 'langs', name: 'Top Languages', desc: 'Compact bar of your most-used languages.', icon: Languages, category: 'Stats' },
  { key: 'trophy', name: 'Profile Trophy', desc: 'Decorative row of achievement trophies.', icon: Trophy, category: 'Stats' },
  { key: 'summary', name: 'Summary Card', desc: 'A combined stats + language overview.', icon: FileText, category: 'Stats' },
  { key: 'chart', name: 'Coding Time Chart', desc: 'Weekly coding activity from WakaTime.', icon: Calendar, category: 'Stats' },
  { key: 'typing', name: 'Typing SVG', desc: 'Animated typing headlines under your name.', icon: Keyboard, category: 'Visual' },
  { key: 'snake', name: 'Contribution Snake', desc: 'Animated snake that eats your contribution graph.', icon: Waves, category: 'Visual' },
  { key: 'activity', name: 'Activity Graph', desc: 'Line chart of your recent contribution activity.', icon: Activity, category: 'Visual' },
  { key: 'visitor', name: 'Visitor Badge', desc: 'Counts profile visits using komarev.com.', icon: Eye, category: 'Engagement' },
  { key: 'quote', name: 'Random Quote', desc: 'Rotating inspirational dev quote card.', icon: MessageSquare, category: 'Engagement' },
  { key: 'support', name: 'Support Buttons', desc: 'Ko-fi, Buy Me a Coffee, PayPal, Sponsors badges.', icon: Heart, category: 'Engagement' },
]

const STATS_THEMES: AddonState['statsTheme'][] = [
  'default', 'dark', 'radical', 'merko', 'gruvbox', 'tokyonight', 'onedark', 'cobalt', 'synthwave', 'highcontrast',
]

const STATS_LAYOUTS: AddonState['statsLayout'][] = ['row', 'column', 'compact']

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.03 } },
}
const item = {
  hidden: { opacity: 0, y: 6 },
  show: { opacity: 1, y: 0, transition: { duration: 0.25 } },
}

export function StepAddons() {
  const addons = useBuilder((s) => s.addons)
  const toggleAddon = useBuilder((s) => s.toggleAddon)
  const updateAddon = useBuilder((s) => s.updateAddon)

  const categories: AddonMeta['category'][] = ['Stats', 'Visual', 'Engagement']
  const enabledCount = Object.values(addons.enabled).filter(Boolean).length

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
            <Sparkles className="h-3.5 w-3.5" />
          </div>
          <h2 className="text-xl font-semibold tracking-tight">Add-ons</h2>
          <span className="rounded-full bg-primary/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-primary">
            {enabledCount} active
          </span>
        </div>
        <p className="text-sm text-muted-foreground">
          Sprinkle extra widgets on top of your README. Toggle each card on/off and tune the options that appear.
        </p>
      </motion.div>

      {/* Stats theme + layout (global) */}
      <motion.div variants={item} className="space-y-4 rounded-xl border border-border bg-card p-4 shadow-sm">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary" />
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Stats card style
          </h3>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label className="text-xs">Theme</Label>
            <Select
              value={addons.statsTheme}
              onValueChange={(v) => updateAddon('statsTheme', v as AddonState['statsTheme'])}
            >
              <SelectTrigger className="h-9 rounded-lg"><SelectValue /></SelectTrigger>
              <SelectContent>
                {STATS_THEMES.map((t) => (
                  <SelectItem key={t} value={t} className="capitalize">{t}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Card layout</Label>
            <Select
              value={addons.statsLayout}
              onValueChange={(v) => updateAddon('statsLayout', v as AddonState['statsLayout'])}
            >
              <SelectTrigger className="h-9 rounded-lg"><SelectValue /></SelectTrigger>
              <SelectContent>
                {STATS_LAYOUTS.map((l) => (
                  <SelectItem key={l} value={l} className="capitalize">{l}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-2 pt-1">
          {([
            ['statsShowIcons', 'Icons'],
            ['statsShowCommits', 'Commits'],
            ['statsShowPRs', 'Pull requests'],
            ['statsShowIssues', 'Issues'],
            ['statsShowContributions', 'Contributions'],
            ['statsShowRank', 'Rank'],
            ['statsShowReviews', 'Reviews'],
            ['statsShowDiscussions', 'Discussions'],
          ] as const).map(([key, label]) => (
            <label key={key} className="flex items-center gap-1.5 text-xs cursor-pointer">
              <Switch
                checked={addons[key] as boolean}
                onCheckedChange={(c) => updateAddon(key, c)}
              />
              {label}
            </label>
          ))}
        </div>
      </motion.div>

      {/* Addon cards by category */}
      {categories.map((cat) => (
        <section key={cat} className="space-y-3">
          <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <span className="h-1 w-1 rounded-full bg-primary" />
            {cat}
          </h3>
          <div className="space-y-2">
            {ADDON_META.filter((m) => m.category === cat).map((m) => {
              const on = addons.enabled[m.key]
              const Icon = m.icon
              return (
                <motion.div
                  key={m.key}
                  variants={item}
                  className={cn(
                    'rounded-xl border bg-card shadow-sm transition',
                    on ? 'border-primary/40 shadow' : 'border-border',
                  )}
                >
                  <div className="flex items-start gap-3 p-3">
                    <div className={cn(
                      'grid h-9 w-9 shrink-0 place-items-center rounded-lg transition',
                      on ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground',
                    )}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1 space-y-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium">{m.name}</span>
                        <Switch checked={on} onCheckedChange={() => toggleAddon(m.key)} />
                      </div>
                      <p className="text-xs text-muted-foreground">{m.desc}</p>
                    </div>
                  </div>

                  {on && <AddonOptions addonKey={m.key} />}
                </motion.div>
              )
            })}
          </div>
        </section>
      ))}

      {/* Extended add-ons section — power-user widgets */}
      <ExtendedAddonsSection />
    </motion.div>
  )
}

/* ================================================================
 * Extended add-ons — power-user widgets (24 across 4 categories).
 * Each is a toggle stored under `extendedAddonsEnabled`.
 * ================================================================ */

function ExtendedAddonsSection() {
  const extendedAddonsEnabled = useBuilder((s) => s.extendedAddonsEnabled)
  const toggleExtendedAddon = useBuilder((s) => s.toggleExtendedAddon)
  const categories = getExtendedAddonCategories()
  const enabledCount = Object.values(extendedAddonsEnabled).filter(Boolean).length

  return (
    <motion.section variants={item} className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          <span className="h-1 w-1 rounded-full bg-primary" />
          Extended add-ons
        </h3>
        <span className="rounded-full bg-primary/10 px-2 py-0.5 font-mono text-[9px] font-semibold text-primary">
          {enabledCount} active
        </span>
      </div>
      <p className="text-[11px] text-muted-foreground">
        Power-user widgets: GitHub deep-stats, blog feeds, funding buttons, coding-platform badges.
      </p>

      {categories.map((cat) => {
        const items = getExtendedAddonsByCategory(cat)
        return (
          <div key={cat} className="space-y-2">
            <h4 className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70">
              {cat}
            </h4>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {items.map((a) => {
                const on = Boolean(extendedAddonsEnabled[a.key])
                return (
                  <div
                    key={a.key}
                    className={cn(
                      'flex items-start gap-3 rounded-xl border bg-card p-3 shadow-sm transition',
                      on ? 'border-primary/40 shadow' : 'border-border',
                    )}
                  >
                    <div className={cn(
                      'grid h-9 w-9 shrink-0 place-items-center rounded-lg text-lg transition',
                      on ? 'bg-primary/10' : 'bg-muted text-muted-foreground',
                    )}>
                      {a.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-medium">{a.name}</span>
                        <Switch checked={on} onCheckedChange={() => toggleExtendedAddon(a.key)} />
                      </div>
                      <p className="text-[11px] text-muted-foreground line-clamp-2">{a.description}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )
      })}
    </motion.section>
  )
}

function AddonOptions({ addonKey }: { addonKey: AddonKey }) {
  const addons = useBuilder((s) => s.addons)
  const updateAddon = useBuilder((s) => s.updateAddon)
  const a = addons

  switch (addonKey) {
    case 'typing':
      return (
        <div className="mt-1 space-y-2 border-t border-border/60 p-3">
          <Label className="text-xs">Lines to type (one per line, max 5)</Label>
          <textarea
            value={a.typingLines.join('\n')}
            onChange={(e) =>
              updateAddon('typingLines', e.target.value.split('\n').slice(0, 5).map((s) => s.trim()).filter(Boolean))
            }
            placeholder={'Turning coffee into code\nBuilding delightful dev tools'}
            rows={3}
            className="w-full resize-none rounded-lg border border-border bg-background px-3 py-2 text-sm shadow-sm transition focus:border-primary/50 focus:outline-none focus:ring-4 focus:ring-primary/10"
          />
          <div className="flex items-center gap-2">
            <Label className="text-xs">Cursor color</Label>
            <input
              type="color"
              value={a.typingColor}
              onChange={(e) => updateAddon('typingColor', e.target.value)}
              className="h-7 w-10 cursor-pointer rounded border border-border"
            />
            <input
              type="text"
              value={a.typingColor}
              onChange={(e) => updateAddon('typingColor', e.target.value)}
              className="h-7 w-20 rounded border border-border bg-background px-2 font-mono text-xs uppercase"
            />
          </div>
        </div>
      )

    case 'visitor':
      return (
        <div className="mt-1 grid grid-cols-1 gap-2 border-t border-border/60 p-3 sm:grid-cols-3">
          <div className="space-y-1">
            <Label className="text-xs">Label</Label>
            <Input
              value={a.visitorLabel}
              onChange={(e) => updateAddon('visitorLabel', e.target.value)}
              className="h-8 rounded-lg text-sm"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Color</Label>
            <div className="flex items-center gap-1">
              <input
                type="color"
                value={a.visitorColor}
                onChange={(e) => updateAddon('visitorColor', e.target.value)}
                className="h-8 w-10 cursor-pointer rounded border border-border"
              />
              <Input
                value={a.visitorColor}
                onChange={(e) => updateAddon('visitorColor', e.target.value)}
                className="h-8 rounded-lg font-mono text-xs"
              />
            </div>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Style</Label>
            <Select
              value={a.visitorStyle}
              onValueChange={(v) => updateAddon('visitorStyle', v)}
            >
              <SelectTrigger className="h-8 rounded-lg text-sm"><SelectValue /></SelectTrigger>
              <SelectContent>
                {['flat', 'flat-square', 'for-the-badge', 'plastic', 'social'].map((s) => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      )

    case 'snake':
      return (
        <div className="mt-1 space-y-2 border-t border-border/60 p-3">
          <Label className="text-xs text-muted-foreground">
            Requires the <code className="rounded bg-muted px-1 py-0.5 font-mono text-[10px]">Platane/snk</code> GitHub Action —
            see the deployment panel for setup instructions.
          </Label>
        </div>
      )

    case 'quote':
      return (
        <div className="mt-1 grid grid-cols-1 gap-2 border-t border-border/60 p-3 sm:grid-cols-2">
          <div className="space-y-1">
            <Label className="text-xs">Quote text</Label>
            <Input
              value={a.quoteText}
              onChange={(e) => updateAddon('quoteText', e.target.value)}
              className="h-8 rounded-lg text-sm"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Author</Label>
            <Input
              value={a.quoteAuthor}
              onChange={(e) => updateAddon('quoteAuthor', e.target.value)}
              className="h-8 rounded-lg text-sm"
            />
          </div>
        </div>
      )

    case 'support':
      return (
        <div className="mt-1 space-y-2 border-t border-border/60 p-3">
          <Label className="text-xs">Show support buttons for</Label>
          <div className="flex flex-wrap gap-2">
            {([
              ['sponsor', 'GitHub Sponsors'],
              ['ko-fi', 'Ko-fi'],
              ['buymeacoffee', 'Buy Me a Coffee'],
              ['patreon', 'Patreon'],
              ['paypal', 'PayPal'],
            ] as const).map(([key, label]) => {
              const on = a.supportPlatforms.includes(key)
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    const next = on
                      ? a.supportPlatforms.filter((p) => p !== key)
                      : [...a.supportPlatforms, key]
                    updateAddon('supportPlatforms', next)
                  }}
                  className={cn(
                    'rounded-full border px-3 py-1 text-xs font-medium transition shadow-sm',
                    on
                      ? 'border-primary/40 bg-primary/10 text-primary'
                      : 'border-border bg-background hover:bg-muted/40',
                  )}
                >
                  {label}
                </button>
              )
            })}
          </div>
        </div>
      )

    default:
      return null
  }
}
