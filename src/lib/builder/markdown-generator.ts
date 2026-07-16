/**
 * Markdown generator — converts the builder state into a README.md string.
 *
 * This is the single most important module in the builder: every visual
 * add-on, every profile section, every extended widget ultimately renders
 * through here. The output is GitHub-flavoured Markdown with inline HTML
 * (which GitHub renders) so we can use `<div align="center">`, `<table>`,
 * `<picture>`, and `<details>` blocks.
 *
 * Layout:
 *   1. URL builders (stats cards, typing svg, badges, snake, charts)
 *   2. Section builders (one function per README section)
 *   3. Extended profile sections (education, experience, skills, …)
 *   4. Language switcher + per-language rendering
 *   5. Public entry points: generateReadme / generateReadmeForLanguage
 *
 * Every builder reads from `useBuilder.getState()` so callers never have to
 * thread state through. `generateReadmeForLanguage` temporarily swaps the
 * i18n fields (greeting/tagline/tagline2/bio) for a translation before
 * rendering — see the bottom of the file.
 */
import { useBuilder } from './builder-store'
import type { BuilderState, LanguageCode } from './builder-store'
import { getTech, badgeUrl } from './tech-catalog'
import { getAiMl, aiMlBadgeUrl } from './aiml-catalog'
import { getSocial, buildSocialUrl, socialBadgeUrl } from './social-catalog'
import { generateBannerDataUrl } from './banner-generator'
import { EXTENDED_ADDONS, renderExtendedAddon } from './extended-addons'

/* ================================================================
 * 1. URL & HELPER BUILDERS
 * ================================================================ */

const STATS_BASE = 'https://github-readme-stats.vercel.app/api'
const STREAK_BASE = 'https://github-readme-streak-stats.herokuapp.com'
const TROPHY_BASE = 'https://github-profile-trophy.vercel.app'
const TYPING_BASE = 'https://readme-typing-svg.vercel.app/api'
const ACTIVITY_BASE = 'https://github-readme-activity-graph.vercel.app/graph'
const SUMMARY_BASE = 'https://github-profile-summary-cards.vercel.app/api'
const CHART_BASE = 'https://github-readme-stats.vercel.app/api/wakatime'
const QUOTE_BASE = 'https://quotes-github-readme.vercel.app/api'

/** Build a query string from an object, skipping empty/null/undefined values. */
function param(obj: Record<string, string | number | boolean | undefined | null>): string {
  const sp = new URLSearchParams()
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null || v === '') continue
    sp.set(k, String(v))
  }
  return sp.toString()
}

/**
 * Escape HTML-sensitive characters so user input can never inject markup.
 *
 * README markdown allows raw HTML, so any user-controlled text that ends up
 * inside an HTML attribute or a `<span>` must be escaped. We escape the five
 * significant characters: `&`, `<`, `>`, `"`, `'`.
 */
