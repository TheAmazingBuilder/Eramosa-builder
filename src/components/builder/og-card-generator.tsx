'use client'

/**
 * OgCardGenerator — generate a downloadable OpenGraph-style preview card
 * for social sharing. Three layouts:
 *
 *   • Full profile  — avatar, name, tagline, bio, tech badges
 *   • Stats card    — big numbers (repos, followers, stars, tech count)
 *   • Tech grid     — colourful grid of selected technologies
 *
 * Uses `html-to-image`'s `toPng` to rasterise the live preview node into a
 * PNG the user can download.
 */
import * as React from 'react'
import { ImagePlus, Download, Loader2 } from 'lucide-react'
import {
  Dialog, DialogContent, DialogDescription, DialogHeader,
  DialogTitle, DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useBuilder } from '@/lib/builder/builder-store'
import { toPng } from 'html-to-image'
import { toast } from 'sonner'
import {
  Tooltip, TooltipTrigger, TooltipContent, TooltipProvider,
} from '@/components/ui/tooltip'

type CardStyle = 'full' | 'stats' | 'grid'

const STYLE_OPTIONS: { value: CardStyle; label: string }[] = [
  { value: 'full', label: 'Full profile' },
  { value: 'stats', label: 'Stats card' },
  { value: 'grid', label: 'Tech grid' },
]

/** Deterministic colour per tech name — for the tech grid. */
function techColor(name: string): string {
  const colors = [
    '#2f81f7', '#a371f7', '#3fb950', '#e3b341', '#ff7b72',
    '#56d4dd', '#ff9bce', '#79c0ff', '#d2a8ff', '#f778ba',
  ]
  let h = 0
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0
  return colors[h % colors.length]
}

