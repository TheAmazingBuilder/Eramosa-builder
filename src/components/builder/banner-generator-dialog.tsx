'use client'

/**
 * BannerGeneratorDialog — a full Word-like banner editor with live SVG preview.
 *
 * Sections:
 *   • Live preview (renders the SVG via dangerouslySetInnerHTML)
 *   • Text content (title + subtitle)
 *   • Font & format (12 fonts + custom uploaded font, 8 text styles, sizes,
 *     B/I/U/S, alignment, case, letter spacing, line height)
 *   • Custom font uploader (.ttf / .otf / .woff loaded via the FontFace API)
 *   • Colors (title / subtitle / bg + opacity)
 *   • Background style (5 style presets + 8 pattern overlays + height slider)
 *     — 5 static patterns (dots/grid/stripes/hex) applied as CSS overlays on
 *       the preview wrapper.
 *     — 3 animated patterns (particles/waves/matrix) baked into the SVG by the
 *       generator using SMIL <animate> elements (work in <img> embeds too).
 *   • Border (width / radius / color)
 *   • Image overlay (URL + opacity)
 *
 * Every control calls `updateBanner(patch)` so changes flow through the store's
 * undo/redo machinery and persist to localStorage. The pattern is now stored
 * in `banner.pattern` (a BannerConfig field) rather than local preview state.
 */
import * as React from 'react'
import { Image as ImageIcon, Check, RotateCcw, Upload, Type, X, Sparkles } from 'lucide-react'
import {
  Dialog, DialogContent, DialogDescription, DialogHeader,
  DialogTitle, DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Slider } from '@/components/ui/slider'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { Toggle } from '@/components/ui/toggle'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { HexColorPicker } from 'react-colorful'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import {
  useBuilder, type BannerConfig, type BannerFontFamily, type BannerPattern, type BannerTextStyle,
} from '@/lib/builder/builder-store'
import { generateBannerSvg } from '@/lib/builder/banner-generator'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import {
  Tooltip, TooltipTrigger, TooltipContent, TooltipProvider,
} from '@/components/ui/tooltip'

const FONT_OPTIONS: { value: BannerFontFamily; label: string }[] = [
  { value: 'sans', label: 'Sans Serif' },
  { value: 'serif', label: 'Serif' },
  { value: 'mono', label: 'Monospace' },
  { value: 'rounded', label: 'Rounded' },
  { value: 'georgia', label: 'Georgia' },
  { value: 'helvetica', label: 'Helvetica' },
  { value: 'times', label: 'Times New Roman' },
  { value: 'courier', label: 'Courier' },
  { value: 'verdana', label: 'Verdana' },
  { value: 'trebuchet', label: 'Trebuchet MS' },
  { value: 'impact', label: 'Impact' },
  { value: 'comic', label: 'Comic Sans' },
]

const STYLE_OPTIONS: { value: BannerTextStyle; label: string }[] = [
  { value: 'h1', label: 'Heading 1' },
  { value: 'h2', label: 'Heading 2' },
  { value: 'h3', label: 'Heading 3' },
  { value: 'h4', label: 'Heading 4' },
  { value: 'normal', label: 'Normal' },
  { value: 'subtitle', label: 'Subtitle' },
  { value: 'quote', label: 'Quote' },
  { value: 'code', label: 'Code' },
]

const CASE_OPTIONS: { value: BannerConfig['textCase']; label: string }[] = [
  { value: 'none', label: 'No transform' },
  { value: 'upper', label: 'UPPERCASE' },
  { value: 'lower', label: 'lowercase' },
  { value: 'title', label: 'Title Case' },
  { value: 'sentence', label: 'Sentence case' },
]

const ALIGN_OPTIONS: { value: BannerConfig['align']; label: string }[] = [
  { value: 'left', label: 'Left' },
  { value: 'center', label: 'Center' },
  { value: 'right', label: 'Right' },
  { value: 'justify', label: 'Justify' },
]

/** 5 background style presets — map to bgColor + bgOpacity. */
const BG_STYLES: { id: string; name: string; bgColor: string; bgOpacity: number; preview: string }[] = [
  { id: 'dark', name: 'Dark', bgColor: '#0d1117', bgOpacity: 100, preview: '#0d1117' },
  { id: 'light', name: 'Light', bgColor: '#ffffff', bgOpacity: 100, preview: '#ffffff' },
  { id: 'transparent', name: 'Transparent', bgColor: '#0d1117', bgOpacity: 0, preview: 'transparent' },
  { id: 'ocean', name: 'Ocean', bgColor: '#0a1929', bgOpacity: 100, preview: '#0a1929' },
  { id: 'sunset', name: 'Sunset', bgColor: '#2a0f1f', bgOpacity: 100, preview: '#2a0f1f' },
]

