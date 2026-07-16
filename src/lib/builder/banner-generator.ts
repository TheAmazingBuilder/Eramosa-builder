/**
 * Banner generator — renders a banner SVG from a BannerConfig plus runtime
 * context (username, accent color, headline color).
 *
 * Supports:
 *   - 12 font families + custom uploaded fonts (via `customFontFamily`)
 *   - 8 text styles (with size multipliers)
 *   - bold / italic / underline / strikethrough
 *   - 4 alignments (left, center, right, justify)
 *   - 5 text cases (none, upper, lower, title, sentence)
 *   - letter spacing & line height
 *   - background fill with opacity
 *   - optional image overlay with opacity
 *   - border with radius
 *   - 8 background patterns:
 *       • 5 static (none / dots / grid / stripes / hex) — applied as CSS
 *         overlays by the dialog (not baked into the SVG).
 *       • 3 animated SVG patterns (particles / waves / matrix) baked into
 *         the markup using SMIL `<animate>` / `<animateTransform>` elements
 *         so they animate in any SVG-capable viewer (live preview, standalone
 *         HTML, `<img>` embeds) with no JavaScript required.
 *
 * The output is a self-contained SVG string that can be embedded as a data URL
 * (`svgToDataUrl`) or written directly into a README as an `<img>`.
 */
import type { BannerConfig, BannerPattern } from './builder-store'

export type BannerFontFamily =
  | 'sans' | 'serif' | 'mono' | 'rounded'
  | 'georgia' | 'helvetica' | 'times' | 'courier'
  | 'verdana' | 'trebuchet' | 'impact' | 'comic'

export type BannerTextStyle =
  | 'h1' | 'h2' | 'h3' | 'h4' | 'normal' | 'subtitle' | 'quote' | 'code'

export interface BannerOptions extends BannerConfig {
  /** Username used for variable substitution in the title. */
  username: string
  /** Accent color (hex) — used for accents when no explicit color is set. */
  accentColor: string
  /** Headline color (hex) — fallback for the title color. */
  headlineColor: string
}

/** Map a font family key to a CSS font stack. */
const FONT_STACKS: Record<BannerFontFamily, string> = {
  sans: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
  serif: 'ui-serif, Georgia, "Times New Roman", serif',
  mono: 'ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace',
  rounded: '"Nunito", "Avenir Next", "Quicksand", ui-sans-serif, system-ui, sans-serif',
  georgia: 'Georgia, "Times New Roman", serif',
  helvetica: '"Helvetica Neue", Helvetica, Arial, sans-serif',
  times: '"Times New Roman", Times, serif',
  courier: '"Courier New", Courier, monospace',
  verdana: 'Verdana, Geneva, sans-serif',
  trebuchet: '"Trebuchet MS", "Lucida Grande", sans-serif',
  impact: 'Impact, "Haettenschweiler", "Arial Narrow Bold", sans-serif',
  comic: '"Comic Sans MS", "Comic Sans", cursive',
}

/** Multiplier applied to `fontSize` for each text style. */
const STYLE_MULTIPLIERS: Record<BannerTextStyle, number> = {
  h1: 1.0,
  h2: 0.82,
  h3: 0.68,
  h4: 0.56,
  normal: 0.62,
  subtitle: 0.52,
  quote: 0.58,
  code: 0.56,
}

/** Set of pattern ids that are rendered as animated SVG markup (not CSS). */
export const ANIMATED_PATTERNS: BannerPattern[] = ['particles', 'waves', 'matrix']

/** True when the pattern is one of the animated SVG patterns. */
export function isAnimatedPattern(pattern: BannerPattern | string | undefined): boolean {
  return (ANIMATED_PATTERNS as string[]).includes(pattern ?? '')
}

/* ── Text helpers ─────────────────────────────────────────────────── */

/** Escape text for safe embedding inside SVG. */
function escapeXml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

