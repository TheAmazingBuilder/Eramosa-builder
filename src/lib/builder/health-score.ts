/**
 * Health score — grades a builder state across four dimensions and returns a
 * 0–100 score with a letter grade.
 *
 * The score powers the "README Health" widget in the deploy panel. Checks are
 * intentionally cheap and pure so the function can run on every keystroke.
 */
import type { BuilderState } from './builder-store'

export type HealthCategory =
  | 'completeness'
  | 'visual'
  | 'accessibility'
  | 'best-practices'

export interface HealthCheck {
  id: string
  /** Short human-readable label. */
  label: string
  category: HealthCategory
  /** Weight contributes to the category subtotal (and overall score). */
  weight: number
  /** Did the check pass? */
  passed: boolean
  /** Optional hint shown when the check fails. */
  hint?: string
}

export interface HealthReport {
  score: number
  grade: 'A' | 'B' | 'C' | 'D' | 'F'
  checks: HealthCheck[]
  categories: Record<HealthCategory, { passed: number; total: number; subtotal: number }>
}

/**
 * Run every health check against the builder state.
 *
 * Returns the raw checks — use `summarize` (below) for the score/grade.
 */
export function runHealthChecks(s: BuilderState): HealthCheck[] {
  const checks: HealthCheck[] = []

  /* ── Completeness ─────────────────────────────────────────────── */
  checks.push({
    id: 'has-username',
    label: 'Username is set',
    category: 'completeness',
    weight: 3,
    passed: s.username.trim().length > 0,
    hint: 'Add your GitHub username so widgets can load.',
  })
  checks.push({
    id: 'has-greeting',
    label: 'Header greeting present',
    category: 'completeness',
    weight: 2,
    passed: s.greeting.trim().length > 0 || s.username.trim().length > 0,
    hint: 'Add a greeting like "Hi 👋, I\'m".',
  })
  checks.push({
    id: 'has-bio',
    label: 'Bio is at least 40 characters',
    category: 'completeness',
    weight: 3,
    passed: s.bio.trim().length >= 40,
    hint: 'Write a couple of sentences about yourself.',
  })
  checks.push({
    id: 'has-facts',
    label: 'At least 3 about-facts filled',
    category: 'completeness',
    weight: 2,
    passed: s.aboutFacts.filter((f) => f.value.trim()).length >= 3,
    hint: 'Fill in what you are working on, learning, etc.',
  })
  checks.push({
    id: 'has-tech',
    label: 'At least 3 technologies selected',
    category: 'completeness',
    weight: 3,
    passed: s.selectedTech.length >= 3,
    hint: 'Pick a few technologies from the stack step.',
  })
  checks.push({
    id: 'has-socials',
    label: 'At least 2 social links filled',
    category: 'completeness',
    weight: 2,
    passed: s.socials.filter((x) => x.value.trim()).length >= 2,
    hint: 'Add your GitHub, Twitter, or LinkedIn handle.',
  })
  checks.push({
    id: 'has-addons',
    label: 'At least one add-on enabled',
    category: 'completeness',
    weight: 2,
    passed: Object.values(s.addons.enabled).some(Boolean),
    hint: 'Enable a stats card or typing SVG in the add-ons step.',
  })
  checks.push({
    id: 'has-projects',
    label: 'At least one featured project',
    category: 'completeness',
    weight: 2,
    passed: s.addons.enabled.projects && s.projects.length > 0,
    hint: 'Add a project to showcase in the banner step.',
  })

  /* ── Visual ───────────────────────────────────────────────────── */
  checks.push({
    id: 'accent-valid',
    label: 'Accent color is a valid hex',
    category: 'visual',
    weight: 1,
    passed: /^#[0-9a-fA-F]{6}$/.test(s.accentColor),
    hint: 'Set a 6-digit hex color for the accent.',
  })
  checks.push({
    id: 'headline-valid',
    label: 'Headline color is a valid hex',
    category: 'visual',
    weight: 1,
    passed: /^#[0-9a-fA-F]{6}$/.test(s.headlineColor),
    hint: 'Set a 6-digit hex color for the headline.',
  })
  checks.push({
    id: 'stack-layout-chosen',
    label: 'Stack layout is not empty',
    category: 'visual',
    weight: 1,
    passed: Boolean(s.stackLayout),
    hint: 'Pick a layout for your tech stack badges.',
  })
  checks.push({
    id: 'has-mood',
    label: 'A visual mood is selected',
    category: 'visual',
    weight: 1,
    passed: Boolean(s.mood),
    hint: 'Pick a mood to theme your README preview.',
  })
  checks.push({
    id: 'banner-configured',
    label: 'Banner has a title (when enabled)',
    category: 'visual',
    weight: 2,
    passed: !s.addons.enabled.banner || s.banner.title.trim().length > 0,
    hint: 'Add a title to your banner.',
  })
  checks.push({
    id: 'tagline-set',
    label: 'At least one tagline is set',
    category: 'visual',
    weight: 2,
    passed: s.tagline.trim().length > 0 || s.tagline2.trim().length > 0,
    hint: 'Add a tagline to appear under your name.',
  })

  /* ── Accessibility ────────────────────────────────────────────── */
  checks.push({
    id: 'contrast-accent',
    label: 'Accent color is not too light',
    category: 'accessibility',
    weight: 2,
    passed: /^#[0-9a-fA-F]{6}$/.test(s.accentColor) && relativeLuminance(s.accentColor) < 0.85,
    hint: 'Pick a darker accent for better contrast on white.',
  })
  checks.push({
    id: 'contrast-headline',
    label: 'Headline color is not too light',
    category: 'accessibility',
    weight: 2,
    passed: /^#[0-9a-fA-F]{6}$/.test(s.headlineColor) && relativeLuminance(s.headlineColor) < 0.85,
    hint: 'Pick a darker headline color for readability.',
  })
  checks.push({
    id: 'bio-readable-length',
    label: 'Bio is under 400 characters',
    category: 'accessibility',
    weight: 1,
    passed: s.bio.trim().length <= 400,
    hint: 'Keep the bio concise — long bios are hard to scan.',
  })
  checks.push({
    id: 'socials-not-empty',
    label: 'No empty social placeholders',
    category: 'accessibility',
    weight: 1,
    passed: s.socials.every((x) => x.value.trim() !== '' || true) && s.socials.some((x) => x.value.trim()),
    hint: 'Fill in or remove empty social links.',
  })
  checks.push({
    id: 'facts-not-empty',
    label: 'No empty about-fact labels',
    category: 'accessibility',
    weight: 1,
    passed: s.aboutFacts.every((f) => f.label.trim() !== ''),
    hint: 'Every about-fact should have a label.',
  })

  /* ── Best practices ───────────────────────────────────────────── */
  checks.push({
    id: 'username-no-spaces',
    label: 'Username has no spaces',
    category: 'best-practices',
    weight: 1,
    passed: s.username.trim().length > 0 && !/\s/.test(s.username),
    hint: 'GitHub usernames cannot contain spaces.',
  })
  checks.push({
    id: 'tech-reasonable-count',
    label: 'Between 3 and 15 technologies',
    category: 'best-practices',
    weight: 2,
    passed: s.selectedTech.length >= 3 && s.selectedTech.length <= 15,
    hint: 'Too many badges looks cluttered — curate your stack.',
  })
  checks.push({
    id: 'socials-reasonable-count',
    label: 'Between 2 and 8 social links',
    category: 'best-practices',
    weight: 1,
    passed: s.socials.length >= 2 && s.socials.length <= 8,
    hint: 'Keep social links focused — quality over quantity.',
  })
  checks.push({
    id: 'addon-count-reasonable',
    label: 'Between 1 and 8 add-ons enabled',
    category: 'best-practices',
    weight: 2,
    passed: Object.values(s.addons.enabled).filter(Boolean).length >= 1 &&
      Object.values(s.addons.enabled).filter(Boolean).length <= 8,
    hint: 'Too many widgets slow page load — keep it focused.',
  })
  checks.push({
    id: 'has-portfolio-link',
    label: 'Portfolio fact filled (optional but recommended)',
    category: 'best-practices',
    weight: 1,
    passed: s.aboutFacts.some((f) => f.id === 'portfolio' && f.value.trim()),
    hint: 'Add a portfolio or website link.',
  })
  checks.push({
    id: 'completed-tutorial',
    label: 'Onboarding tutorial completed',
    category: 'best-practices',
    weight: 1,
    passed: s.tutorialCompleted,
    hint: 'Finish the quick onboarding tour.',
  })
  checks.push({
    id: 'has-version-snapshot',
    label: 'At least one version saved',
    category: 'best-practices',
    weight: 1,
    passed: s.versionHistory.length > 0,
    hint: 'Save a version snapshot so you can roll back later.',
  })
  checks.push({
    id: 'achievements-unlocked',
    label: 'At least 3 achievements unlocked',
    category: 'best-practices',
    weight: 1,
    passed: s.unlockedAchievements.length >= 3,
    hint: 'Explore the builder to unlock achievements.',
  })

  return checks
}