/**
 * 8 pattern overlays.
 *   • Static (none/dots/grid/stripes/hex): applied as CSS background-image on
 *     the preview wrapper. `css` holds the CSS, `size` holds background-size.
 *   • Animated (particles/waves/matrix): baked into the SVG by the generator
 *     using SMIL. `swatch` holds a tiny inline SVG used for the selector button.
 */
interface PatternDef {
  id: BannerPattern
  name: string
  animated: boolean
  css?: string
  size?: string
  swatch: React.ReactNode
}

const PATTERNS: PatternDef[] = [
  {
    id: 'none',
    name: 'None',
    animated: false,
    swatch: <span className="h-6 w-full rounded border border-border/60" />,
  },
  {
    id: 'dots',
    name: 'Dots',
    animated: false,
    css: 'radial-gradient(circle, rgba(255,255,255,0.15) 1px, transparent 1px)',
    size: '20px 20px',
    swatch: (
      <span
        className="h-6 w-full rounded border border-border/60 bg-[#0d1117]"
        style={{ backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.4) 1px, transparent 1px)', backgroundSize: '8px 8px' }}
      />
    ),
  },
  {
    id: 'grid',
    name: 'Grid',
    animated: false,
    css: 'linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)',
    size: '24px 24px',
    swatch: (
      <span
        className="h-6 w-full rounded border border-border/60 bg-[#0d1117]"
        style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.25) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.25) 1px, transparent 1px)',
          backgroundSize: '8px 8px',
        }}
      />
    ),
  },
  {
    id: 'stripes',
    name: 'Stripes',
    animated: false,
    css: 'repeating-linear-gradient(45deg, rgba(255,255,255,0.05), rgba(255,255,255,0.05) 10px, transparent 10px, transparent 20px)',
    size: 'auto',
    swatch: (
      <span
        className="h-6 w-full rounded border border-border/60 bg-[#0d1117]"
        style={{ backgroundImage: 'repeating-linear-gradient(45deg, rgba(255,255,255,0.25) 0, rgba(255,255,255,0.25) 3px, transparent 3px, transparent 6px)' }}
      />
    ),
  },
  {
    id: 'hex',
    name: 'Hexagon',
    animated: false,
    css: 'repeating-conic-gradient(rgba(255,255,255,0.05) 0% 25%, transparent 0% 50%)',
    size: '40px 40px',
    swatch: (
      <span
        className="h-6 w-full rounded border border-border/60 bg-[#0d1117]"
        style={{ backgroundImage: 'repeating-conic-gradient(rgba(255,255,255,0.2) 0% 25%, transparent 0% 50%)', backgroundSize: '12px 12px' }}
      />
    ),
  },
  {
    id: 'particles',
    name: 'Particles',
    animated: true,
    swatch: (
      <span className="grid h-6 w-full place-items-center rounded border border-border/60 bg-[#0d1117]">
        <svg viewBox="0 0 40 16" className="h-4 w-full" aria-hidden="true">
          <circle cx="6" cy="4" r="1.2" fill="rgba(255,255,255,0.8)" />
          <circle cx="14" cy="10" r="0.9" fill="rgba(255,255,255,0.6)" />
          <circle cx="22" cy="3" r="1.4" fill="rgba(255,255,255,0.9)" />
          <circle cx="30" cy="11" r="0.8" fill="rgba(255,255,255,0.5)" />
          <circle cx="36" cy="6" r="1.1" fill="rgba(255,255,255,0.7)" />
        </svg>
      </span>
    ),
  },
  {
    id: 'waves',
    name: 'Waves',
    animated: true,
    swatch: (
      <span className="grid h-6 w-full place-items-center rounded border border-border/60 bg-[#0d1117]">
        <svg viewBox="0 0 40 16" className="h-4 w-full" aria-hidden="true">
          <path d="M0 8 Q5 3 10 8 T20 8 T30 8 T40 8" stroke="rgba(255,255,255,0.8)" strokeWidth="1" fill="none" />
          <path d="M0 12 Q5 7 10 12 T20 12 T30 12 T40 12" stroke="rgba(255,255,255,0.4)" strokeWidth="1" fill="none" />
        </svg>
      </span>
    ),
  },
  {
    id: 'matrix',
    name: 'Matrix',
    animated: true,
    swatch: (
      <span className="grid h-6 w-full place-items-center rounded border border-border/60 bg-[#0d1117]">
        <svg viewBox="0 0 40 16" className="h-4 w-full" aria-hidden="true">
          <rect x="4" y="2" width="1.5" height="3" fill="rgba(255,255,255,0.9)" />
          <rect x="4" y="7" width="1.5" height="3" fill="rgba(255,255,255,0.5)" />
          <rect x="14" y="4" width="1.5" height="3" fill="rgba(255,255,255,0.7)" />
          <rect x="14" y="9" width="1.5" height="3" fill="rgba(255,255,255,0.3)" />
          <rect x="24" y="2" width="1.5" height="3" fill="rgba(255,255,255,0.6)" />
          <rect x="34" y="6" width="1.5" height="3" fill="rgba(255,255,255,0.8)" />
          <rect x="34" y="11" width="1.5" height="3" fill="rgba(255,255,255,0.4)" />
        </svg>
      </span>
    ),
  },
]