/** Apply a text case transform to a string. */
function applyCase(text: string, mode: BannerConfig['textCase']): string {
  switch (mode) {
    case 'upper':
      return text.toUpperCase()
    case 'lower':
      return text.toLowerCase()
    case 'title':
      return text.replace(/\w\S*/g, (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    case 'sentence':
      return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase()
    case 'none':
    default:
      return text
  }
}

/** Substitute {username} placeholders in a string. */
function interpolate(text: string, username: string): string {
  return text.replace(/\{username\}/gi, username)
}

/** Convert a hex color + opacity percentage to an rgba() string. */
function withOpacity(hex: string, opacityPct: number): string {
  const h = hex.replace('#', '')
  if (h.length !== 6) return hex
  const r = parseInt(h.slice(0, 2), 16)
  const g = parseInt(h.slice(2, 4), 16)
  const b = parseInt(h.slice(4, 6), 16)
  const a = Math.max(0, Math.min(1, opacityPct / 100))
  return `rgba(${r}, ${g}, ${b}, ${a})`
}

/** Word-wrap a string into lines that fit a max width (rough heuristic). */
function wrapLines(text: string, maxCharsPerLine: number): string[] {
  if (!text) return []
  const words = text.split(/\s+/)
  const lines: string[] = []
  let current = ''
  for (const w of words) {
    if ((current + ' ' + w).trim().length <= maxCharsPerLine) {
      current = (current + ' ' + w).trim()
    } else {
      if (current) lines.push(current)
      current = w
    }
  }
  if (current) lines.push(current)
  return lines
}

/** Resolve the effective font-family string, honouring custom uploaded fonts. */
function resolveFontFamily(opts: BannerConfig): string {
  const custom = (opts.customFontFamily ?? '').trim()
  if (custom) {
    // Quote the family name so multi-word names ("JetBrains Mono") survive
    // embedding inside the SVG `font-family` attribute.
    const safe = custom.replace(/["']/g, '')
    return `"${safe}"`
  }
  return FONT_STACKS[opts.fontFamily] || FONT_STACKS.sans
}

/* ── Deterministic RNG (so re-renders produce identical patterns) ── */

/** Cheap deterministic string hash → 32-bit int. */
function hashStr(s: string): number {
  let h = 5381
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0
  return h >>> 0
}

/** Mulberry32 — tiny deterministic PRNG seeded by an integer. */
function makeRng(seed: string): () => number {
  let a = hashStr(seed) || 1
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/* ── Color helpers for animated patterns ─────────────────────────── */

/** Relative luminance (0..1) of a hex color per WCAG. */
function luminance(hex: string): number {
  const h = hex.replace('#', '')
  if (h.length !== 6) return 0.5
  const r = parseInt(h.slice(0, 2), 16) / 255
  const g = parseInt(h.slice(2, 4), 16) / 255
  const b = parseInt(h.slice(4, 6), 16) / 255
  const lin = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4))
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
}

/**
 * Pick a pattern overlay color that contrasts with the background.
 *
 * Dark backgrounds get soft white particles; light backgrounds get soft black.
 * Returns an rgba() string at ~45% opacity so patterns never compete with the
 * title text.
 */
function patternOverlayColor(bgHex: string, opacity = 0.45): string {
  const base = luminance(bgHex) < 0.5 ? '#ffffff' : '#000000'
  const h = base.replace('#', '')
  const r = parseInt(h.slice(0, 2), 16)
  const g = parseInt(h.slice(2, 4), 16)
  const b = parseInt(h.slice(4, 6), 16)
  return `rgba(${r}, ${g}, ${b}, ${opacity})`
}

/* ── Animated pattern renderers ──────────────────────────────────── */

/**
 * Render the 'particles' pattern: small circles drifting upward with varying
 * speeds and a gentle horizontal sway. Each particle's `cy` animates from the
 * bottom edge to above the top, looped indefinitely with a negative `begin` so
 * the stream is already in motion when the SVG first paints.
 */
function renderParticles(width: number, height: number, color: string, rng: () => number): string {
  const count = Math.max(18, Math.min(60, Math.floor((width * height) / 9000)))
  const parts: string[] = []
  for (let i = 0; i < count; i++) {
    const cx = rng() * width
    const r = 1.5 + rng() * 4
    const dur = 5 + rng() * 9
    const begin = -(rng() * dur)
    const startY = height + r + 2
    const endY = -r - 2
    const drift = (rng() - 0.5) * 40
    const peakOpacity = 0.25 + rng() * 0.55
    const driftMid = (cx + drift).toFixed(1)
    parts.push(
      `<circle cx="${cx.toFixed(1)}" cy="${startY.toFixed(1)}" r="${r.toFixed(1)}" fill="${color}">` +
        `<animate attributeName="cy" from="${startY.toFixed(1)}" to="${endY.toFixed(1)}" dur="${dur.toFixed(2)}s" begin="${begin.toFixed(2)}s" repeatCount="indefinite"/>` +
        `<animate attributeName="cx" values="${cx.toFixed(1)};${driftMid};${cx.toFixed(1)}" dur="${dur.toFixed(2)}s" begin="${begin.toFixed(2)}s" repeatCount="indefinite"/>` +
        `<animate attributeName="opacity" values="0;${peakOpacity.toFixed(2)};${peakOpacity.toFixed(2)};0" keyTimes="0;0.2;0.8;1" dur="${dur.toFixed(2)}s" begin="${begin.toFixed(2)}s" repeatCount="indefinite"/>` +
        `</circle>`,
    )
  }
  return parts.join('')
}

/**
 * Render the 'waves' pattern: 3 stacked translucent wave bands that drift
 * horizontally. Each band is a wide filled path (2× the banner width plus one
 * wavelength) translated leftward by exactly one wavelength — producing a
 * seamless infinite scroll.
 */
function renderWaves(width: number, height: number, color: string, rng: () => number): string {
  const layers = 3
  const parts: string[] = []
  for (let l = 0; l < layers; l++) {
    const amp = 7 + rng() * 13
    const wavelength = 90 + rng() * 110
    const baseY = height * (0.35 + l * 0.2)
    const dur = 7 + rng() * 7
    const opacity = 0.1 + l * 0.07
    const span = width * 2 + wavelength

    // Build a smooth sine-like path using cubic beziers between zero crossings.
    const half = wavelength / 2
    let d = `M0 ${baseY.toFixed(1)}`
    let x = 0
    let up = true
    while (x < span) {
      const next = x + half
      const mid = x + half / 2
      const y2 = up ? baseY - amp : baseY + amp
      d += ` C ${mid.toFixed(1)} ${y2.toFixed(1)},${mid.toFixed(1)} ${y2.toFixed(1)},${next.toFixed(1)} ${baseY.toFixed(1)}`
      x = next
      up = !up
    }
    // Fill down to the bottom edge so each band reads as a wave layer.
    d += ` L ${span.toFixed(1)} ${height} L0 ${height} Z`

    parts.push(
      `<path d="${d}" fill="${color}" opacity="${opacity.toFixed(2)}">` +
        `<animateTransform attributeName="transform" type="translate" from="0 0" to="${(-wavelength).toFixed(1)} 0" dur="${dur.toFixed(2)}s" repeatCount="indefinite"/>` +
        `</path>`,
    )
  }
  return parts.join('')
}

/**
 * Render the 'matrix' pattern: vertical streams of small rounded rectangles
 * that fade in/out in a downward cascade. Each column gets a phase offset and
 * each cell in the stream gets a row-staggered delay, producing the classic
 * digital-rain twinkle without any character glyphs.
 */
function renderMatrix(width: number, height: number, color: string, rng: () => number): string {
  const colCount = Math.max(8, Math.min(40, Math.floor(width / 26)))
  const cellH = 14
  const rectW = 3
  const rectH = 9
  const rowCount = Math.ceil(height / cellH) + 1
  const parts: string[] = []
  for (let c = 0; c < colCount; c++) {
    const cx = (c + 0.5) * (width / colCount) + (rng() - 0.5) * 6
    const streamLen = 4 + Math.floor(rng() * 7)
    const streamStart = Math.floor(rng() * rowCount)
    const dur = 2.5 + rng() * 3.5
    const colPhase = rng() * dur
    for (let r = 0; r < streamLen; r++) {
      const row = streamStart + r
      const cy = row * cellH
      if (cy < -cellH || cy > height + cellH) continue
      // Head of the stream is brightest; tail fades.
      const headFactor = r === streamLen - 1 ? 0.95 : 0.2 + (r / streamLen) * 0.6
      const cellDelay = (colPhase + r * 0.18) % dur
      parts.push(
        `<rect x="${(cx - rectW / 2).toFixed(1)}" y="${cy.toFixed(1)}" width="${rectW}" height="${rectH}" rx="1" fill="${color}" opacity="0">` +
          `<animate attributeName="opacity" values="0;${headFactor.toFixed(2)};${headFactor.toFixed(2)};0" keyTimes="0;0.25;0.75;1" dur="${dur.toFixed(2)}s" begin="${(-cellDelay).toFixed(2)}s" repeatCount="indefinite"/>` +
          `</rect>`,
      )
    }
  }
  return parts.join('')
}

/**
 * Build the full animated-pattern SVG fragment for the given pattern.
 *
 * Returns an empty string for static patterns (`none`/`dots`/`grid`/`stripes`/
 * `hex`) — those are rendered as CSS overlays by the dialog.
 *
 * The fragment is wrapped in a `<g>` clipped to the banner bounds so animated
 * elements that travel outside the viewBox (e.g. particles rising past the top)
 * don't escape the banner rectangle.
 */
function renderAnimatedPattern(
  pattern: BannerPattern | string | undefined,
  width: number,
  height: number,
  bgHex: string,
  seed: string,
  clipId: string,
): string {
  if (!isAnimatedPattern(pattern)) return ''
  const rng = makeRng(seed + ':' + pattern)
  const color = patternOverlayColor(bgHex)
  let inner = ''
  if (pattern === 'particles') {
    inner = renderParticles(width, height, color, rng)
  } else if (pattern === 'waves') {
    inner = renderWaves(width, height, color, rng)
  } else if (pattern === 'matrix') {
    inner = renderMatrix(width, height, color, rng)
  }
  if (!inner) return ''
  return `<g clip-path="url(#${clipId})">${inner}</g>`
}

/* ── Main generator ──────────────────────────────────────────────── */

/**
 * Generate a banner SVG string.
 *
 * The SVG has a fixed logical width of 800px and scales to its container via
 * `width="100%"`. Height is computed from the number of title + subtitle
 * lines so nothing gets clipped. When an animated pattern is selected, the
 * SVG includes SMIL `<animate>` / `<animateTransform>` nodes and a `<clipPath>`
 * so the animation stays inside the banner bounds.
 */
export function generateBannerSvg(opts: BannerOptions): string {
  const titleRaw = interpolate(opts.title || '', opts.username || '')
  const subtitleRaw = interpolate(opts.subtitle || '', opts.username || '')
  const title = applyCase(titleRaw, opts.textCase)
  const subtitle = applyCase(subtitleRaw, opts.textCase)

  const fontFamily = resolveFontFamily(opts)
  const styleMult = STYLE_MULTIPLIERS[opts.textStyle] ?? 1
  const titleSize = Math.round((opts.fontSize || 28) * styleMult)
  const subtitleSize = opts.subtitleFontSize || Math.round(titleSize * 0.55)

  const width = 800
  const padding = 32
  const usableWidth = width - padding * 2
  const titleMaxChars = Math.max(10, Math.floor(usableWidth / (titleSize * 0.55)))
  const subtitleMaxChars = Math.max(10, Math.floor(usableWidth / (subtitleSize * 0.5)))

  const titleLines = wrapLines(title, titleMaxChars)
  const subtitleLines = wrapLines(subtitle, subtitleMaxChars)

  const titleLineHeight = titleSize * (opts.lineHeight || 1.3)
  const subtitleLineHeight = subtitleSize * (opts.lineHeight || 1.3)
  const gap = titleLines.length > 0 && subtitleLines.length > 0 ? 10 : 0
  const contentHeight =
    titleLines.length * titleLineHeight + gap + subtitleLines.length * subtitleLineHeight
  const height = Math.round(contentHeight + padding * 2)

  // Alignment → x coordinate + text-anchor.
  const alignMap = {
    left: { x: padding, anchor: 'start' as const },
    center: { x: width / 2, anchor: 'middle' as const },
    right: { x: width - padding, anchor: 'end' as const },
    justify: { x: padding, anchor: 'start' as const },
  }
  const align = alignMap[opts.align] || alignMap.center

  const bgColor = withOpacity(opts.bgColor || '#0d1117', opts.bgOpacity ?? 100)
  const textColor = opts.textColor || opts.headlineColor || '#ffffff'
  const subtitleColor = opts.subtitleColor || textColor
  const borderColor = opts.borderColor || '#30363d'
  const radius = opts.borderRadius || 0
  const borderWidth = opts.borderWidth || 0
  const letterSpacing = opts.letterSpacing || 0

  // SVG text decorations.
  const decorations: string[] = []
  if (opts.bold) decorations.push('font-weight="bold"')
  if (opts.italic) decorations.push('font-style="italic"')
  const decoAttr = decorations.length ? ' ' + decorations.join(' ') : ''

  // Build title tspans.
  const titleStartY = padding + titleSize
  const titleTspans = titleLines
    .map((line, i) => {
      const y = titleStartY + i * titleLineHeight
      let tspan = `<text x="${align.x}" y="${y.toFixed(1)}" font-size="${titleSize}" fill="${escapeXml(textColor)}" font-family="${escapeXml(fontFamily)}" text-anchor="${align.anchor}" letter-spacing="${letterSpacing}"${decoAttr}>${escapeXml(line)}</text>`
      if (opts.underline || opts.strikethrough) {
        const deco = opts.underline && opts.strikethrough ? 'underline overline' : opts.underline ? 'underline' : 'line-through'
        tspan = tspan.replace('>', ` text-decoration="${deco}">`)
      }
      return tspan
    })
    .join('\n  ')

  // Build subtitle tspans.
  const subtitleStartY = titleStartY + titleLines.length * titleLineHeight + gap
  const subtitleTspans = subtitleLines
    .map((line, i) => {
      const y = subtitleStartY + i * subtitleLineHeight
      let tspan = `<text x="${align.x}" y="${y.toFixed(1)}" font-size="${subtitleSize}" fill="${escapeXml(subtitleColor)}" font-family="${escapeXml(fontFamily)}" text-anchor="${align.anchor}" letter-spacing="${letterSpacing}" opacity="0.9">${escapeXml(line)}</text>`
      if (opts.underline || opts.strikethrough) {
        const deco = opts.underline && opts.strikethrough ? 'underline overline' : opts.underline ? 'underline' : 'line-through'
        tspan = tspan.replace('>', ` text-decoration="${deco}">`)
      }
      return tspan
    })
    .join('\n  ')

  // Background rectangle (with optional rounded corners).
  const rectAttrs = [
    `x="0"`,
    `y="0"`,
    `width="${width}"`,
    `height="${height}"`,
    `fill="${escapeXml(bgColor)}"`,
  ]
  if (radius > 0) rectAttrs.push(`rx="${radius}"`, `ry="${radius}"`)
  const rect = `<rect ${rectAttrs.join(' ')} />`

  // Clip path used by animated patterns so they stay inside the banner.
  const clipId = `bnclip_${hashStr((opts.title || '') + (opts.subtitle || '') + (opts.pattern || '') + width + 'x' + height).toString(36)}`
  const clipDef = `<clipPath id="${clipId}"><rect x="0" y="0" width="${width}" height="${height}"${radius > 0 ? ` rx="${radius}" ry="${radius}"` : ''}/></clipPath>`

  // Optional image overlay.
  let imageOverlay = ''
  if (opts.imageUrl) {
    const imgOpacity = (opts.imageOpacity ?? 100) / 100
    imageOverlay = `<image href="${escapeXml(opts.imageUrl)}" x="0" y="0" width="${width}" height="${height}" preserveAspectRatio="xMidYMid slice" opacity="${imgOpacity}" />`
  }

  // Animated SVG pattern (particles / waves / matrix). Static patterns are
  // rendered as CSS overlays by the dialog and produce no markup here.
  const patternMarkup = renderAnimatedPattern(
    opts.pattern,
    width,
    height,
    opts.bgColor || '#0d1117',
    (opts.title || '') + (opts.subtitle || '') + (opts.username || ''),
    clipId,
  )

  // Optional border (drawn as a second rect with stroke, no fill).
  let borderRect = ''
  if (borderWidth > 0) {
    const bw = borderWidth
    const borderAttrs = [
      `x="${bw / 2}"`,
      `y="${bw / 2}"`,
      `width="${width - bw}"`,
      `height="${height - bw}"`,
      `fill="none"`,
      `stroke="${escapeXml(borderColor)}"`,
      `stroke-width="${bw}"`,
    ]
    if (radius > 0) borderAttrs.push(`rx="${radius}"`, `ry="${radius}"`)
    borderRect = `<rect ${borderAttrs.join(' ')} />`
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeXml(title || subtitle || 'banner')}">
  <defs>${clipDef}</defs>
  ${rect}
  ${imageOverlay}
  ${patternMarkup}
  ${titleTspans}
  ${subtitleTspans}
  ${borderRect}
</svg>`
}

/**
 * Convert an SVG string to a `data:` URL suitable for an `<img src>`.
 *
 * Uses UTF-8 + base64 encoding so the URL works in every browser and survives
 * copy-paste. The SVG is minified lightly (leading whitespace stripped) before
 * encoding to keep the URL short.
 */
export function svgToDataUrl(svg: string): string {
  const minified = svg.replace(/\n\s*/g, ' ').replace(/\s{2,}/g, ' ').trim()
  const encoded = typeof btoa !== 'undefined'
    ? btoa(unescape(encodeURIComponent(minified)))
    : Buffer.from(minified, 'utf-8').toString('base64')
  return `data:image/svg+xml;base64,${encoded}`
}

/**
 * Convenience — generate the SVG and return it as a ready-to-use data URL.
 *
 * Useful for the markdown generator and the banner step's live preview.
 */
export function generateBannerDataUrl(opts: BannerOptions): string {
  return svgToDataUrl(generateBannerSvg(opts))
}