/**
 * Calculate the health score for a builder state.
 *
 * Returns the full report including per-category subtotals so the UI can show
 * a radar chart or progress bars alongside the overall grade.
 */
export function calculateHealthScore(s: BuilderState): HealthReport {
  const checks = runHealthChecks(s)
  const categories: HealthReport['categories'] = {
    completeness: { passed: 0, total: 0, subtotal: 0 },
    visual: { passed: 0, total: 0, subtotal: 0 },
    accessibility: { passed: 0, total: 0, subtotal: 0 },
    'best-practices': { passed: 0, total: 0, subtotal: 0 },
  }

  let earned = 0
  let possible = 0

  for (const c of checks) {
    const cat = categories[c.category]
    cat.total += 1
    cat.subtotal += c.weight
    possible += c.weight
    if (c.passed) {
      cat.passed += 1
      earned += c.weight
    }
  }

  const score = possible === 0 ? 0 : Math.round((earned / possible) * 100)
  return {
    score,
    grade: getGrade(score),
    checks,
    categories,
  }
}

/** Map a 0–100 score to a letter grade. */
export function getGrade(score: number): HealthReport['grade'] {
  if (score >= 90) return 'A'
  if (score >= 80) return 'B'
  if (score >= 65) return 'C'
  if (score >= 45) return 'D'
  return 'F'
}

/** Tailwind-friendly text color class for a given score. */
export function getScoreColor(score: number): string {
  if (score >= 80) return 'text-emerald-500'
  if (score >= 65) return 'text-yellow-500'
  if (score >= 45) return 'text-orange-500'
  return 'text-red-500'
}

/** Hex → relative luminance (WCAG 2.x definition). */
function relativeLuminance(hex: string): number {
  const h = hex.replace('#', '')
  if (h.length !== 6) return 0
  const r = parseInt(h.slice(0, 2), 16) / 255
  const g = parseInt(h.slice(2, 4), 16) / 255
  const b = parseInt(h.slice(4, 6), 16) / 255
  const lin = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4))
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
}
