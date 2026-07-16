/**
 * Builder store — single source of truth for the README wizard.
 *
 * This module defines every type, constant, default, and action used by the
 * builder UI. The store is persisted to localStorage (minus `aiConfig`, which
 * may carry secrets) and supports undo/redo via a module-level history stack.
 *
 * Layout:
 *   1. Types & interfaces
 *   2. Constants (moods, achievements, steps, defaults)
 *   3. Initial state
 *   4. Undo/redo machinery (module-level)
 *   5. The zustand store
 *   6. Reactive history flags store
 *   7. Public helper exports
 */
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { SHAREABLE_KEYS } from './share-manager'

/* ================================================================
 * 1. TYPES & INTERFACES
 * ================================================================ */

export type AboutFactKey =
  | 'working'
  | 'learning'
  | 'collab'
  | 'help'
  | 'ask'
  | 'pronouns'
  | 'fun'
  | 'portfolio'

export interface AboutFact {
  id: AboutFactKey
  icon: string
  label: string
  value: string
}

export interface SocialLink {
  id: string
  platform: string
  value: string
}

export type AddonKey =
  | 'stats'
  | 'streak'
  | 'langs'
  | 'trophy'
  | 'visitor'
  | 'activity'
  | 'snake'
  | 'typing'
  | 'summary'
  | 'chart'
  | 'quote'
  | 'support'
  | 'banner'
  | 'projects'

export interface AddonState {
  enabled: Record<AddonKey, boolean>
  // Stats card theme controls
  statsTheme:
    | 'default' | 'dark' | 'radical' | 'merko' | 'gruvbox'
    | 'tokyonight' | 'onedark' | 'cobalt' | 'synthwave' | 'highcontrast'
  statsShowIcons: boolean
  statsShowCommits: boolean
  statsShowPRs: boolean
  statsShowIssues: boolean
  statsShowContributions: boolean
  statsShowRank: boolean
  statsShowDiscussions: boolean
  statsShowReviews: boolean
  // Layout
  statsLayout: 'row' | 'column' | 'compact'
  // Snake animation
  snakeTheme: 'github-dark' | 'github-light' | 'blue' | 'random'
  // Typing SVG
  typingLines: string[]
  typingColor: string
  // Visitor badge
  visitorStyle: string
  visitorLabel: string
  visitorColor: string
  // Quote
  quoteText: string
  quoteAuthor: string
  // Support buttons
  supportPlatforms: ('ko-fi' | 'buymeacoffee' | 'patreon' | 'paypal' | 'sponsor')[]
}

export interface FeaturedProject {
  id: string
  name: string
  description: string
  url: string
  language: string
  stars: number
}

export type BannerFontFamily =
  | 'sans' | 'serif' | 'mono' | 'rounded'
  | 'georgia' | 'helvetica' | 'times' | 'courier'
  | 'verdana' | 'trebuchet' | 'impact' | 'comic'

export type BannerTextStyle =
  | 'h1' | 'h2' | 'h3' | 'h4' | 'normal' | 'subtitle' | 'quote' | 'code'

export type BannerPattern =
  | 'none'
  | 'dots'
  | 'grid'
  | 'stripes'
  | 'hex'
  // Animated SVG patterns (rendered as <animate>/<animateTransform> nodes).
  | 'particles'
  | 'waves'
  | 'matrix'

export interface BannerConfig {
  title: string
  subtitle: string
  fontSize: number
  subtitleFontSize: number
  fontFamily: BannerFontFamily
  bold: boolean
  italic: boolean
  underline: boolean
  strikethrough: boolean
  align: 'left' | 'center' | 'right' | 'justify'
  textStyle: BannerTextStyle
  textColor: string
  subtitleColor: string
  bgColor: string
  bgOpacity: number
  borderWidth: number
  borderColor: string
  borderRadius: number
  imageUrl: string
  imageOpacity: number
  textCase: 'none' | 'upper' | 'lower' | 'title' | 'sentence'
  letterSpacing: number
  lineHeight: number
  /**
   * Background pattern overlay.
   *
   * The first five values (`none`/`dots`/`grid`/`stripes`/`hex`) are static
   * patterns applied as CSS overlays by the dialog. The remaining three
   * (`particles`/`waves`/`matrix`) are animated SVG patterns baked into the
   * generated banner markup itself so they render in markdown <img> embeds.
   */
  pattern: BannerPattern
  /**
   * Optional custom font family name.
   *
   * When set, this string is used verbatim as the SVG `font-family` value,
   * letting users reference a font they have uploaded via the banner dialog.
   * The font is loaded into the document via the FontFace API; the SVG only
   * references the family name (the actual glyph rendering happens in the
   * browser viewing the README, so the font must be available there too).
   */
  customFontFamily?: string
}

export type LanguageCode = 'en' | 'fr' | 'es'

export interface LanguageContentEntry {
  greeting: string
  tagline: string
  tagline2: string
  bio: string
}

export type LanguageContent = Record<LanguageCode, LanguageContentEntry>

export type MoodId =
  | 'studio'
  | 'cozy'
  | 'cyberpunk'
  | 'ocean'
  | 'sunset'
  | 'forest'
  | 'candy'
  | 'lavender'
  | 'midnight'
  | 'rose-gold'
  | 'mint'
  | 'coral'
  | 'arctic'
  | 'volcano'
  | 'grape'
  | 'neon-lime'
  | 'gradient-aurora'
  | 'gradient-sunset'
  | 'gradient-ocean'
  | 'gradient-fire'
  | 'gradient-cotton-candy'

export interface Mood {
  id: MoodId
  name: string
  /** True for gradient moods (use gradientFrom/gradientTo). */
  isGradient: boolean
  /** Solid mood background. */
  bg?: string
  /** Solid mood surface (cards, panels). */
  surface?: string
  /** Solid mood text color. */
  text?: string
  /** Solid mood accent. */
  accent?: string
  /** Gradient start color (gradient moods only). */
  gradientFrom?: string
  /** Gradient end color (gradient moods only). */
  gradientTo?: string
  /** Decorative emoji for the picker. */
  emoji?: string
}

export interface Achievement {
  id: string
  name: string
  description: string
  icon: string
  /** Returns true when the achievement's condition is met. */
  check: (s: BuilderState) => boolean
}

export interface VersionSnapshot {
  id: string
  label: string
  timestamp: number
  /** Captured shareable state (excludes aiConfig). */
  state: Partial<BuilderState>
}