/** Default config used by the Reset button. */
const DEFAULT_BANNER: BannerConfig = {
  title: 'Hi, I make things',
  subtitle: 'Welcome to my corner of the web',
  fontSize: 28,
  subtitleFontSize: 16,
  fontFamily: 'sans',
  bold: true,
  italic: false,
  underline: false,
  strikethrough: false,
  align: 'center',
  textStyle: 'h1',
  textColor: '#ffffff',
  subtitleColor: '#e6edf3',
  bgColor: '#0d1117',
  bgOpacity: 100,
  borderWidth: 0,
  borderColor: '#30363d',
  borderRadius: 12,
  imageUrl: '',
  imageOpacity: 100,
  textCase: 'none',
  letterSpacing: 0,
  lineHeight: 1.4,
  pattern: 'none',
  customFontFamily: '',
}

/** Keep track of FontFace objects we've added so we can revoke them on clear. */
const loadedFontFaces = new Map<string, FontFace>()

export function BannerGeneratorDialog() {
  const [open, setOpen] = React.useState(false)
  const banner = useBuilder((s) => s.banner)
  const updateBanner = useBuilder((s) => s.updateBanner)
  const toggleAddon = useBuilder((s) => s.toggleAddon)
  const bannerEnabled = useBuilder((s) => s.addons.enabled.banner)
  const username = useBuilder((s) => s.username)
  const accentColor = useBuilder((s) => s.accentColor)
  const headlineColor = useBuilder((s) => s.headlineColor)

  // Local preview-only state (no matching BannerConfig field).
  const [previewHeight, setPreviewHeight] = React.useState<number>(160)
  const [fontLoading, setFontLoading] = React.useState(false)
  const fontInputRef = React.useRef<HTMLInputElement>(null)

  const pattern = banner.pattern
  const activePatternDef = PATTERNS.find((p) => p.id === pattern) ?? PATTERNS[0]

  const svg = React.useMemo(
    () =>
      generateBannerSvg({
        ...banner,
        username,
        accentColor,
        headlineColor,
      }),
    [banner, username, accentColor, headlineColor],
  )

  const handleApply = () => {
    toggleAddon('banner')
    toast.success('Banner applied to README')
    setOpen(false)
  }

  const handleReset = () => {
    updateBanner(DEFAULT_BANNER)
    setPreviewHeight(160)
    toast.info('Banner reset to defaults')
  }

  /* ── Custom font upload ────────────────────────────────────────── */

  const handleFontUpload = async (file: File) => {
    // Derive a family name from the filename (strip extension, tidy separators).
    const rawName = file.name.replace(/\.[^.]+$/, '')
    const familyName = rawName.replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim() || 'Custom Font'

    if (!/\.tff?$/i.test(file.name) && !/\.(otf|woff2?|ttf)$/i.test(file.name)) {
      toast.error('Unsupported file. Use .ttf, .otf, or .woff')
      return
    }

    setFontLoading(true)
    try {
      const buffer = await file.arrayBuffer()
      const fontFace = new FontFace(familyName, buffer)
      await fontFace.load()
      // Replace any previously loaded font under the same family.
      const existing = loadedFontFaces.get(familyName)
      if (existing) {
        try { document.fonts.delete(existing) } catch { /* noop */ }
      }
      document.fonts.add(fontFace)
      loadedFontFaces.set(familyName, fontFace)
      updateBanner({ customFontFamily: familyName })
      toast.success(`Custom font "${familyName}" loaded & applied`)
    } catch {
      toast.error('Could not parse font file. Try another .ttf / .otf / .woff file.')
    } finally {
      setFontLoading(false)
      // Reset the input so selecting the same file again fires onChange.
      if (fontInputRef.current) fontInputRef.current.value = ''
    }
  }

  const handleClearFont = () => {
    const family = banner.customFontFamily
    if (family) {
      const ff = loadedFontFaces.get(family)
      if (ff) {
        try { document.fonts.delete(ff) } catch { /* noop */ }
        loadedFontFaces.delete(family)
      }
    }
    updateBanner({ customFontFamily: '' })
    toast.info('Custom font cleared')
  }

  return (
    <TooltipProvider>
      <Dialog open={open} onOpenChange={setOpen}>
        <Tooltip>
          <DialogTrigger asChild>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Banner generator">
                <ImageIcon className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
          </DialogTrigger>
          <TooltipContent>Banner generator</TooltipContent>
        </Tooltip>

        <DialogContent className="flex max-h-[90vh] max-w-3xl flex-col overflow-hidden p-0 shadow-2xl">
          {/* Header */}
          <DialogHeader className="border-b border-border bg-gradient-to-br from-primary/5 to-transparent p-5 pb-4">
            <DialogTitle className="flex items-center justify-between gap-2 text-lg">
              <span className="flex items-center gap-2">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary">
                  <ImageIcon className="h-4 w-4" />
                </span>
                Banner generator
              </span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleReset}
                className="h-7 gap-1.5 text-xs text-muted-foreground"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </Button>
            </DialogTitle>
            <DialogDescription>
              Design a Word-style banner. Changes apply live to your README preview.
            </DialogDescription>
          </DialogHeader>

          {/* Scrollable body */}
          <div className="flex-1 space-y-5 overflow-y-auto p-5">
            {/* Live preview */}
            <section className="space-y-2">
              <SectionLabel>Live preview</SectionLabel>
              <div
                className="overflow-hidden rounded-lg border border-border bg-muted/30"
                style={{ minHeight: previewHeight }}
              >
                <div
                  className="flex h-full min-h-[inherit] items-center justify-center"
                  style={
                    activePatternDef && !activePatternDef.animated && activePatternDef.css
                      ? {
                          backgroundImage: activePatternDef.css,
                          backgroundSize: activePatternDef.size,
                        }
                      : undefined
                  }
                >
                  <div
                    className="w-full"
                    dangerouslySetInnerHTML={{ __html: svg }}
                  />
                </div>
              </div>
              {activePatternDef?.animated && (
                <p className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                  <Sparkles className="h-3 w-3" />
                  Animated pattern — baked into the SVG via SMIL. Works in <code className="font-mono">&lt;img&gt;</code> embeds too.
                </p>
              )}
            </section>

            {/* Text content */}
            <section className="space-y-2">
              <SectionLabel>Text content</SectionLabel>
              <div className="grid gap-2">
                <Field label="Title">
                  <Input
                    value={banner.title}
                    onChange={(e) => updateBanner({ title: e.target.value })}
                    placeholder="Hi, I make things"
                    className="h-9"
                  />
                </Field>
                <Field label="Subtitle">
                  <Textarea
                    value={banner.subtitle}
                    onChange={(e) => updateBanner({ subtitle: e.target.value })}
                    placeholder="Welcome to my corner of the web"
                    rows={2}
                    className="resize-none text-sm"
                  />
                </Field>
                <p className="text-[10px] text-muted-foreground">
                  Tip: use <code className="rounded bg-muted px-1 font-mono">{'{username}'}</code> to interpolate your GitHub handle.
                </p>
              </div>
            </section>

            {/* Font & format */}
            <section className="space-y-3">
              <SectionLabel>Font &amp; format</SectionLabel>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Font family">
                  <Select
                    value={banner.fontFamily}
                    onValueChange={(v) => updateBanner({ fontFamily: v as BannerFontFamily })}
                  >
                    <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {FONT_OPTIONS.map((f) => (
                        <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {banner.customFontFamily ? (
                    <p className="flex items-center gap-1 text-[10px] text-emerald-600 dark:text-emerald-400">
                      <Type className="h-3 w-3" />
                      Custom font override active: <span className="font-medium">{banner.customFontFamily}</span>
                    </p>
                  ) : null}
                </Field>
                <Field label="Text style">
                  <Select
                    value={banner.textStyle}
                    onValueChange={(v) => updateBanner({ textStyle: v as BannerTextStyle })}
                  >
                    <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {STYLE_OPTIONS.map((s) => (
                        <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
              </div>

              {/* Custom font uploader */}
              <div className="rounded-lg border border-border bg-muted/20 p-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="grid h-7 w-7 place-items-center rounded-md bg-primary/10 text-primary">
                      <Type className="h-3.5 w-3.5" />
                    </span>
                    <div>
                      <div className="text-xs font-medium">Custom font</div>
                      <div className="text-[10px] text-muted-foreground">
                        Upload .ttf / .otf / .woff — applied live to the banner preview.
                      </div>
                    </div>
                  </div>
                  <input
                    ref={fontInputRef}
                    type="file"
                    accept=".ttf,.otf,.woff,.woff2"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0]
                      if (f) handleFontUpload(f)
                    }}
                  />
                  <div className="flex items-center gap-1.5">
                    {banner.customFontFamily ? (
                      <>
                        <span
                          className="hidden max-w-[120px] truncate rounded bg-background px-2 py-1 font-mono text-[10px] sm:inline"
                          style={{ fontFamily: `"${banner.customFontFamily}"` }}
                          title={banner.customFontFamily}
                        >
                          {banner.customFontFamily}
                        </span>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-destructive hover:bg-destructive/10 hover:text-destructive"
                              onClick={handleClearFont}
                              aria-label="Clear custom font"
                            >
                              <X className="h-3.5 w-3.5" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>Clear custom font</TooltipContent>
                        </Tooltip>
                      </>
                    ) : null}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-8 gap-1.5 text-xs"
                      disabled={fontLoading}
                      onClick={() => fontInputRef.current?.click()}
                    >
                      {fontLoading ? (
                        <span className="h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent" />
                      ) : (
                        <Upload className="h-3.5 w-3.5" />
                      )}
                      {banner.customFontFamily ? 'Replace' : 'Upload'}
                    </Button>
                  </div>
                </div>
                {/* Font specimen preview */}
                {banner.customFontFamily && (
                  <div className="mt-2.5 rounded-md border border-border bg-background p-2.5">
                    <div className="mb-1 text-[10px] uppercase tracking-wider text-muted-foreground">
                      Specimen
                    </div>
                    <div
                      className="text-lg leading-tight"
                      style={{ fontFamily: `"${banner.customFontFamily}"` }}
                    >
                      {banner.title || 'Hi, I make things'}
                    </div>
                    <div
                      className="mt-0.5 text-xs text-muted-foreground"
                      style={{ fontFamily: `"${banner.customFontFamily}"` }}
                    >
                      {banner.subtitle || 'The quick brown fox jumps over the lazy dog'}
                    </div>
                  </div>
                )}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <Field label={`Title size · ${banner.fontSize}px`}>
                  <Slider
                    value={[banner.fontSize]}
                    min={12}
                    max={72}
                    step={1}
                    onValueChange={([v]) => updateBanner({ fontSize: v })}
                  />
                </Field>
                <Field label={`Subtitle size · ${banner.subtitleFontSize}px`}>
                  <Slider
                    value={[banner.subtitleFontSize]}
                    min={10}
                    max={48}
                    step={1}
                    onValueChange={([v]) => updateBanner({ subtitleFontSize: v })}
                  />
                </Field>
              </div>

              {/* Format toggles */}
              <div className="flex flex-wrap items-center gap-2">
                <Toggle
                  pressed={banner.bold}
                  onPressedChange={(p) => updateBanner({ bold: p })}
                  aria-label="Bold"
                  className="h-8 w-8 font-bold"
                >
                  B
                </Toggle>
                <Toggle
                  pressed={banner.italic}
                  onPressedChange={(p) => updateBanner({ italic: p })}
                  aria-label="Italic"
                  className="h-8 w-8 italic"
                >
                  I
                </Toggle>
                <Toggle
                  pressed={banner.underline}
                  onPressedChange={(p) => updateBanner({ underline: p })}
                  aria-label="Underline"
                  className="h-8 w-8 underline"
                >
                  U
                </Toggle>
                <Toggle
                  pressed={banner.strikethrough}
                  onPressedChange={(p) => updateBanner({ strikethrough: p })}
                  aria-label="Strikethrough"
                  className="h-8 w-8 line-through"
                >
                  S
                </Toggle>

                <div className="mx-1 h-6 w-px bg-border" />

                <ToggleGroup
                  type="single"
                  value={banner.align}
                  onValueChange={(v) => v && updateBanner({ align: v as BannerConfig['align'] })}
                >
                  {ALIGN_OPTIONS.map((a) => (
                    <ToggleGroupItem key={a.value} value={a.value} aria-label={a.label} className="h-8 px-2 text-xs">
                      {a.label[0]}
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>

                <div className="mx-1 h-6 w-px bg-border" />

                <Select
                  value={banner.textCase}
                  onValueChange={(v) => updateBanner({ textCase: v as BannerConfig['textCase'] })}
                >
                  <SelectTrigger className="h-8 w-[140px] text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {CASE_OPTIONS.map((c) => (
                      <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <Field label={`Letter spacing · ${banner.letterSpacing}px`}>
                  <Slider
                    value={[banner.letterSpacing]}
                    min={-2}
                    max={10}
                    step={0.5}
                    onValueChange={([v]) => updateBanner({ letterSpacing: v })}
                  />
                </Field>
                <Field label={`Line height · ${banner.lineHeight.toFixed(2)}`}>
                  <Slider
                    value={[banner.lineHeight]}
                    min={1}
                    max={2.5}
                    step={0.05}
                    onValueChange={([v]) => updateBanner({ lineHeight: v })}
                  />
                </Field>
              </div>
            </section>

            {/* Colors */}
            <section className="space-y-3">
              <SectionLabel>Colors</SectionLabel>
              <div className="grid gap-3 sm:grid-cols-3">
                <ColorField
                  label="Title"
                  color={banner.textColor}
                  onChange={(c) => updateBanner({ textColor: c })}
                />
                <ColorField
                  label="Subtitle"
                  color={banner.subtitleColor}
                  onChange={(c) => updateBanner({ subtitleColor: c })}
                />
                <ColorField
                  label="Background"
                  color={banner.bgColor}
                  onChange={(c) => updateBanner({ bgColor: c })}
                  opacity={banner.bgOpacity}
                  onOpacityChange={(o) => updateBanner({ bgOpacity: o })}
                />
              </div>
            </section>

            {/* Background style */}
            <section className="space-y-3">
              <SectionLabel>Background style</SectionLabel>
              <div className="grid grid-cols-5 gap-2">
                {BG_STYLES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => updateBanner({ bgColor: s.bgColor, bgOpacity: s.bgOpacity })}
                    className={cn(
                      'flex flex-col items-center gap-1 rounded-lg border-2 p-2 text-[10px] font-medium transition-all',
                      banner.bgColor.toLowerCase() === s.bgColor.toLowerCase() &&
                        banner.bgOpacity === s.bgOpacity
                        ? 'border-primary ring-2 ring-primary/30'
                        : 'border-border hover:border-primary/40',
                    )}
                  >
                    <span
                      className="h-6 w-full rounded border border-border/60"
                      style={{
                        background: s.preview === 'transparent' ? 'repeating-conic-gradient(#ccc 0% 25%, #fff 0% 50%) 50% / 8px 8px' : s.preview,
                      }}
                    />
                    {s.name}
                  </button>
                ))}
              </div>

              <Field label="Pattern overlay">
                <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
                  {PATTERNS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => updateBanner({ pattern: p.id })}
                      className={cn(
                        'flex flex-col items-center gap-1 rounded-lg border-2 p-1.5 text-[10px] font-medium transition-all',
                        pattern === p.id
                          ? 'border-primary ring-2 ring-primary/30'
                          : 'border-border hover:border-primary/40',
                      )}
                    >
                      {p.swatch}
                      <span className="flex items-center gap-0.5">
                        {p.animated && <Sparkles className="h-2.5 w-2.5 text-primary" />}
                        {p.name}
                      </span>
                    </button>
                  ))}
                </div>
                <p className="text-[10px] text-muted-foreground">
                  Static patterns overlay the preview. Animated patterns (✨) are baked into the SVG and move in any viewer.
                </p>
              </Field>

              <Field label={`Preview height · ${previewHeight}px`}>
                <Slider
                  value={[previewHeight]}
                  min={80}
                  max={400}
                  step={10}
                  onValueChange={([v]) => setPreviewHeight(v)}
                />
              </Field>
            </section>

            {/* Border */}
            <section className="space-y-3">
              <SectionLabel>Border</SectionLabel>
              <div className="grid gap-3 sm:grid-cols-3">
                <Field label={`Width · ${banner.borderWidth}px`}>
                  <Slider
                    value={[banner.borderWidth]}
                    min={0}
                    max={8}
                    step={1}
                    onValueChange={([v]) => updateBanner({ borderWidth: v })}
                  />
                </Field>
                <Field label={`Radius · ${banner.borderRadius}px`}>
                  <Slider
                    value={[banner.borderRadius]}
                    min={0}
                    max={40}
                    step={1}
                    onValueChange={([v]) => updateBanner({ borderRadius: v })}
                  />
                </Field>
                <ColorField
                  label="Border color"
                  color={banner.borderColor}
                  onChange={(c) => updateBanner({ borderColor: c })}
                />
              </div>
            </section>

            {/* Image overlay */}
            <section className="space-y-2">
              <SectionLabel>Image overlay</SectionLabel>
              <Field label="Image URL">
                <Input
                  value={banner.imageUrl}
                  onChange={(e) => updateBanner({ imageUrl: e.target.value })}
                  placeholder="https://… (optional background image)"
                  className="h-9"
                />
              </Field>
              {banner.imageUrl && (
                <Field label={`Image opacity · ${banner.imageOpacity}%`}>
                  <Slider
                    value={[banner.imageOpacity]}
                    min={0}
                    max={100}
                    step={5}
                    onValueChange={([v]) => updateBanner({ imageOpacity: v })}
                  />
                </Field>
              )}
            </section>
          </div>

          {/* Sticky footer */}
          <div className="flex items-center justify-between gap-2 border-t border-border bg-card/60 p-4 backdrop-blur-sm">
            <p className="text-[11px] text-muted-foreground">
              Banner add-on is{' '}
              <span className={cn('font-medium', bannerEnabled ? 'text-emerald-600 dark:text-emerald-400' : 'text-muted-foreground')}>
                {bannerEnabled ? 'enabled' : 'disabled'}
              </span>{' '}
              — Apply will enable it.
            </p>
            <Button type="button" onClick={handleApply} className="gap-1.5">
              <Check className="h-4 w-4" />
              Apply banner
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </TooltipProvider>
  )
}