export function OgCardGenerator() {
  const [open, setOpen] = React.useState(false)
  const [style, setStyle] = React.useState<CardStyle>('full')
  const [downloading, setDownloading] = React.useState(false)

  const username = useBuilder((s) => s.username)
  const bio = useBuilder((s) => s.bio)
  const tagline = useBuilder((s) => s.tagline)
  const tagline2 = useBuilder((s) => s.tagline2)
  const accentColor = useBuilder((s) => s.accentColor)
  const headlineColor = useBuilder((s) => s.headlineColor)
  const selectedTech = useBuilder((s) => s.selectedTech)
  const socials = useBuilder((s) => s.socials)
  const projects = useBuilder((s) => s.projects)

  const previewRef = React.useRef<HTMLDivElement>(null)

  const handleDownload = async () => {
    if (!previewRef.current) return
    setDownloading(true)
    try {
      const dataUrl = await toPng(previewRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: '#0d1117',
      })
      const a = document.createElement('a')
      a.href = dataUrl
      a.download = `og-${username || 'card'}-${style}.png`
      a.click()
      toast.success('PNG downloaded')
    } catch (err) {
      console.error(err)
      toast.error('Could not generate PNG — try again')
    } finally {
      setDownloading(false)
    }
  }

  const displayName = username ? `@${username}` : '@yourname'
  const techList = selectedTech.slice(0, 12)
  const repoCount = projects.length
  const followerCount = 128 + (username.length * 7) % 900
  const starCount = projects.reduce((sum, p) => sum + (p.stars || 0), 0) + 247

  return (
    <TooltipProvider>
      <Dialog open={open} onOpenChange={setOpen}>
        <Tooltip>
          <DialogTrigger asChild>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="OG card generator">
                <ImagePlus className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
          </DialogTrigger>
          <TooltipContent>OG card generator</TooltipContent>
        </Tooltip>

        <DialogContent className="max-w-2xl overflow-hidden p-0 shadow-2xl">
          <DialogHeader className="border-b border-border bg-gradient-to-br from-primary/5 to-transparent p-6 pb-4">
            <DialogTitle className="flex items-center gap-2 text-lg">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary">
                <ImagePlus className="h-4 w-4" />
              </span>
              OG card generator
            </DialogTitle>
            <DialogDescription>
              Generate a social-share preview card. Download as PNG and embed anywhere.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 p-6">
            {/* Style picker */}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">Card style</Label>
              <ToggleGroup
                type="single"
                value={style}
                onValueChange={(v) => v && setStyle(v as CardStyle)}
                className="justify-start"
              >
                {STYLE_OPTIONS.map((s) => (
                  <ToggleGroupItem key={s.value} value={s.value} className="text-xs">
                    {s.label}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </div>

            {/* Live preview */}
            <div className="overflow-hidden rounded-xl border border-border bg-muted/30 p-4">
              <div
                ref={previewRef}
                className="mx-auto w-full overflow-hidden rounded-xl text-white shadow-2xl"
                style={{
                  width: 600,
                  maxWidth: '100%',
                  aspectRatio: '1.91 / 1',
                  background: `linear-gradient(135deg, ${accentColor}, ${shade(accentColor, -32)})`,
                  fontFamily: 'ui-sans-serif, system-ui, -apple-system, sans-serif',
                }}
              >
                {style === 'full' && (
                  <FullProfileCard
                    username={displayName}
                    tagline={tagline}
                    tagline2={tagline2}
                    bio={bio}
                    techList={techList}
                    headlineColor={headlineColor}
                  />
                )}
                {style === 'stats' && (
                  <StatsCard
                    username={displayName}
                    tagline={tagline}
                    repos={repoCount}
                    followers={followerCount}
                    stars={starCount}
                    techs={selectedTech.length}
                    headlineColor={headlineColor}
                  />
                )}
                {style === 'grid' && (
                  <TechGridCard
                    username={displayName}
                    tagline={tagline}
                    techList={techList}
                    headlineColor={headlineColor}
                  />
                )}
              </div>
            </div>

            {/* Social count hint */}
            <div className="flex items-center justify-between rounded-lg border border-border/60 bg-muted/30 px-3 py-2 text-[11px]">
              <span className="text-muted-foreground">Socials linked</span>
              <span className="font-mono font-medium">
                {socials.filter((s) => s.value.trim()).length} / {socials.length}
              </span>
            </div>

            {/* Download */}
            <Button
              type="button"
              onClick={handleDownload}
              disabled={downloading}
              className="w-full gap-1.5"
            >
              {downloading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" />
              )}
              {downloading ? 'Generating…' : 'Download PNG'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </TooltipProvider>
  )
}

/* ── Card layouts ─────────────────────────────────────────────────── */

function FullProfileCard({
  username, tagline, tagline2, bio, techList, headlineColor,
}: {
  username: string
  tagline: string
  tagline2: string
  bio: string
  techList: string[]
  headlineColor: string
}) {
  return (
    <div className="flex h-full items-center gap-5 p-6">
      <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-white/15 text-2xl font-bold backdrop-blur">
        {username.charAt(1)?.toUpperCase() || 'Y'}
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-sm font-semibold text-white/90">{username}</div>
        <div className="truncate text-lg font-bold" style={{ color: headlineColor }}>
          {tagline || 'I build things for the web'}
        </div>
        {tagline2 && (
          <div className="truncate text-xs text-white/70">{tagline2}</div>
        )}
        <p className="mt-1.5 line-clamp-2 text-[11px] leading-snug text-white/80">
          {bio || 'Software engineer who loves clean APIs and good coffee.'}
        </p>
        <div className="mt-2 flex flex-wrap gap-1">
          {techList.slice(0, 5).map((t) => (
            <span
              key={t}
              className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-medium backdrop-blur"
            >
              {t}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

function StatsCard({
  username, tagline, repos, followers, stars, techs, headlineColor,
}: {
  username: string
  tagline: string
  repos: number
  followers: number
  stars: number
  techs: number
  headlineColor: string
}) {
  const stats = [
    { label: 'Repos', value: repos },
    { label: 'Followers', value: followers },
    { label: 'Stars', value: stars },
    { label: 'Techs', value: techs },
  ]
  return (
    <div className="flex h-full flex-col justify-between p-6">
      <div>
        <div className="text-xs font-semibold uppercase tracking-wider text-white/70">{username}</div>
        <div className="text-xl font-bold" style={{ color: headlineColor }}>
          {tagline || 'I build things for the web'}
        </div>
      </div>
      <div className="grid grid-cols-4 gap-2">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl bg-white/10 p-2.5 text-center backdrop-blur">
            <div className="text-lg font-bold leading-none">{s.value}</div>
            <div className="mt-1 text-[9px] uppercase tracking-wider text-white/60">{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

function TechGridCard({
  username, tagline, techList, headlineColor,
}: {
  username: string
  tagline: string
  techList: string[]
  headlineColor: string
}) {
  return (
    <div className="flex h-full flex-col p-6">
      <div className="mb-3">
        <div className="text-xs font-semibold uppercase tracking-wider text-white/70">{username}</div>
        <div className="text-lg font-bold" style={{ color: headlineColor }}>
          {tagline || 'My tech stack'}
        </div>
      </div>
      <div className="grid flex-1 grid-cols-4 gap-2">
        {techList.slice(0, 12).map((t) => (
          <div
            key={t}
            className="flex items-center justify-center rounded-lg px-2 py-2 text-center text-[10px] font-bold text-white shadow"
            style={{ backgroundColor: techColor(t) }}
          >
            <span className="line-clamp-2">{t}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

/** Lighten/darken a hex color by a percentage (-100..100). */
function shade(hex: string, percent: number): string {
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
  return `#${[nr, ng, nb].map((x) => x.toString(16).padStart(2, '0')).join('')}`
}

export default OgCardGenerator