export interface EducationEntry {
  id: string
  institution: string
  degree: string
  field: string
  startDate: string
  endDate: string
  description: string
}

export interface CertificationEntry {
  id: string
  name: string
  issuer: string
  date: string
  url: string
  credentialId: string
}

export interface ExperienceEntry {
  id: string
  company: string
  role: string
  startDate: string
  endDate: string
  description: string
  current: boolean
}

export interface OpenSourceEntry {
  id: string
  name: string
  description: string
  url: string
  stars: number
}

export interface SkillEntry {
  id: string
  name: string
  level: 'beginner' | 'intermediate' | 'advanced' | 'expert'
  category: string
}

export interface LanguageSpoken {
  id: string
  name: string
  level: 'beginner' | 'intermediate' | 'advanced' | 'native'
}

export interface ReadingEntry {
  id: string
  title: string
  author: string
  status: 'reading' | 'finished' | 'want'
  url: string
}

export interface GoalEntry {
  id: string
  text: string
  done: boolean
}

export interface FunStatEntry {
  id: string
  label: string
  value: string
  icon: string
}

export interface StackDecisionEntry {
  id: string
  technology: string
  decision: 'adopted' | 'trialing' | 'holding' | 'deprecated'
  reason: string
}

export interface CareerConfig {
  currentRole: string
  company: string
  location: string
  openTo: string
  yearsExperience: number
  resumeUrl: string
}

export interface ChangelogEntry {
  id: string
  version: string
  date: string
  changes: string[]
}

export interface AIConfig {
  provider: 'glm' | 'openai' | 'anthropic' | 'custom'
  apiKey: string
  model: string
  baseUrl: string
}

export type AiMlLayout = 'grid' | 'row' | 'compact' | 'badges' | 'list' | 'table'

export interface AnalyticsConfig {
  enabled: boolean
  provider: 'none' | 'plausible' | 'google' | 'umami' | 'fathom'
  trackingId: string
  /** For Plausible: the domain. For Umami: the website ID. */
  domain?: string
  /** Optional custom script source URL (defaults are inferred from provider). */
  scriptSrc?: string
}

export type SeasonalTheme =
  | 'none' | 'spring' | 'summer' | 'autumn' | 'winter'
  | 'halloween' | 'christmas' | 'newyear'

export interface SeasonalThemeConfig {
  enabled: boolean
  theme: SeasonalTheme
  autoDetect: boolean
}

/** Catalog of available seasonal themes — used by the SeasonalPicker dialog. */
export const SEASONAL_THEMES: Array<{
  id: SeasonalTheme
  name: string
  emoji: string
  description: string
  accentColor?: string
  headlineColor?: string
}> = [
  { id: 'none', name: 'None', emoji: '🗓️', description: 'No seasonal accent — use your default palette.' },
  { id: 'spring', name: 'Spring', emoji: '🌸', description: 'Fresh pastels — pink, mint, sky blue.', accentColor: '#f472b6', headlineColor: '#10b981' },
  { id: 'summer', name: 'Summer', emoji: '☀️', description: 'Warm sun-kissed yellows and corals.', accentColor: '#f59e0b', headlineColor: '#ef4444' },
  { id: 'autumn', name: 'Autumn', emoji: '🍂', description: 'Earthy oranges, browns, and deep reds.', accentColor: '#c2410c', headlineColor: '#92400e' },
  { id: 'winter', name: 'Winter', emoji: '❄️', description: 'Cool icy blues and crisp whites.', accentColor: '#0ea5e9', headlineColor: '#6366f1' },
  { id: 'halloween', name: 'Halloween', emoji: '🎃', description: 'Spooky orange + purple.', accentColor: '#f97316', headlineColor: '#7c3aed' },
  { id: 'christmas', name: 'Christmas', emoji: '🎄', description: 'Festive red + green.', accentColor: '#dc2626', headlineColor: '#16a34a' },
  { id: 'newyear', name: 'New Year', emoji: '🎆', description: 'Glitzy gold + midnight blue.', accentColor: '#eab308', headlineColor: '#1e3a8a' },
]

/**
 * The full builder state — every field the UI reads or writes.
 *
 * Data fields are listed first; actions follow. Only data fields are
 * persisted (see `partialize`) and only data fields appear in shareable
 * snapshots (see `snapshotShareable`).
 */
export interface BuilderState {
  // ── Navigation ────────────────────────────────────────────────
  step: number
  visitedSteps: number[]

  // ── Identity ──────────────────────────────────────────────────
  username: string
  greeting: string
  tagline: string
  tagline2: string
  headlineColor: string

  // ── About ─────────────────────────────────────────────────────
  bio: string
  aboutFacts: AboutFact[]

  // ── Stack ─────────────────────────────────────────────────────
  selectedTech: string[]
  stackLayout: 'row' | 'column' | 'centered'

  // ── Socials ───────────────────────────────────────────────────
  socials: SocialLink[]

  // ── Add-ons ───────────────────────────────────────────────────
  addons: AddonState
  accentColor: string

  // ── Featured projects ─────────────────────────────────────────
  projects: FeaturedProject[]

  // ── AI/ML stack ───────────────────────────────────────────────
  selectedAiMl: string[]
  aiMlLayout: AiMlLayout
  aiMlEnabled: boolean

  // ── Extended profile sections ─────────────────────────────────
  education: EducationEntry[]
  educationEnabled: boolean
  certifications: CertificationEntry[]
  certificationsEnabled: boolean
  experience: ExperienceEntry[]
  experienceEnabled: boolean
  openSource: OpenSourceEntry[]
  openSourceEnabled: boolean
  skills: SkillEntry[]
  skillsEnabled: boolean
  languagesSpoken: LanguageSpoken[]
  languagesSpokenEnabled: boolean
  reading: ReadingEntry[]
  readingEnabled: boolean
  goals: GoalEntry[]
  goalsEnabled: boolean
  funStats: FunStatEntry[]
  funStatsEnabled: boolean
  githubHighlights: string
  githubHighlightsEnabled: boolean
  stackDecisions: StackDecisionEntry[]
  stackDecisionsEnabled: boolean
  career: CareerConfig
  careerEnabled: boolean
  extendedAddonsEnabled: Record<string, boolean>

  // ── Styling & preview ─────────────────────────────────────────
  customCss: string
  previewTheme: 'light' | 'dark'
  zoomLevel: number