/* ── Small building blocks ────────────────────────────────────────── */

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
      {children}
    </h3>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-[11px] font-medium text-muted-foreground">{label}</Label>
      {children}
    </div>
  )
}

function ColorField({
  label,
  color,
  onChange,
  opacity,
  onOpacityChange,
}: {
  label: string
  color: string
  onChange: (c: string) => void
  opacity?: number
  onOpacityChange?: (o: number) => void
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-[11px] font-medium text-muted-foreground">{label}</Label>
      <div className="flex items-center gap-2 rounded-lg border border-border bg-background px-2 py-1.5">
        <Popover>
          <PopoverTrigger asChild>
            <button
              type="button"
              className="h-7 w-7 shrink-0 rounded-md border border-border/60 shadow-sm"
              style={{ background: color }}
              aria-label={`Pick ${label.toLowerCase()} color`}
            />
          </PopoverTrigger>
          <PopoverContent className="w-auto p-3">
            <HexColorPicker color={color} onChange={onChange} />
          </PopoverContent>
        </Popover>
        <input
          type="text"
          value={color}
          onChange={(e) => onChange(e.target.value)}
          className="h-7 w-full bg-transparent font-mono text-xs uppercase outline-none"
        />
      </div>
      {opacity !== undefined && onOpacityChange && (
        <div className="px-0.5">
          <span className="text-[10px] text-muted-foreground">Opacity · {opacity}%</span>
          <Slider
            value={[opacity]}
            min={0}
            max={100}
            step={5}
            onValueChange={([v]) => onOpacityChange(v)}
            className="mt-1"
          />
        </div>
      )}
    </div>
  )
}

export default BannerGeneratorDialog