function escapeMd(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

/** Headline lines (tagline + tagline2) — used by both typing SVG and static headers. */
function headlineLines(s: BuilderState): string[] {
  const lines: string[] = []
  if (s.tagline.trim()) lines.push(s.tagline.trim())
  if (s.tagline2.trim()) lines.push(s.tagline2.trim())
  return lines
}

/* ================================================================
 * 2. BANNER
 * ================================================================ */

/**
 * Build the banner as an inline `<img>` whose `src` is a data URL embedding
 * the full SVG. Passing `...s.banner` spreads EVERY banner field so the
 * generator picks up new fields automatically when BannerConfig grows.
 */
function buildBanner(s: BuilderState): string {
  const { banner, accentColor, headlineColor, username } = s
  if (!banner.title.trim() && !banner.subtitle.trim()) return ''
  const dataUrl = generateBannerDataUrl({
    ...banner,
    username,
    accentColor,
    headlineColor,
  })
  return `<img src="${dataUrl}" alt="${escapeMd(banner.title || banner.subtitle || 'banner')}" />`
}

/* ================================================================
 * 3. TYPING SVG
 * ================================================================ */

/** Build the readme-typing-svg animated typing widget. */
function buildTypingSvg(s: BuilderState): string {
  const lines = headlineLines(s)
  if (!lines.length) return ''
  const qs = param({
    lines: lines.join(';'),
    color: s.headlineColor.replace('#', ''),
    center: 'true',
    vCenter: 'true',
    width: '600',
    height: `${Math.max(34, lines.length * 28)}`,
    size: '20',
    pause: '1000',
    repeat: 'true',
  })
  return `<img src="${TYPING_BASE}?${qs}" alt="${escapeMd(lines.join(' | '))}" />`
}

/* ================================================================
 * 4. STATS CARDS
 * ================================================================ */

function buildStatsCard(s: BuilderState): string {
  const a = s.addons
  const show: string[] = []
  if (a.statsShowCommits) show.push('commits')
  if (a.statsShowPRs) show.push('prs')
  if (a.statsShowIssues) show.push('issues')
  if (a.statsShowContributions) show.push('contributions')
  if (a.statsShowReviews) show.push('reviews')
  if (a.statsShowDiscussions) show.push('discussions')
  if (a.statsShowRank) show.push('rank')
  const qs = param({
    username: s.username,
    theme: a.statsTheme,
    show_icons: a.statsShowIcons ? 'true' : 'false',
    show: show.join(','),
    hide_border: 'false',
    count_private: 'true',
    line_height: '28',
  })
  return `<img src="${STATS_BASE}?${qs}" alt="GitHub stats" />`
}

function buildStreakCard(s: BuilderState): string {
  const a = s.addons
  const qs = param({
    user: s.username,
    theme: a.statsTheme,
    hide_border: 'false',
    card_width: '480',
  })
  return `<img src="${STREAK_BASE}/?${qs}" alt="GitHub streak" />`
}

function buildLangsCard(s: BuilderState): string {
  const a = s.addons
  const qs = param({
    username: s.username,
    theme: a.statsTheme,
    layout: 'compact',
    hide_border: 'false',
    card_width: '480',
  })
  return `<img src="${STATS_BASE}/top-langs/?${qs}" alt="Top languages" />`
}

/** Map a stats theme to the closest github-profile-trophy theme. */
function trophyTheme(t: string): string {
  switch (t) {
    case 'dark': return 'darkdimmed'
    case 'radical': return 'radical'
    case 'merko': return 'merko'
    case 'gruvbox': return 'gruvbox'
    case 'tokyonight': return 'tokyonight'
    case 'onedark': return 'onedark'
    case 'cobalt': return 'cobalt'
    case 'synthwave': return 'synthwave'
    case 'highcontrast': return 'highcontrast'
    default: return 'flat'
  }
}

function buildTrophyCard(s: BuilderState): string {
  const a = s.addons
  const qs = param({
    username: s.username,
    theme: trophyTheme(a.statsTheme),
    margin: 'w:8',
    column: '8',
    row: '1',
  })
  return `<img src="${TROPHY_BASE}/?${qs}" alt="Trophies" />`
}

/* ================================================================
 * 5. VISITOR BADGE, SNAKE, CHARTS, QUOTE, SUPPORT
 * ================================================================ */

function buildVisitorBadge(s: BuilderState): string {
  const a = s.addons
  const qs = param({
    label: a.visitorLabel,
    color: a.visitorColor.replace('#', ''),
    style: a.visitorStyle,
    logo: 'github',
  })
  return `<img src="https://komarev.com/ghpvc/?username=${encodeURIComponent(s.username)}&${qs}" alt="Visitor count" />`
}

/**
 * Snake animation — generated by a GitHub Action that commits SVGs to the
 * `output/` folder of the user's profile repo. We use `<picture>` so the
 * dark/light variants swap automatically with the viewer's theme.
 */
function buildSnake(s: BuilderState): string {
  const u = encodeURIComponent(s.username)
  return `<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/${u}/${u}/output/github-snake-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/${u}/${u}/output/github-snake.svg" />
  <img alt="GitHub contribution snake" src="https://raw.githubusercontent.com/${u}/${u}/output/github-snake.svg" />
</picture>`
}

function buildActivityChart(s: BuilderState): string {
  const a = s.addons
  const qs = param({
    username: s.username,
    theme: a.statsTheme,
    hide_border: 'false',
    area: 'true',
  })
  return `<img src="${ACTIVITY_BASE}?${qs}" alt="Activity graph" />`
}

function buildSummaryCard(s: BuilderState): string {
  const a = s.addons
  const qs = param({
    username: s.username,
    theme: a.statsTheme,
  })
  return `<img src="${SUMMARY_BASE}/profile-stats?${qs}" alt="Summary" />`
}

function buildChartCard(s: BuilderState): string {
  const a = s.addons
  const qs = param({
    api_domain: 'wakatime.com',
    theme: a.statsTheme,
  })
  return `<img src="${CHART_BASE}?${qs}" alt="Weekly coding time" />`
}

function buildQuote(s: BuilderState): string {
  const a = s.addons
  const qs = param({
    quote: a.quoteText,
    author: a.quoteAuthor,
    theme: 'dark',
  })
  return `<img src="${QUOTE_BASE}?${qs}" alt="Quote" />`
}

/** Build the support button badges as a space-separated list. */
function buildSupportButtons(s: BuilderState): string {
  const a = s.addons
  const parts: string[] = []
  for (const p of a.supportPlatforms) {
    const badge = supportBadge(p)
    const link = supportLink(s, p)
    if (link) parts.push(`<a href="${link}" target="_blank">${badge}</a>`)
    else parts.push(badge)
  }
  return parts.join(' ')
}

function supportBadge(p: string): string {
  switch (p) {
    case 'ko-fi':
      return `<img src="https://img.shields.io/badge/Ko--fi-F16061?style=flat-square&logo=ko-fi&logoColor=white" alt="Ko-fi" />`
    case 'buymeacoffee':
      return `<img src="https://img.shields.io/badge/Buy_Me_a_Coffee-FFDD00?style=flat-square&logo=buy-me-a-coffee&logoColor=black" alt="Buy Me a Coffee" />`
    case 'patreon':
      return `<img src="https://img.shields.io/badge/Patreon-FF424D?style=flat-square&logo=patreon&logoColor=white" alt="Patreon" />`
    case 'paypal':
      return `<img src="https://img.shields.io/badge/PayPal-00457C?style=flat-square&logo=paypal&logoColor=white" alt="PayPal" />`
    case 'sponsor':
      return `<img src="https://img.shields.io/badge/Sponsor-30363D?style=flat-square&logo=GitHub-Sponsors&logoColor=white" alt="Sponsor" />`
    default:
      return ''
  }
}

function supportLink(s: BuilderState, p: string): string {
  switch (p) {
    case 'sponsor':
      return `https://github.com/sponsors/${encodeURIComponent(s.username)}`
    default:
      return ''
  }
}

/* ================================================================
 * 6. FEATURED PROJECTS
 * ================================================================ */

/**
 * Featured projects — uses the github-readme-stats pin card when the project
 * has a name matching one of the user's repos, otherwise renders a custom
 * table row with stars, language, and description.
 */
function buildFeaturedProjects(s: BuilderState): string {
  const projects = s.projects
  if (!projects.length) return ''
  const cards = projects.map((p) => {
    // If the project URL points at a GitHub repo we can use the pin card API.
    const ghMatch = p.url.match(/github\.com\/([^/]+)\/([^/?#]+)/)
    if (ghMatch && ghMatch[1].toLowerCase() === s.username.toLowerCase()) {
      const repo = ghMatch[2]
      const qs = param({
        username: s.username,
        repo,
        theme: s.addons.statsTheme,
        hide_border: 'false',
      })
      return `<img src="${STATS_BASE}/pin/?${qs}" alt="${escapeMd(p.name)}" />`
    }
    // Fallback — custom table card
    const stars = p.stars > 0 ? ` ⭐ ${p.stars}` : ''
    const lang = p.language ? ` · ${escapeMd(p.language)}` : ''
    const desc = p.description ? `\n<br/><sub>${escapeMd(p.description)}</sub>` : ''
    const link = p.url ? `<a href="${escapeMd(p.url)}" target="_blank"><b>${escapeMd(p.name)}</b></a>` : `<b>${escapeMd(p.name)}</b>`
    return `<table><tr><td>${link}${stars}${lang}${desc}</td></tr></table>`
  })
  return `<h3 align="center">📌 Featured Projects</h3>\n\n${cards.join('\n\n')}`
}

/* ================================================================
 * 7. AI/ML SECTION
 * ================================================================ */

/**
 * AI/ML stack — three layouts:
 *   - 'badges': shields.io badges (default, matches the tech stack)
 *   - 'list':   bulleted list grouped by category
 *   - 'table':  two-column table (name + category)
 *
 * The store's `AiMlLayout` currently exposes 'grid' | 'row' | 'compact' |
 * 'badges'. We map those four values onto the three renderings so the UI
 * stays in sync: 'grid' → list, 'compact' → table, 'badges'/'row' → badges.
 * The comparison is done against a `string` so the function is forward-
 * compatible if 'list'/'table' are added to the store later.
 */
function buildAiMlSection(s: BuilderState): string {
  if (!s.aiMlEnabled || !s.selectedAiMl.length) return ''
  const items = s.selectedAiMl
    .map((name) => getAiMl(name))
    .filter((x): x is NonNullable<typeof x> => Boolean(x))

  if (!items.length) return ''
  const title = `<h3 align="center">🤖 AI/ML Stack</h3>`

  const layout = s.aiMlLayout as string
  const useList = layout === 'list' || layout === 'grid'
  const useTable = layout === 'table' || layout === 'compact'

  if (useList) {
    // Group by category, preserving catalog order.
    const byCat = new Map<string, typeof items>()
    for (const it of items) {
      const arr = byCat.get(it.category) ?? []
      arr.push(it)
      byCat.set(it.category, arr)
    }
    const lines: string[] = [title, '']
    for (const [cat, list] of byCat) {
      lines.push(`**${escapeMd(cat)}**`)
      for (const it of list) {
        lines.push(`- ${escapeMd(it.name)}`)
      }
      lines.push('')
    }
    return lines.join('\n').trimEnd()
  }

  if (useTable) {
    const rows = items
      .map((it) => `| ${escapeMd(it.name)} | ${escapeMd(it.category)} |`)
      .join('\n')
    return `${title}\n\n| Tool | Category |\n| --- | --- |\n${rows}`
  }

  // Default — badges (covers 'badges' and 'row').
  const badges = items.map((it) => `<img src="${aiMlBadgeUrl(it)}" alt="${escapeMd(it.name)}" />`)
  return `${title}\n\n<div align="center">\n${badges.join('\n')}\n</div>`
}

/* ================================================================
 * 8. EXTENDED PROFILE SECTIONS
 * ================================================================ */

/** Format a date range like "2020 – 2023" or "2020 – Present". */
function dateRange(start: string, end: string, current?: boolean): string {
  const s = start.trim()
  const e = current ? 'Present' : end.trim()
  if (s && e) return `${escapeMd(s)} – ${escapeMd(e)}`
  if (s) return escapeMd(s)
  if (e) return escapeMd(e)
  return ''
}

function buildEducationSection(s: BuilderState): string {
  if (!s.educationEnabled || !s.education.length) return ''
  const rows = s.education.map((e) => {
    const head = `**${escapeMd(e.degree || '')}${e.field ? `, ${escapeMd(e.field)}` : ''}**`
    const inst = e.institution ? ` — ${escapeMd(e.institution)}` : ''
    const range = dateRange(e.startDate, e.endDate)
    const rangeLine = range ? ` (${range})` : ''
    const desc = e.description ? `\n  <sub>${escapeMd(e.description)}</sub>` : ''
    return `- ${head}${inst}${rangeLine}${desc}`
  })
  return `<h3 align="center">🎓 Education</h3>\n\n${rows.join('\n')}`
}

function buildCertificationsSection(s: BuilderState): string {
  if (!s.certificationsEnabled || !s.certifications.length) return ''
  const rows = s.certifications.map((c) => {
    const name = c.url
      ? `<a href="${escapeMd(c.url)}" target="_blank"><b>${escapeMd(c.name)}</b></a>`
      : `**${escapeMd(c.name)}**`
    const issuer = c.issuer ? ` — ${escapeMd(c.issuer)}` : ''
    const date = c.date ? ` (${escapeMd(c.date)})` : ''
    const cred = c.credentialId ? `\n  <sub>Credential ID: <code>${escapeMd(c.credentialId)}</code></sub>` : ''
    return `- ${name}${issuer}${date}${cred}`
  })
  return `<h3 align="center">📜 Certifications</h3>\n\n${rows.join('\n')}`
}

function buildExperienceSection(s: BuilderState): string {
  if (!s.experienceEnabled || !s.experience.length) return ''
  const rows = s.experience.map((e) => {
    const role = `**${escapeMd(e.role || '')}**`
    const co = e.company ? ` @ ${escapeMd(e.company)}` : ''
    const range = dateRange(e.startDate, e.endDate, e.current)
    const rangeLine = range ? ` (${range})` : ''
    const desc = e.description ? `\n  <sub>${escapeMd(e.description)}</sub>` : ''
    return `- ${role}${co}${rangeLine}${desc}`
  })
  return `<h3 align="center">💼 Experience</h3>\n\n${rows.join('\n')}`
}

function buildOpenSourceSection(s: BuilderState): string {
  if (!s.openSourceEnabled || !s.openSource.length) return ''
  const rows = s.openSource.map((o) => {
    const name = o.url
      ? `<a href="${escapeMd(o.url)}" target="_blank"><b>${escapeMd(o.name)}</b></a>`
      : `**${escapeMd(o.name)}**`
    const stars = o.stars > 0 ? ` ⭐ ${o.stars}` : ''
    const desc = o.description ? `\n  <sub>${escapeMd(o.description)}</sub>` : ''
    return `- ${name}${stars}${desc}`
  })
  return `<h3 align="center">🔮 Open Source</h3>\n\n${rows.join('\n')}`
}

/** ASCII progress bar for a skill level — e.g. `[████████░░░░░░░░] 50%`. */
function asciiBar(level: 'beginner' | 'intermediate' | 'advanced' | 'expert'): string {
  const map = { beginner: 25, intermediate: 50, advanced: 75, expert: 100 } as const
  const pct = map[level] ?? 25
  const filled = Math.round((pct / 100) * 8)
  const empty = 8 - filled
  return `${'█'.repeat(filled)}${'░'.repeat(empty)}`
}

function buildSkillsSection(s: BuilderState): string {
  if (!s.skillsEnabled || !s.skills.length) return ''
  // Group skills by category for nicer rendering.
  const byCat = new Map<string, typeof s.skills>()
  for (const sk of s.skills) {
    const cat = sk.category || 'Other'
    const arr = byCat.get(cat) ?? []
    arr.push(sk)
    byCat.set(cat, arr)
  }
  const blocks: string[] = [`<h3 align="center">🎯 Skills</h3>`, '']
  for (const [cat, list] of byCat) {
    blocks.push(`**${escapeMd(cat)}**`)
    blocks.push('')
    for (const sk of list) {
      const bar = asciiBar(sk.level)
      const pct = ({ beginner: 25, intermediate: 50, advanced: 75, expert: 100 } as const)[sk.level] ?? 25
      const padName = sk.name.padEnd(18, ' ')
      blocks.push(`<code>${escapeMd(padName)}</code> <code>[${bar}]</code> <sub>${pct}%</sub>`)
    }
    blocks.push('')
  }
  return blocks.join('\n').trimEnd()
}

function buildLanguagesSpokenSection(s: BuilderState): string {
  if (!s.languagesSpokenEnabled || !s.languagesSpoken.length) return ''
  const rows = s.languagesSpoken
    .map((l) => `- ${escapeMd(l.name)} — <sub>${escapeMd(l.level)}</sub>`)
    .join('\n')
  return `<h3 align="center">🌐 Languages</h3>\n\n${rows}`
}

function buildReadingSection(s: BuilderState): string {
  if (!s.readingEnabled || !s.reading.length) return ''
  const icon = { reading: '📖', finished: '✅', want: '🔖' } as const
  const rows = s.reading.map((r) => {
    const title = r.url
      ? `<a href="${escapeMd(r.url)}" target="_blank"><b>${escapeMd(r.title)}</b></a>`
      : `**${escapeMd(r.title)}**`
    const author = r.author ? ` by ${escapeMd(r.author)}` : ''
    const mark = icon[r.status] ? ` ${icon[r.status]}` : ''
    return `- ${title}${author}${mark}`
  })
  return `<h3 align="center">📚 Reading List</h3>\n\n${rows.join('\n')}`
}

/** Goals as a GitHub task list — `- [x]` / `- [ ]`. */
function buildGoalsSection(s: BuilderState): string {
  if (!s.goalsEnabled || !s.goals.length) return ''
  const rows = s.goals.map((g) => `- [${g.done ? 'x' : ' '}] ${escapeMd(g.text)}`)
  return `<h3 align="center">🎯 Goals</h3>\n\n${rows.join('\n')}`
}

function buildFunStatsSection(s: BuilderState): string {
  if (!s.funStatsEnabled || !s.funStats.length) return ''
  const rows = s.funStats.map((f) => {
    const ic = f.icon ? `${f.icon} ` : ''
    return `<td align="center"><b>${escapeMd(f.value)}</b><br/><sub>${ic}${escapeMd(f.label)}</sub></td>`
  })
  return `<h3 align="center">🎲 Fun Stats</h3>\n\n<table><tr>${rows.join('\n')}</tr></table>`
}

function buildGithubHighlightsSection(s: BuilderState): string {
  if (!s.githubHighlightsEnabled || !s.githubHighlights.trim()) return ''
  return `<h3 align="center">✨ GitHub Highlights</h3>\n\n${s.githubHighlights.trim()}`
}

function buildStackDecisionsSection(s: BuilderState): string {
  if (!s.stackDecisionsEnabled || !s.stackDecisions.length) return ''
  const icon = { adopted: '✅', trialing: '🧪', holding: '⏸️', deprecated: '🗑️' } as const
  const rows = s.stackDecisions.map((d) => {
    const mark = icon[d.decision] ?? '•'
    const tech = `**${escapeMd(d.technology)}**`
    const reason = d.reason ? ` — ${escapeMd(d.reason)}` : ''
    return `- ${mark} ${tech}${reason}`
  })
  return `<h3 align="center">🧱 Stack Decisions</h3>\n\n${rows.join('\n')}`
}

function buildCareerSection(s: BuilderState): string {
  if (!s.careerEnabled) return ''
  const c = s.career
  const hasAny = c.currentRole || c.company || c.location || c.openTo || c.yearsExperience > 0 || c.resumeUrl
  if (!hasAny) return ''
  const rows: string[] = []
  if (c.currentRole || c.company) {
    rows.push(`💼 ${escapeMd(c.currentRole)}${c.company ? ` @ ${escapeMd(c.company)}` : ''}`)
  }
  if (c.location) rows.push(`📍 ${escapeMd(c.location)}`)
  if (c.yearsExperience > 0) rows.push(`⏳ ${c.yearsExperience}+ years of experience`)
  if (c.openTo) rows.push(`🚀 Open to ${escapeMd(c.openTo)}`)
  if (c.resumeUrl) rows.push(`📄 [Résumé](${c.resumeUrl})`)
  return `<h3 align="center">👔 Career</h3>\n\n${rows.join('\n')}`
}

/* ================================================================
 * 9. LANGUAGE SWITCHER
 * ================================================================ */

const LANG_META: Record<LanguageCode, { label: string; flag: string }> = {
  en: { label: 'English', flag: '🇬🇧' },
  fr: { label: 'Français', flag: '🇫🇷' },
  es: { label: 'Español', flag: '🇪🇸' },
}

/**
 * Build a language switcher + a per-language bio section.
 *
 * Renders anchor links at the top and a `<details>` block per language with
 * the translated greeting/tagline/bio. Only languages with content are shown.
 */
function buildLanguageSwitcher(s: BuilderState): string {
  const langs = s.languages.filter((l) => {
    const c = s.languageContent[l]
    return c && (c.greeting.trim() || c.tagline.trim() || c.bio.trim())
  })
  if (langs.length < 2) return ''
  const links = langs
    .map((l) => {
      const meta = LANG_META[l]
      return `<a href="#${l}">${meta.flag} ${escapeMd(meta.label)}</a>`
    })
    .join(' · ')

  const blocks: string[] = [`<p align="center">${links}</p>`]
  for (const l of langs) {
    const meta = LANG_META[l]
    const c = s.languageContent[l]
    blocks.push(`<a id="${l}"></a>`)
    blocks.push(`### ${meta.flag} ${escapeMd(meta.label)}`)
    blocks.push('')
    if (c.greeting.trim() || s.username.trim()) {
      blocks.push(`**${escapeMd(c.greeting.trim() || s.greeting)} ${escapeMd(s.username)}** 👋`)
    }
    if (c.tagline.trim()) blocks.push(`*${escapeMd(c.tagline.trim())}*`)
    if (c.tagline2.trim()) blocks.push(`*${escapeMd(c.tagline2.trim())}*`)
    if (c.bio.trim()) blocks.push(escapeMd(c.bio.trim()))
    blocks.push('')
  }
  return blocks.join('\n').trimEnd()
}

/* ================================================================
 * 10. EXTENDED ADD-ONS
 * ================================================================ */

/** Render every enabled extended add-on, separated by horizontal rules. */
function buildExtendedAddons(s: BuilderState): string {
  const enabled = Object.entries(s.extendedAddonsEnabled)
    .filter(([, on]) => on)
    .map(([key]) => key)
    .filter((key) => EXTENDED_ADDONS.some((a) => a.key === key))
  if (!enabled.length) return ''
  const ctx = {
    username: s.username,
    website: s.socials.find((x) => x.id === 'website')?.value,
  }
  const parts = enabled
    .map((key) => renderExtendedAddon(key, ctx))
    .filter((p) => p.trim())
  if (!parts.length) return ''
  return parts.join('\n\n')
}

/* ================================================================
 * 11. CUSTOM CSS
 * ================================================================ */

/**
 * Inject user-authored CSS inside a `<style>` tag.
 *
 * GitHub strips `<style>` tags from rendered markdown, but the HTML export
 * and the in-app preview honour them, so we emit the block unconditionally
 * when the user has provided custom CSS.
 */
function buildCustomCss(s: BuilderState): string {
  if (!s.customCss.trim()) return ''
  return `<style>\n${s.customCss.trim()}\n</style>`
}

/* ================================================================
 * 12. CORE ASSEMBLY
 * ================================================================ */

/**
 * Assemble every enabled section into a single README markdown string.
 *
 * Accepts an optional state override so `generateReadmeForLanguage` can swap
 * the i18n fields without mutating the live store.
 */
function assembleReadme(s: BuilderState): string {
  const a = s.addons
  const blocks: string[] = []

  // --- Banner (full-width header image) ---
  if (a.enabled.banner) {
    const banner = buildBanner(s)
    if (banner) blocks.push(`<div align="center">\n${banner}\n</div>`)
  }

  // --- Header block (typing SVG or greeting + name) ---
  const headerParts: string[] = []
  if (a.enabled.typing) {
    const svg = buildTypingSvg(s)
    if (svg) headerParts.push(svg)
  }
  if (s.greeting.trim() || s.username.trim()) {
    const greet = s.greeting.trim()
    const name = s.username.trim()
    if (greet && name) headerParts.push(`<h1 align="center">${escapeMd(greet)} ${escapeMd(name)} 👋</h1>`)
    else if (name) headerParts.push(`<h1 align="center">${escapeMd(name)} 👋</h1>`)
    else if (greet) headerParts.push(`<h1 align="center">${escapeMd(greet)}</h1>`)
  }
  // Static headlines (shown when typing SVG is OFF, or as a fallback).
  if (!a.enabled.typing) {
    const lines = headlineLines(s)
    if (lines.length) {
      const color = s.headlineColor
      const html = lines
        .map((l) => `<span style="color:${color}">${escapeMd(l)}</span>`)
        .join(' <br/> ')
      headerParts.push(`<h3 align="center">${html}</h3>`)
    }
  }
  if (headerParts.length) {
    blocks.push(`<div align="center">\n${headerParts.join('\n')}\n</div>`)
  }

  // --- Visitor badge ---
  if (a.enabled.visitor) {
    blocks.push(`<div align="center">\n${buildVisitorBadge(s)}\n</div>`)
  }

  // --- Bio ---
  if (s.bio.trim()) {
    blocks.push(`<p align="center">${escapeMd(s.bio.trim())}</p>`)
  }

  // --- About facts ---
  const facts = s.aboutFacts.filter((f) => f.value.trim())
  if (facts.length) {
    const factLines = facts.map(
      (f) => `- ${f.icon} <b>${escapeMd(f.label)}</b> — ${escapeMd(f.value.trim())}`,
    )
    blocks.push(factLines.join('\n'))
  }

  // --- Tech stack ---
  if (s.selectedTech.length) {
    const badges = s.selectedTech
      .map((name) => {
        const t = getTech(name)
        if (!t) return null
        return `<img src="${badgeUrl(t)}" alt="${escapeMd(name)}" />`
      })
      .filter((x): x is string => Boolean(x))

    if (badges.length) {
      const open = s.stackLayout === 'centered' ? `<div align="center">\n` : ''
      const close = s.stackLayout === 'centered' ? `\n</div>` : ''
      const joiner = s.stackLayout === 'row' ? ' ' : '\n'
      blocks.push(`### 🛠️ Tech Stack\n\n${open}${badges.join(joiner)}${close}`)
    }
  }

  // --- AI/ML stack ---
  const aiMl = buildAiMlSection(s)
  if (aiMl) blocks.push(aiMl)

  // --- Stats cards row ---
  const cards: string[] = []
  if (a.enabled.stats) cards.push(buildStatsCard(s))
  if (a.enabled.streak) cards.push(buildStreakCard(s))
  if (a.enabled.langs) cards.push(buildLangsCard(s))
  if (cards.length) {
    const layout = a.statsLayout
    if (layout === 'row') {
      const inner = cards.map((c) => `<td>${c}</td>`).join('\n')
      blocks.push(`<table><tr>\n${inner}\n</tr></table>`)
    } else if (layout === 'column') {
      const inner = cards.map((c) => `<tr><td>${c}</td></tr>`).join('\n')
      blocks.push(`<table>\n${inner}\n</table>`)
    } else {
      // compact
      blocks.push(`<div align="center">\n${cards.join('\n\n')}\n</div>`)
    }
  }

  // --- Trophy ---
  if (a.enabled.trophy) {
    blocks.push(`<div align="center">\n${buildTrophyCard(s)}\n</div>`)
  }

  // --- Activity graph ---
  if (a.enabled.activity) {
    blocks.push(`<div align="center">\n${buildActivityChart(s)}\n</div>`)
  }

  // --- Summary card ---
  if (a.enabled.summary) {
    blocks.push(`<div align="center">\n${buildSummaryCard(s)}\n</div>`)
  }

  // --- Wakatime chart ---
  if (a.enabled.chart) {
    blocks.push(`<div align="center">\n${buildChartCard(s)}\n</div>`)
  }

  // --- Snake animation ---
  if (a.enabled.snake) {
    blocks.push(buildSnake(s))
  }

  // --- Featured projects ---
  const projects = buildFeaturedProjects(s)
  if (projects) blocks.push(projects)

  // --- Social links ---
  const socials = s.socials.filter((x) => x.value.trim())
  if (socials.length) {
    const items = socials
      .map((x) => {
        const p = getSocial(x.id)
        if (!p) return null
        const url = buildSocialUrl(p, x.value.trim())
        const badge = `<img src="${socialBadgeUrl(p)}" alt="${escapeMd(p.name)}" />`
        return url ? `<a href="${url}" target="_blank">${badge}</a>` : badge
      })
      .filter((x): x is string => Boolean(x))
    if (items.length) {
      blocks.push(
        `<h3 align="center">Connect with me</h3>\n<div align="center">\n${items.join('\n')}\n</div>`,
      )
    }
  }

  // --- Quote ---
  if (a.enabled.quote) {
    blocks.push(`<div align="center">\n${buildQuote(s)}\n</div>`)
  }

  // --- Support buttons ---
  if (a.enabled.support) {
    const btns = buildSupportButtons(s)
    if (btns) {
      blocks.push(`<h3 align="center">Support</h3>\n<div align="center">\n${btns}\n</div>`)
    }
  }

  // --- Extended profile sections (in canonical order) ---
  const edu = buildEducationSection(s); if (edu) blocks.push(edu)
  const cert = buildCertificationsSection(s); if (cert) blocks.push(cert)
  const exp = buildExperienceSection(s); if (exp) blocks.push(exp)
  const oss = buildOpenSourceSection(s); if (oss) blocks.push(oss)
  const skills = buildSkillsSection(s); if (skills) blocks.push(skills)
  const langsSpoken = buildLanguagesSpokenSection(s); if (langsSpoken) blocks.push(langsSpoken)
  const reading = buildReadingSection(s); if (reading) blocks.push(reading)
  const goals = buildGoalsSection(s); if (goals) blocks.push(goals)
  const fun = buildFunStatsSection(s); if (fun) blocks.push(fun)
  const gh = buildGithubHighlightsSection(s); if (gh) blocks.push(gh)
  const stack = buildStackDecisionsSection(s); if (stack) blocks.push(stack)
  const career = buildCareerSection(s); if (career) blocks.push(career)

  // --- Language switcher (multi-language bio) ---
  const switcher = buildLanguageSwitcher(s)
  if (switcher) blocks.push(switcher)

  // --- Extended add-ons ---
  const ext = buildExtendedAddons(s)
  if (ext) blocks.push(ext)

  // --- Custom CSS injection ---
  const css = buildCustomCss(s)
  if (css) blocks.push(css)

  return blocks.filter((b) => b.trim()).join('\n\n') + '\n'
}

/* ================================================================
 * 13. PUBLIC ENTRY POINTS
 * ================================================================ */

/** Main entry — returns the full README.md string from the current store. */
export function generateReadme(): string {
  return assembleReadme(useBuilder.getState())
}

/**
 * Generate a README from an arbitrary (possibly partial) builder state.
 *
 * Used by the diff viewer to render historical version snapshots without
 * mutating the live store. Missing fields fall back to the current store
 * values so a partial snapshot still produces a complete README.
 */
export function generateReadmeFromState(state: Partial<BuilderState>): string {
  const current = useBuilder.getState()
  const merged = { ...current, ...state } as BuilderState
  return assembleReadme(merged)
}

/**
 * Generate a README for a specific language.
 *
 * Temporarily swaps the i18n fields (greeting, tagline, tagline2, bio) with
 * the translation stored in `languageContent[lang]`, renders the README, then
 * restores the original state. Non-empty fields are swapped; empty fields are
 * left untouched so the README never shows gaps.
 */
export function generateReadmeForLanguage(lang: LanguageCode): string {
  const original = useBuilder.getState()
  const content = original.languageContent[lang]
  if (!content) return assembleReadme(original)

  // Patch only the non-empty translated fields.
  const patch: Partial<BuilderState> = {}
  if (content.greeting.trim()) patch.greeting = content.greeting
  if (content.tagline.trim()) patch.tagline = content.tagline
  if (content.tagline2.trim()) patch.tagline2 = content.tagline2
  if (content.bio.trim()) patch.bio = content.bio

  // Apply the patch on top of a shallow clone, render, and discard.
  const swapped: BuilderState = { ...original, ...patch }
  return assembleReadme(swapped)
}