  // ── Changelog & onboarding ────────────────────────────────────
  changelog: ChangelogEntry[]
  tutorialCompleted: boolean

  // ── AI configuration (NOT persisted, NOT shared) ──────────────
  aiConfig: AIConfig

  // ── Banner ────────────────────────────────────────────────────
  banner: BannerConfig

  // ── i18n ──────────────────────────────────────────────────────
  languages: LanguageCode[]
  languageContent: LanguageContent

  // ── Visual mood ───────────────────────────────────────────────
  mood: MoodId

  // ── Gamification & versioning ─────────────────────────────────
  unlockedAchievements: string[]
  versionHistory: VersionSnapshot[]

  // ── Analytics & seasonal ──────────────────────────────────────
  analytics: AnalyticsConfig
  seasonal: SeasonalThemeConfig

  // ── UI-only ───────────────────────────────────────────────────
  previewOnly: boolean

  // ── Actions: navigation ───────────────────────────────────────
  setStep: (step: number) => void
  next: () => void
  prev: () => void
  set: <K extends keyof BuilderState>(key: K, value: BuilderState[K]) => void

  // ── Actions: about facts ──────────────────────────────────────
  updateAboutFact: (id: AboutFactKey, value: string) => void
  reorderAboutFacts: (from: number, to: number) => void

  // ── Actions: tech stack ───────────────────────────────────────
  toggleTech: (tech: string) => void
  setSelectedTech: (tech: string[]) => void

  // ── Actions: socials ──────────────────────────────────────────
  setSocial: (id: string, value: string) => void
  addSocial: (platform: string) => void
  removeSocial: (id: string) => void

  // ── Actions: add-ons ──────────────────────────────────────────
  toggleAddon: (key: AddonKey) => void
  updateAddon: <K extends keyof AddonState>(key: K, value: AddonState[K]) => void

  // ── Actions: projects ─────────────────────────────────────────
  addProject: (project: FeaturedProject) => void
  removeProject: (id: string) => void

  // ── Actions: AI/ML ────────────────────────────────────────────
  toggleAiMl: (name: string) => void
  setAiMlLayout: (layout: AiMlLayout) => void

  // ── Actions: education ────────────────────────────────────────
  addEducation: (entry: EducationEntry) => void
  updateEducation: (id: string, patch: Partial<EducationEntry>) => void
  removeEducation: (id: string) => void

  // ── Actions: certifications ───────────────────────────────────
  addCertification: (entry: CertificationEntry) => void
  updateCertification: (id: string, patch: Partial<CertificationEntry>) => void
  removeCertification: (id: string) => void

  // ── Actions: experience ───────────────────────────────────────
  addExperience: (entry: ExperienceEntry) => void
  updateExperience: (id: string, patch: Partial<ExperienceEntry>) => void
  removeExperience: (id: string) => void

  // ── Actions: open source ──────────────────────────────────────
  addOpenSource: (entry: OpenSourceEntry) => void
  removeOpenSource: (id: string) => void

  // ── Actions: skills ───────────────────────────────────────────
  addSkill: (entry: SkillEntry) => void
  updateSkill: (id: string, patch: Partial<SkillEntry>) => void
  removeSkill: (id: string) => void

  // ── Actions: languages spoken ─────────────────────────────────
  addLanguageSpoken: (entry: LanguageSpoken) => void
  removeLanguageSpoken: (id: string) => void

  // ── Actions: reading list ─────────────────────────────────────
  addReading: (entry: ReadingEntry) => void
  removeReading: (id: string) => void

  // ── Actions: goals ────────────────────────────────────────────
  addGoal: (text: string) => void
  toggleGoal: (id: string) => void
  removeGoal: (id: string) => void

  // ── Actions: fun stats ────────────────────────────────────────
  addFunStat: (entry: FunStatEntry) => void
  removeFunStat: (id: string) => void

  // ── Actions: stack decisions ──────────────────────────────────
  addStackDecision: (entry: StackDecisionEntry) => void
  removeStackDecision: (id: string) => void

  // ── Actions: github highlights & career ───────────────────────
  updateGithubHighlights: (text: string) => void
  updateCareer: (patch: Partial<CareerConfig>) => void

  // ── Actions: extended add-ons ─────────────────────────────────
  toggleExtendedAddon: (key: string) => void

  // ── Actions: changelog ────────────────────────────────────────
  addChangelogEntry: (entry: ChangelogEntry) => void
  removeChangelogEntry: (id: string) => void

  // ── Actions: AI config ────────────────────────────────────────
  setAIConfig: (patch: Partial<AIConfig>) => void

  // ── Actions: banner ───────────────────────────────────────────
  updateBanner: (patch: Partial<BannerConfig>) => void

  // ── Actions: i18n ─────────────────────────────────────────────
  toggleLanguage: (lang: LanguageCode) => void
  updateLanguageContent: (lang: LanguageCode, patch: Partial<LanguageContentEntry>) => void

  // ── Actions: mood & achievements ──────────────────────────────
  setMood: (mood: MoodId) => void
  unlockAchievement: (id: string) => void

  // ── Actions: version history ──────────────────────────────────
  saveVersion: (label: string) => void
  restoreVersion: (id: string) => void
  deleteVersion: (id: string) => void

  // ── Actions: analytics & seasonal ─────────────────────────────
  setAnalytics: (patch: Partial<AnalyticsConfig>) => void
  setSeasonal: (patch: Partial<SeasonalThemeConfig>) => void

  // ── Actions: lifecycle ────────────────────────────────────────
  reset: () => void
  loadPreset: (preset: Partial<BuilderState>) => void

  // ── Undo / redo ───────────────────────────────────────────────
  undo: () => void
  redo: () => void
  canUndo: () => boolean
  canRedo: () => boolean
}

/* ================================================================
 * 2. CONSTANTS
 * ================================================================ */

/** Total number of wizard steps (0-indexed: 0..10). */
export const TOTAL_STEPS = 11

