/**
 * Random generator — produces a randomised builder-state patch for the
 * "Surprise me" button.
 *
 * Picks a random mood, 6–10 technologies, 3–5 socials, a handful of addons,
 * plus a generated bio and taglines drawn from curated pools. The returned
 * object is a `Partial<BuilderState>` that callers merge via `loadPreset`.
 */
import type { BuilderState, AboutFact, MoodId, AddonState, BannerConfig } from './builder-store'
import { MOODS } from './builder-store'
import { TECH_CATALOG } from './tech-catalog'
import { SOCIAL_CATALOG } from './social-catalog'

/* ── Tiny RNG helpers ──────────────────────────────────────────── */

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function pickN<T>(arr: readonly T[], n: number): T[] {
  const copy = [...arr]
  const out: T[] = []
  while (out.length < n && copy.length > 0) {
    const idx = Math.floor(Math.random() * copy.length)
    out.push(copy.splice(idx, 1)[0])
  }
  return out
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

/* ── Content pools ─────────────────────────────────────────────── */

const GREETINGS = [
  "Hi 👋, I'm",
  "Hey there, I'm",
  "👋 I'm",
  "Hello, I'm",
  "Hey! I'm",
  "👋 gm, I'm",
  "Player 1 — I'm",
  "🔐 I'm",
]

const TAGLINES = [
  'I build things for the web',
  'Turning coffee into clean code',
  'I make the web feel a little more delightful',
  'Software engineer crafting scalable systems',
  'I turn numbers into decisions',
  'Building delightful dev tools',
  'Shipping pixels and prose',
  'I break things so you do not have to',
  'Designing systems that scale',
  'Open source by day, side projects by night',
]

const TAGLINES_2 = [
  'Turning complex problems into elegant solutions',
  'Learning one commit at a time',
  'Bridging the gap between design and engineering',
  'Automating everything so you do not have to',
  'Models, dashboards, and a lot of caffeine',
  'Composable, permissionless, and verifiable',
  'Pixels perfect on every screen size',
  'Shaders, physics, and juicy game feel',
  'Defense in depth, offense in practice',
  'Always shipping, always learning',
]

const BIOS = [
  'Software engineer who loves clean APIs, fast feedback loops, and good coffee. I build things for the open web and write about what I learn.',
  'I build delightful interfaces with a focus on accessibility, performance, and motion design. Coffee-driven, accessibility advocate, and lifelong learner.',
  'Backend-focused engineer with a passion for distributed systems, clean architecture, and developer experience. I write about what I learn and build open-source tools when I can.',
  'Product designer with an engineering mindset. I prototype in code, ship in Figma, and believe great products come from blurring the line between design and dev.',
  'Platform engineer focused on reliability, automation, and developer productivity. I treat infrastructure as code and incidents as learning opportunities.',
  'Data scientist working at the intersection of ML and product. I build models that ship and dashboards that people actually use.',
  'Mobile engineer building cross-platform apps. Obsessed with smooth 60fps animations and offline-first architecture.',
  'Indie game developer and engine programmer. I love procedural generation, shader art, and the little details that make games feel alive.',
  'Application security engineer with a background in penetration testing. I review code, threat-model systems, and write tools that make secure the easy path.',
  'Smart contract developer building on open protocols. I care about composability, open-source, and making decentralization useful.',
]

const WORKING_ON = [
  'an open-source developer toolkit',
  'a distributed event sourcing engine',
  'a design system for fintech',
  'a campus event platform',
  'a free course on distributed systems',
  'a zero-downtime migration to GitOps',
  'a recommendation system for long-tail content',
  'an offline-first journaling app',
  'a roguelike with procedural dungeons',
  'a static analysis tool for smart contracts',
]

const LEARNING = [
  'distributed systems and Rust',
  'WebGPU and 3D animations',
  'algorithms, system design, and Go',
  'WebGL and generative art',
  'video production and editing',
  'eBPF and observability internals',
  'causal inference and Bayesian methods',
  'SwiftUI and native iOS performance',
  'compute shaders and GPU particle systems',
  'zero-knowledge proofs and zkEVMs',
]

const COLLAB_ON = [
  'web tooling & DX improvements',
  'open-source dev tools',
  'open-source React libraries',
  'student hackathon projects',
  'design systems & component libraries',
  'community open-source projects',
  'infrastructure-as-code tooling',
  'open-source ML tooling',
  'open-source React Native libraries',
  'game jams and open-source engines',
]

const HELP_WITH = [
  'scaling real-time infrastructure',
  'Kubernetes operator patterns',
  'WebGL shaders',
  'internship referrals',
  'SVG animation libraries',
  'conference talk proposals',
  'multi-region failover strategies',
  'feature store design patterns',
  'reducing app startup time',
  'inverse kinematics for character animation',
]

const ASK_ME = [
  'TypeScript, React, and API design',
  'API design, databases, distributed systems',
  'CSS, Framer Motion, accessibility',
  'web dev, student life, hackathons',
  'design systems, Figma plugins, React',
  'dev rel, public speaking, content creation',
  'Kubernetes, Terraform, CI/CD, observability',
  'Python, scikit-learn, statistics, data viz',
  'React Native, Flutter, mobile UX, animations',
  'Unity, Godot, shaders, game design',
]

const PRONOUNS = ['they/them', 'she/her', 'he/him']

const FUN_FACTS = [
  'I debug from a mountaintop on weekends',
  'I once debugged a prod issue from a mountain trail',
  'I have 42 tabs open and know what each one is for',
  'I taught my dog to sit on command (sometimes)',
  'I have 1000+ Figma components and use maybe 12',
  'I have given a talk in 7 countries and counting',
  'My on-call pager has its own pillow',
  'I have a notebook named "final_FINAL_v3.ipynb"',
  'I have tested my app on 14 different Android devices',
  'I have shipped a game in every Ludum Dare since 2019',
  'I found my first bug bounty while procrastinating',
  'I have been rugged exactly once (and learned a lot)',
]

const ACCENT_COLORS = [
  '#1e3a8a', '#0ea5e9', '#06b6d4', '#7c3aed', '#c026d3',
  '#db2777', '#e11d48', '#ea580c', '#d97706', '#65a30d',
  '#059669', '#0d9488',
]

const HEADLINE_COLORS = [
  '#2f81f7', '#a371f7', '#f778ba', '#3fb950', '#e3b341',
  '#ff7b72', '#56d4dd', '#ff9bce', '#79c0ff', '#d2a8ff',
]

/** Build a randomised set of about-facts. */
function randomAboutFacts(): AboutFact[] {
  return [
    { id: 'working', icon: '🔭', label: 'Currently working on', value: pick(WORKING_ON) },
    { id: 'learning', icon: '🌱', label: 'Currently learning', value: pick(LEARNING) },
    { id: 'collab', icon: '👯', label: 'Looking to collaborate on', value: pick(COLLAB_ON) },
    { id: 'help', icon: '🤔', label: 'Looking for help with', value: pick(HELP_WITH) },
    { id: 'ask', icon: '💬', label: 'Ask me about', value: pick(ASK_ME) },
    { id: 'pronouns', icon: '😄', label: 'Pronouns', value: pick(PRONOUNS) },
    { id: 'fun', icon: '⚡', label: 'Fun fact', value: pick(FUN_FACTS) },
    { id: 'portfolio', icon: '📫', label: 'Portfolio', value: '' },
  ]
}

/** Build a randomised addon state, enabling 4–6 widgets. */
function randomAddons(): AddonState {
  const allKeys = Object.keys(DEFAULT_ADDON_ENABLED) as (keyof AddonState['enabled'])[]
  const enabledCount = randInt(4, 6)
  const chosen = new Set(pickN(allKeys, enabledCount))
  return {
    ...DEFAULT_ADDON_BASE,
    enabled: allKeys.reduce(
      (acc, k) => {
        acc[k] = chosen.has(k)
        return acc
      },
      {} as AddonState['enabled'],
    ),
  }
}

/* ── Default addon scaffolding (matches builder-store INITIAL) ─── */

const DEFAULT_ADDON_ENABLED = {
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
} as const

const DEFAULT_ADDON_BASE: Omit<AddonState, 'enabled'> = {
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

/** A random banner config so the banner add-on has something to show. */
function randomBanner(): BannerConfig {
  return {
    title: pick(TAGLINES),
    subtitle: pick(TAGLINES_2),
    fontSize: 28,
    subtitleFontSize: 16,
    fontFamily: pick(['sans', 'serif', 'mono', 'rounded']),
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
    pattern: pick(['none', 'dots', 'grid', 'stripes', 'hex', 'particles', 'waves', 'matrix']) as BannerConfig['pattern'],
    customFontFamily: '',
  }
}

/**
 * Produce a randomised builder-state patch.
 *
 * The caller decides whether to keep the current `username` — this function
 * always generates a fresh random handle so the "surprise" feels complete.
 */
export function generateRandomState(): Partial<BuilderState> {
  const allTech = TECH_CATALOG.flatMap((c) => c.items.map((i) => i.name))
  const techCount = randInt(6, 10)
  const selectedTech = pickN(allTech, techCount)

  const socialCount = randInt(3, 5)
  const chosenSocials = pickN(SOCIAL_CATALOG, socialCount)
  const socials = chosenSocials.map((p) => ({
    id: p.id,
    platform: p.name,
    value: 'octocat',
  }))

  const moodIds = MOODS.map((m) => m.id) as MoodId[]

  return {
    greeting: pick(GREETINGS),
    tagline: pick(TAGLINES),
    tagline2: pick(TAGLINES_2),
    headlineColor: pick(HEADLINE_COLORS),
    accentColor: pick(ACCENT_COLORS),
    bio: pick(BIOS),
    aboutFacts: randomAboutFacts(),
    selectedTech,
    stackLayout: pick(['row', 'column', 'centered'] as const),
    socials,
    addons: randomAddons(),
    mood: pick(moodIds),
    banner: randomBanner(),
  }
}