/** The 21 visual moods — 7 original solid + 9 new solid + 5 gradient. */
export const MOODS: Mood[] = [
  // ── Original solid (7) ───────────────────────────────────────
  { id: 'studio', name: 'Studio', isGradient: false, bg: '#0d1117', surface: '#161b22', text: '#e6edf3', accent: '#2f81f7', emoji: '🎬' },
  { id: 'cozy', name: 'Cozy', isGradient: false, bg: '#2b1d0e', surface: '#3a2a18', text: '#f5e6d3', accent: '#d97706', emoji: '☕' },
  { id: 'cyberpunk', name: 'Cyberpunk', isGradient: false, bg: '#0a0a1a', surface: '#14142b', text: '#f0f0ff', accent: '#ff00aa', emoji: '🌃' },
  { id: 'ocean', name: 'Ocean', isGradient: false, bg: '#0a1929', surface: '#0f2a40', text: '#e0f2fe', accent: '#0ea5e9', emoji: '🌊' },
  { id: 'sunset', name: 'Sunset', isGradient: false, bg: '#2a0f1f', surface: '#3d1830', text: '#ffe4e6', accent: '#f43f5e', emoji: '🌅' },
  { id: 'forest', name: 'Forest', isGradient: false, bg: '#0a1f0e', surface: '#142d1a', text: '#dcfce7', accent: '#22c55e', emoji: '🌲' },
  { id: 'candy', name: 'Candy', isGradient: false, bg: '#fce7f3', surface: '#fbcfe8', text: '#831843', accent: '#ec4899', emoji: '🍬' },
  // ── New solid (9) ────────────────────────────────────────────
  { id: 'lavender', name: 'Lavender', isGradient: false, bg: '#1e1b2e', surface: '#2a2542', text: '#ede9fe', accent: '#a78bfa', emoji: '💜' },
  { id: 'midnight', name: 'Midnight', isGradient: false, bg: '#000000', surface: '#0a0a0a', text: '#fafafa', accent: '#737373', emoji: '🌙' },
  { id: 'rose-gold', name: 'Rose Gold', isGradient: false, bg: '#2a1a17', surface: '#3a2622', text: '#fce7d8', accent: '#e8b4a0', emoji: '🌹' },
  { id: 'mint', name: 'Mint', isGradient: false, bg: '#0a2a23', surface: '#0f3a30', text: '#d1fae5', accent: '#10b981', emoji: '🌿' },
  { id: 'coral', name: 'Coral', isGradient: false, bg: '#2a1410', surface: '#3a1e18', text: '#fee2e2', accent: '#fb7185', emoji: '🪸' },
  { id: 'arctic', name: 'Arctic', isGradient: false, bg: '#f0f9ff', surface: '#e0f2fe', text: '#0c4a6e', accent: '#0284c7', emoji: '❄️' },
  { id: 'volcano', name: 'Volcano', isGradient: false, bg: '#1a0a0a', surface: '#2a0f0f', text: '#fef2f2', accent: '#ef4444', emoji: '🌋' },
  { id: 'grape', name: 'Grape', isGradient: false, bg: '#1a0a2a', surface: '#27113f', text: '#f3e8ff', accent: '#a855f7', emoji: '🍇' },
  { id: 'neon-lime', name: 'Neon Lime', isGradient: false, bg: '#0a1a0a', surface: '#0f2a0f', text: '#ecfccb', accent: '#a3e635', emoji: '⚡' },
  // ── Gradient (5) ─────────────────────────────────────────────
  { id: 'gradient-aurora', name: 'Aurora', isGradient: true, gradientFrom: '#0f2027', gradientTo: '#2c5364', emoji: '🌠' },
  { id: 'gradient-sunset', name: 'Gradient Sunset', isGradient: true, gradientFrom: '#ff512f', gradientTo: '#f09819', emoji: '🌇' },
  { id: 'gradient-ocean', name: 'Gradient Ocean', isGradient: true, gradientFrom: '#2193b0', gradientTo: '#6dd5ed', emoji: '🌊' },
  { id: 'gradient-fire', name: 'Gradient Fire', isGradient: true, gradientFrom: '#f12711', gradientTo: '#f5af19', emoji: '🔥' },
  { id: 'gradient-cotton-candy', name: 'Cotton Candy', isGradient: true, gradientFrom: '#f093fb', gradientTo: '#f5576c', emoji: '🍭' },
]

/** Map mood id → mood object for O(1) lookup. */
export const MOOD_INDEX: Record<MoodId, Mood> = MOODS.reduce(
  (acc, m) => {
    acc[m.id] = m
    return acc
  },
  {} as Record<MoodId, Mood>,
)

/** The 17 achievements users can unlock by exploring the builder. */
export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first-steps', name: 'First Steps', description: 'Visit your first wizard step.', icon: '👣', check: (s) => s.visitedSteps.length > 0 },
  { id: 'identity-set', name: 'Identity', description: 'Set your GitHub username.', icon: '🪪', check: (s) => s.username.trim().length > 0 },
  { id: 'storyteller', name: 'Storyteller', description: 'Write a bio of at least 40 characters.', icon: '📖', check: (s) => s.bio.trim().length >= 40 },
  { id: 'stack-master', name: 'Stack Master', description: 'Select 10 or more technologies.', icon: '🧱', check: (s) => s.selectedTech.length >= 10 },
  { id: 'social-butterfly', name: 'Social Butterfly', description: 'Add 5 or more social links.', icon: '🦋', check: (s) => s.socials.length >= 5 },
  { id: 'addon-explorer', name: 'Add-on Explorer', description: 'Enable 5 or more add-ons.', icon: '🧩', check: (s) => Object.values(s.addons.enabled).filter(Boolean).length >= 5 },
  { id: 'banner-creator', name: 'Banner Creator', description: 'Customize the banner title.', icon: '🖼️', check: (s) => s.banner.title.trim().length > 0 },
  { id: 'polyglot', name: 'Polyglot', description: 'Enable 2 or more languages.', icon: '🌐', check: (s) => s.languages.length >= 2 },
  { id: 'mood-setter', name: 'Mood Setter', description: 'Pick a visual mood.', icon: '🎨', check: (s) => Boolean(s.mood) },
  { id: 'version-saver', name: 'Version Saver', description: 'Save your first version snapshot.', icon: '💾', check: (s) => s.versionHistory.length > 0 },
  { id: 'project-showcase', name: 'Project Showcase', description: 'Add a featured project.', icon: '⭐', check: (s) => s.projects.length > 0 },
  { id: 'educated', name: 'Educated', description: 'Add an education entry.', icon: '🎓', check: (s) => s.education.length > 0 },
  { id: 'certified', name: 'Certified', description: 'Add a certification.', icon: '📜', check: (s) => s.certifications.length > 0 },
  { id: 'experienced', name: 'Experienced', description: 'Add a work experience entry.', icon: '💼', check: (s) => s.experience.length > 0 },
  { id: 'open-sourcerer', name: 'Open Sourcerer', description: 'Add an open-source contribution.', icon: '🔮', check: (s) => s.openSource.length > 0 },
  { id: 'skillful', name: 'Skillful', description: 'Add 5 or more skills.', icon: '🎯', check: (s) => s.skills.length >= 5 },
  { id: 'bookworm', name: 'Bookworm', description: 'Add a reading list entry.', icon: '📚', check: (s) => s.reading.length > 0 },
]

/* ── Default about-facts ───────────────────────────────────────── */
const DEFAULT_ABOUT_FACTS: AboutFact[] = [
  { id: 'working', icon: '🔭', label: 'Currently working on', value: 'an open-source developer toolkit' },
  { id: 'learning', icon: '🌱', label: 'Currently learning', value: 'distributed systems and Rust' },
  { id: 'collab', icon: '👯', label: 'Looking to collaborate on', value: 'web tooling & DX improvements' },
  { id: 'help', icon: '🤔', label: 'Looking for help with', value: 'scaling real-time infrastructure' },
  { id: 'ask', icon: '💬', label: 'Ask me about', value: 'TypeScript, React, and API design' },
  { id: 'pronouns', icon: '😄', label: 'Pronouns', value: 'they/them' },
  { id: 'fun', icon: '⚡', label: 'Fun fact', value: 'I debug from a mountaintop on weekends' },
  { id: 'portfolio', icon: '📫', label: 'Portfolio', value: '' },
]

/* ── Default add-ons ───────────────────────────────────────────── */
const DEFAULT_ADDONS: AddonState = {
  enabled: {
    stats: true,
    streak: false,
    langs: true,
    trophy: false,
    visitor: true,
    activity: false,
    snake: false,
    typing: true,
    summary: false,
    chart: false,
    quote: false,
    support: false,
    banner: false,
    projects: false,
  },
  statsTheme: 'dark',
  statsShowIcons: true,
  statsShowCommits: true,
  statsShowPRs: true,
  statsShowIssues: true,
  statsShowContributions: true,
  statsShowRank: true,
  statsShowDiscussions: false,
  statsShowReviews: false,
  statsLayout: 'row',
  snakeTheme: 'github-dark',
  typingLines: ['Turning coffee into clean code', 'Building delightful dev tools'],
  typingColor: '#2f81f7',
  visitorStyle: 'flat',
  visitorLabel: 'VISITORS',
  visitorColor: '#1e3a8a',
  quoteText: 'Simplicity is the soul of efficiency.',
  quoteAuthor: 'Austin Freeman',
  supportPlatforms: ['sponsor'],
}

/* ── Default banner ────────────────────────────────────────────── */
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

/* ── Default language content ──────────────────────────────────── */
const DEFAULT_LANGUAGE_CONTENT: LanguageContent = {
  en: {
    greeting: "Hi 👋, I'm",
    tagline: 'I build things for the web',
    tagline2: 'Turning coffee into clean, tested code',
    bio: 'Software engineer who loves clean APIs, fast feedback loops, and good coffee. I build things for the open web and write about what I learn.',
  },
  fr: { greeting: '', tagline: '', tagline2: '', bio: '' },
  es: { greeting: '', tagline: '', tagline2: '', bio: '' },
}

/* ── Default career ────────────────────────────────────────────── */
const DEFAULT_CAREER: CareerConfig = {
  currentRole: '',
  company: '',
  location: '',
  openTo: '',
  yearsExperience: 0,
  resumeUrl: '',
}

/* ================================================================
 * 3. INITIAL STATE
 * ================================================================ */

/** A unique id generator that works in browsers and Node. */
function uid(prefix = 'id'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

const INITIAL: Omit<
  BuilderState,
  | 'setStep' | 'next' | 'prev' | 'set' | 'updateAboutFact' | 'reorderAboutFacts'
  | 'toggleTech' | 'setSelectedTech' | 'setSocial' | 'addSocial' | 'removeSocial'
  | 'toggleAddon' | 'updateAddon' | 'addProject' | 'removeProject' | 'toggleAiMl'
  | 'setAiMlLayout' | 'addEducation' | 'updateEducation' | 'removeEducation'
  | 'addCertification' | 'updateCertification' | 'removeCertification'
  | 'addExperience' | 'updateExperience' | 'removeExperience' | 'addOpenSource'
  | 'removeOpenSource' | 'addSkill' | 'updateSkill' | 'removeSkill'
  | 'addLanguageSpoken' | 'removeLanguageSpoken' | 'addReading' | 'removeReading'
  | 'addGoal' | 'toggleGoal' | 'removeGoal' | 'addFunStat' | 'removeFunStat'
  | 'addStackDecision' | 'removeStackDecision' | 'updateGithubHighlights'
  | 'updateCareer' | 'toggleExtendedAddon' | 'addChangelogEntry'
  | 'removeChangelogEntry' | 'setAIConfig' | 'updateBanner' | 'toggleLanguage'
  | 'updateLanguageContent' | 'setMood' | 'unlockAchievement' | 'saveVersion'
  | 'restoreVersion' | 'deleteVersion' | 'setAnalytics' | 'setSeasonal'
  | 'reset' | 'loadPreset' | 'undo' | 'redo' | 'canUndo' | 'canRedo'
> = {
  step: 0,
  visitedSteps: [0],

  username: 'octocat',
  greeting: "Hi 👋, I'm",
  tagline: 'I build things for the web',
  tagline2: 'Turning coffee into clean, tested code',
  headlineColor: '#2f81f7',

  bio: 'Software engineer who loves clean APIs, fast feedback loops, and good coffee. I build things for the open web and write about what I learn.',
  aboutFacts: DEFAULT_ABOUT_FACTS,

  selectedTech: ['TypeScript', 'React', 'Next.js', 'Node.js', 'Tailwind CSS', 'Python'],
  stackLayout: 'centered',

  socials: [
    { id: 'github', platform: 'GitHub', value: 'octocat' },
    { id: 'twitter', platform: 'Twitter / X', value: 'octocat' },
    { id: 'linkedin', platform: 'LinkedIn', value: 'octocat' },
  ],

  addons: DEFAULT_ADDONS,
  accentColor: '#1e3a8a',

  projects: [],

  selectedAiMl: [],
  aiMlLayout: 'badges',
  aiMlEnabled: false,

  education: [],
  educationEnabled: false,
  certifications: [],
  certificationsEnabled: false,
  experience: [],
  experienceEnabled: false,
  openSource: [],
  openSourceEnabled: false,
  skills: [],
  skillsEnabled: false,
  languagesSpoken: [],
  languagesSpokenEnabled: false,
  reading: [],
  readingEnabled: false,
  goals: [],
  goalsEnabled: false,
  funStats: [],
  funStatsEnabled: false,
  githubHighlights: '',
  githubHighlightsEnabled: false,
  stackDecisions: [],
  stackDecisionsEnabled: false,
  career: DEFAULT_CAREER,
  careerEnabled: false,
  extendedAddonsEnabled: {},

  customCss: '',
  previewTheme: 'light',
  zoomLevel: 100,

  changelog: [],
  tutorialCompleted: false,

  aiConfig: {
    provider: 'glm',
    apiKey: '',
    model: '',
    baseUrl: '',
  },

  banner: DEFAULT_BANNER,

  languages: ['en'],
  languageContent: DEFAULT_LANGUAGE_CONTENT,

  mood: 'studio',

  unlockedAchievements: [],
  versionHistory: [],

  analytics: { enabled: false, provider: 'none', trackingId: '' },
  seasonal: { enabled: false, theme: 'none', autoDetect: true },

  previewOnly: false,
}

/* ================================================================
 * 4. UNDO / REDO MACHINERY
 * ================================================================
 *
 * History is kept at module level (not in the store) so it never gets
 * persisted and never triggers re-renders on its own. A tiny separate
 * zustand store (`useHistoryFlags`) exposes reactive `canUndo`/`canRedo`
 * booleans that the UI subscribes to.
 */

const MAX_HISTORY = 50
/** Rapid edits within this window are coalesced into a single undo step. */
const COALESCE_MS = 600

const _past: Partial<BuilderState>[] = []
let _future: Partial<BuilderState>[] = []
let _lastCommitTime = 0

interface HistoryFlags {
  canUndo: boolean
  canRedo: boolean
}

export const useHistoryFlags = create<HistoryFlags>(() => ({
  canUndo: false,
  canRedo: false,
}))

function syncHistoryFlags(): void {
  useHistoryFlags.setState({
    canUndo: _past.length > 0,
    canRedo: _future.length > 0,
  })
}

/**
 * Capture a shareable snapshot of the current state and push it onto the
 * undo stack. Called by every mutating action BEFORE the mutation is applied.
 *
 * Rapid successive calls (within `COALESCE_MS`) are coalesced so typing a
 * word produces a single undo step rather than one per keystroke.
 */
function _commit(state: BuilderState): void {
  const now = Date.now()
  const snap = snapshotShareable(state)

  const coalesce = now - _lastCommitTime < COALESCE_MS && _past.length > 0
  if (!coalesce) {
    _past.push(snap)
    if (_past.length > MAX_HISTORY) _past.shift()
  }
  _lastCommitTime = now
  _future = []
  syncHistoryFlags()
}

/** Reset history — called on `reset()` and when restoring a version. */
function clearHistory(): void {
  _past.length = 0
  _future = []
  _lastCommitTime = 0
  syncHistoryFlags()
}

/* ================================================================
 * 5. SNAPSHOT HELPER
 * ================================================================
 */

/**
 * Extract a shareable snapshot from a full builder state.
 *
 * Includes every data field EXCEPT `aiConfig` (which may carry an API key).
 * Action functions are excluded automatically because they are not listed in
 * `SHAREABLE_KEYS`.
 */
export function snapshotShareable(state: Partial<BuilderState>): Partial<BuilderState> {
  const out: Record<string, unknown> = {}
  for (const key of SHAREABLE_KEYS) {
    if (key in state) {
      out[key] = state[key as keyof BuilderState]
    }
  }
  return out as Partial<BuilderState>
}

/* ================================================================
 * 6. THE STORE
 * ================================================================ */

export const useBuilder = create<BuilderState>()(
  persist(
    (set, get) => ({
      ...INITIAL,

      // ── Navigation ──────────────────────────────────────────────
      setStep: (step) => {
        const clamped = Math.max(0, Math.min(TOTAL_STEPS - 1, step))
        set((s) => ({
          step: clamped,
          visitedSteps: s.visitedSteps.includes(clamped)
            ? s.visitedSteps
            : [...s.visitedSteps, clamped],
        }))
      },
      next: () => {
        set((s) => {
          const clamped = Math.min(TOTAL_STEPS - 1, s.step + 1)
          return {
            step: clamped,
            visitedSteps: s.visitedSteps.includes(clamped)
              ? s.visitedSteps
              : [...s.visitedSteps, clamped],
          }
        })
      },
      prev: () => {
        set((s) => {
          const clamped = Math.max(0, s.step - 1)
          return {
            step: clamped,
            visitedSteps: s.visitedSteps.includes(clamped)
              ? s.visitedSteps
              : [...s.visitedSteps, clamped],
          }
        })
      },

      set: (key, value) => {
        _commit(get())
        set({ [key]: value } as Partial<BuilderState>)
      },

      // ── About facts ─────────────────────────────────────────────
      updateAboutFact: (id, value) => {
        _commit(get())
        set((s) => ({
          aboutFacts: s.aboutFacts.map((f) => (f.id === id ? { ...f, value } : f)),
        }))
      },
      reorderAboutFacts: (from, to) => {
        _commit(get())
        set((s) => {
          const next = [...s.aboutFacts]
          const [moved] = next.splice(from, 1)
          next.splice(to, 0, moved)
          return { aboutFacts: next }
        })
      },

      // ── Tech stack ──────────────────────────────────────────────
      toggleTech: (tech) => {
        _commit(get())
        set((s) => ({
          selectedTech: s.selectedTech.includes(tech)
            ? s.selectedTech.filter((t) => t !== tech)
            : [...s.selectedTech, tech],
        }))
      },
      setSelectedTech: (tech) => {
        _commit(get())
        set({ selectedTech: tech })
      },

      // ── Socials ─────────────────────────────────────────────────
      setSocial: (id, value) => {
        _commit(get())
        set((s) => ({
          socials: s.socials.map((x) => (x.id === id ? { ...x, value } : x)),
        }))
      },
      addSocial: (platform) => {
        _commit(get())
        set((s) => {
          if (s.socials.some((x) => x.platform === platform)) return s
          const id = platform.toLowerCase().replace(/\s+/g, '-')
          return { socials: [...s.socials, { id, platform, value: '' }] }
        })
      },
      removeSocial: (id) => {
        _commit(get())
        set((s) => ({ socials: s.socials.filter((x) => x.id !== id) }))
      },

      // ── Add-ons ─────────────────────────────────────────────────
      toggleAddon: (key) => {
        _commit(get())
        set((s) => ({
          addons: {
            ...s.addons,
            enabled: { ...s.addons.enabled, [key]: !s.addons.enabled[key] },
          },
        }))
      },
      updateAddon: (key, value) => {
        _commit(get())
        set((s) => ({ addons: { ...s.addons, [key]: value } }))
      },

      // ── Projects ────────────────────────────────────────────────
      addProject: (project) => {
        _commit(get())
        set((s) => ({ projects: [...s.projects, project] }))
      },
      removeProject: (id) => {
        _commit(get())
        set((s) => ({ projects: s.projects.filter((p) => p.id !== id) }))
      },

      // ── AI/ML ───────────────────────────────────────────────────
      toggleAiMl: (name) => {
        _commit(get())
        set((s) => ({
          selectedAiMl: s.selectedAiMl.includes(name)
            ? s.selectedAiMl.filter((n) => n !== name)
            : [...s.selectedAiMl, name],
        }))
      },
      setAiMlLayout: (layout) => {
        _commit(get())
        set({ aiMlLayout: layout })
      },

      // ── Education ───────────────────────────────────────────────
      addEducation: (entry) => {
        _commit(get())
        set((s) => ({ education: [...s.education, entry] }))
      },
      updateEducation: (id, patch) => {
        _commit(get())
        set((s) => ({
          education: s.education.map((e) => (e.id === id ? { ...e, ...patch } : e)),
        }))
      },
      removeEducation: (id) => {
        _commit(get())
        set((s) => ({ education: s.education.filter((e) => e.id !== id) }))
      },

      // ── Certifications ──────────────────────────────────────────
      addCertification: (entry) => {
        _commit(get())
        set((s) => ({ certifications: [...s.certifications, entry] }))
      },
      updateCertification: (id, patch) => {
        _commit(get())
        set((s) => ({
          certifications: s.certifications.map((c) => (c.id === id ? { ...c, ...patch } : c)),
        }))
      },
      removeCertification: (id) => {
        _commit(get())
        set((s) => ({ certifications: s.certifications.filter((c) => c.id !== id) }))
      },

      // ── Experience ──────────────────────────────────────────────
      addExperience: (entry) => {
        _commit(get())
        set((s) => ({ experience: [...s.experience, entry] }))
      },
      updateExperience: (id, patch) => {
        _commit(get())
        set((s) => ({
          experience: s.experience.map((e) => (e.id === id ? { ...e, ...patch } : e)),
        }))
      },
      removeExperience: (id) => {
        _commit(get())
        set((s) => ({ experience: s.experience.filter((e) => e.id !== id) }))
      },

      // ── Open source ─────────────────────────────────────────────
      addOpenSource: (entry) => {
        _commit(get())
        set((s) => ({ openSource: [...s.openSource, entry] }))
      },
      removeOpenSource: (id) => {
        _commit(get())
        set((s) => ({ openSource: s.openSource.filter((e) => e.id !== id) }))
      },

      // ── Skills ──────────────────────────────────────────────────
      addSkill: (entry) => {
        _commit(get())
        set((s) => ({ skills: [...s.skills, entry] }))
      },
      updateSkill: (id, patch) => {
        _commit(get())
        set((s) => ({
          skills: s.skills.map((sk) => (sk.id === id ? { ...sk, ...patch } : sk)),
        }))
      },
      removeSkill: (id) => {
        _commit(get())
        set((s) => ({ skills: s.skills.filter((sk) => sk.id !== id) }))
      },

      // ── Languages spoken ────────────────────────────────────────
      addLanguageSpoken: (entry) => {
        _commit(get())
        set((s) => ({ languagesSpoken: [...s.languagesSpoken, entry] }))
      },
      removeLanguageSpoken: (id) => {
        _commit(get())
        set((s) => ({ languagesSpoken: s.languagesSpoken.filter((l) => l.id !== id) }))
      },

      // ── Reading list ────────────────────────────────────────────
      addReading: (entry) => {
        _commit(get())
        set((s) => ({ reading: [...s.reading, entry] }))
      },
      removeReading: (id) => {
        _commit(get())
        set((s) => ({ reading: s.reading.filter((r) => r.id !== id) }))
      },

      // ── Goals ───────────────────────────────────────────────────
      addGoal: (text) => {
        _commit(get())
        set((s) => ({ goals: [...s.goals, { id: uid('goal'), text, done: false }] }))
      },
      toggleGoal: (id) => {
        _commit(get())
        set((s) => ({
          goals: s.goals.map((g) => (g.id === id ? { ...g, done: !g.done } : g)),
        }))
      },
      removeGoal: (id) => {
        _commit(get())
        set((s) => ({ goals: s.goals.filter((g) => g.id !== id) }))
      },

      // ── Fun stats ───────────────────────────────────────────────
      addFunStat: (entry) => {
        _commit(get())
        set((s) => ({ funStats: [...s.funStats, entry] }))
      },
      removeFunStat: (id) => {
        _commit(get())
        set((s) => ({ funStats: s.funStats.filter((f) => f.id !== id) }))
      },

      // ── Stack decisions ─────────────────────────────────────────
      addStackDecision: (entry) => {
        _commit(get())
        set((s) => ({ stackDecisions: [...s.stackDecisions, entry] }))
      },
      removeStackDecision: (id) => {
        _commit(get())
        set((s) => ({ stackDecisions: s.stackDecisions.filter((d) => d.id !== id) }))
      },

      // ── GitHub highlights & career ──────────────────────────────
      updateGithubHighlights: (text) => {
        _commit(get())
        set({ githubHighlights: text })
      },
      updateCareer: (patch) => {
        _commit(get())
        set((s) => ({ career: { ...s.career, ...patch } }))
      },

      // ── Extended add-ons ────────────────────────────────────────
      toggleExtendedAddon: (key) => {
        _commit(get())
        set((s) => ({
          extendedAddonsEnabled: {
            ...s.extendedAddonsEnabled,
            [key]: !s.extendedAddonsEnabled[key],
          },
        }))
      },

      // ── Changelog ───────────────────────────────────────────────
      addChangelogEntry: (entry) => {
        _commit(get())
        set((s) => ({ changelog: [...s.changelog, entry] }))
      },
      removeChangelogEntry: (id) => {
        _commit(get())
        set((s) => ({ changelog: s.changelog.filter((c) => c.id !== id) }))
      },

      // ── AI config (NOT persisted, but still tracked for undo) ───
      setAIConfig: (patch) => {
        _commit(get())
        set((s) => ({ aiConfig: { ...s.aiConfig, ...patch } }))
      },

      // ── Banner ──────────────────────────────────────────────────
      updateBanner: (patch) => {
        _commit(get())
        set((s) => ({ banner: { ...s.banner, ...patch } }))
      },

      // ── i18n ────────────────────────────────────────────────────
      toggleLanguage: (lang) => {
        _commit(get())
        set((s) => ({
          languages: s.languages.includes(lang)
            ? s.languages.filter((l) => l !== lang)
            : [...s.languages, lang],
        }))
      },
      updateLanguageContent: (lang, patch) => {
        _commit(get())
        set((s) => ({
          languageContent: {
            ...s.languageContent,
            [lang]: { ...s.languageContent[lang], ...patch },
          },
        }))
      },

      // ── Mood & achievements ─────────────────────────────────────
      setMood: (mood) => {
        _commit(get())
        set({ mood })
      },
      unlockAchievement: (id) => {
        // Achievements are append-only and do not participate in undo —
        // unlocking is an idempotent side-effect of exploration.
        set((s) => ({
          unlockedAchievements: s.unlockedAchievements.includes(id)
            ? s.unlockedAchievements
            : [...s.unlockedAchievements, id],
        }))
      },

      // ── Version history ─────────────────────────────────────────
      saveVersion: (label) => {
        const snapshot = snapshotShareable(get())
        const entry: VersionSnapshot = {
          id: uid('ver'),
          label: label || `Version ${get().versionHistory.length + 1}`,
          timestamp: Date.now(),
          state: snapshot,
        }
        set((s) => ({ versionHistory: [...s.versionHistory, entry] }))
      },
      restoreVersion: (id) => {
        const entry = get().versionHistory.find((v) => v.id === id)
        if (!entry) return
        // Restoring replaces data state but keeps actions and aiConfig.
        _commit(get())
        clearHistory()
        set((s) => ({ ...entry.state, aiConfig: s.aiConfig }))
      },
      deleteVersion: (id) => {
        set((s) => ({ versionHistory: s.versionHistory.filter((v) => v.id !== id) }))
      },

      // ── Analytics & seasonal ────────────────────────────────────
      setAnalytics: (patch) => {
        _commit(get())
        set((s) => ({ analytics: { ...s.analytics, ...patch } }))
      },
      setSeasonal: (patch) => {
        _commit(get())
        set((s) => ({ seasonal: { ...s.seasonal, ...patch } }))
      },

      // ── Lifecycle ───────────────────────────────────────────────
      reset: () => {
        _commit(get())
        clearHistory()
        set({ ...INITIAL, step: 0, visitedSteps: [0] })
      },
      loadPreset: (preset) => {
        _commit(get())
        set({ ...preset })
      },

      // ── Undo / redo ─────────────────────────────────────────────
      undo: () => {
        if (_past.length === 0) return
        const current = snapshotShareable(get())
        _future = [..._future, current]
        const prev = _past.pop()!
        // Keep aiConfig from the current state — undo never touches secrets.
        const currentAi = get().aiConfig
        set({ ...prev, aiConfig: currentAi })
        syncHistoryFlags()
      },
      redo: () => {
        if (_future.length === 0) return
        const current = snapshotShareable(get())
        _past.push(current)
        if (_past.length > MAX_HISTORY) _past.shift()
        const next = _future.pop()!
        const currentAi = get().aiConfig
        set({ ...next, aiConfig: currentAi })
        syncHistoryFlags()
      },
      canUndo: () => _past.length > 0,
      canRedo: () => _future.length > 0,
    }),
    {
      name: 'eramosa-v2',
      version: 2,
      // Persist every shareable data field EXCEPT aiConfig (which may carry an
      // API key). Action functions are excluded because they are not data.
      partialize: (s) => {
        const out: Record<string, unknown> = {}
        for (const key of SHAREABLE_KEYS) {
          if (key in s) out[key] = s[key as keyof BuilderState]
        }
        return out as Partial<BuilderState>
      },
      // Merge persisted data over the INITIAL defaults so new fields added in
      // future versions get their default values automatically.
      merge: (persisted, current) => {
        const data = (persisted ?? {}) as Partial<BuilderState>
        const merged = { ...current, ...data } as BuilderState
        // Deep-merge the banner so newly-added fields (pattern, customFontFamily)
        // fall back to their defaults when loading state persisted by an older
        // version of the store.
        if (data.banner) {
          merged.banner = { ...current.banner, ...data.banner }
        }
        return merged
      },
    },
  ),
)

/* ================================================================
 * 7. PUBLIC HELPER EXPORTS
 * ================================================================ */

/** Look up a mood by id. */
export function getMood(id: MoodId): Mood {
  return MOOD_INDEX[id] ?? MOODS[0]
}

/** Look up an achievement by id. */
export function getAchievement(id: string): Achievement | undefined {
  return ACHIEVEMENTS.find((a) => a.id === id)
}

/**
 * Scan the current state and unlock any achievements whose condition is met.
 *
 * Returns the list of newly unlocked achievement ids (empty if none). The
 * caller can use this to show a toast for each new unlock.
 */
export function checkAchievements(): string[] {
  const s = useBuilder.getState()
  const newly: string[] = []
  for (const a of ACHIEVEMENTS) {
    if (!s.unlockedAchievements.includes(a.id) && a.check(s)) {
      newly.push(a.id)
    }
  }
  if (newly.length > 0) {
    useBuilder.setState((st) => ({
      unlockedAchievements: [...st.unlockedAchievements, ...newly],
    }))
  }
  return newly
}

/** Generate a unique id with an optional prefix (exported for components). */
export { uid }
