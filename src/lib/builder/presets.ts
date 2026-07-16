/**
 * Presets — 12 pre-built README templates users can load in one click.
 *
 * Each preset overrides part of the builder state. The preset picker keeps the
 * user's current username when applying a preset, so only the fields listed
 * here are replaced.
 *
 * Templates:
 *   1. Software Engineer   2. Frontend Wizard    3. CS Student
 *   4. Designer-Dev         5. Dev Advocate       6. Minimal
 *   7. DevOps               8. Data Scientist     9. Mobile Dev
 *  10. Game Dev            11. Security          12. Web3
 */
import type { BuilderState, AboutFact } from './builder-store'

export interface Preset {
  id: string
  name: string
  description: string
  emoji: string
  data: Partial<BuilderState>
}

/** Helper to build the standard 8 about-facts quickly. */
function facts(overrides: Partial<Record<AboutFact['id'], string>>): AboutFact[] {
  const base: AboutFact[] = [
    { id: 'working', icon: '🔭', label: 'Currently working on', value: '' },
    { id: 'learning', icon: '🌱', label: 'Currently learning', value: '' },
    { id: 'collab', icon: '👯', label: 'Looking to collaborate on', value: '' },
    { id: 'help', icon: '🤔', label: 'Looking for help with', value: '' },
    { id: 'ask', icon: '💬', label: 'Ask me about', value: '' },
    { id: 'pronouns', icon: '😄', label: 'Pronouns', value: '' },
    { id: 'fun', icon: '⚡', label: 'Fun fact', value: '' },
    { id: 'portfolio', icon: '📫', label: 'Portfolio', value: '' },
  ]
  return base.map((f) => (overrides[f.id] ? { ...f, value: overrides[f.id]! } : f))
}

export const PRESETS: Preset[] = [
  {
    id: 'developer',
    name: 'Software Engineer',
    description: 'Clean, professional README for a backend/full-stack dev.',
    emoji: '💻',
    data: {
      greeting: "Hi 👋, I'm",
      tagline: 'Software Engineer crafting scalable systems',
      tagline2: 'Turning complex problems into elegant solutions',
      bio: 'Backend-focused software engineer with a passion for distributed systems, clean architecture, and developer experience. I write about what I learn and build open-source tools when I can.',
      aboutFacts: facts({
        working: 'a distributed event-sourcing engine',
        learning: 'Rust and systems programming',
        collab: 'open-source dev tools',
        help: 'Kubernetes operator patterns',
        ask: 'API design, databases, distributed systems',
        pronouns: 'they/them',
        fun: 'I once debugged a prod issue from a mountain trail',
      }),
      selectedTech: ['TypeScript', 'Node.js', 'PostgreSQL', 'Docker', 'Kubernetes', 'AWS', 'Go', 'Redis'],
    },
  },
  {
    id: 'frontend',
    name: 'Frontend Wizard',
    description: 'Vibrant, design-focused README for a frontend/UI dev.',
    emoji: '🎨',
    data: {
      greeting: "Hey there, I'm",
      tagline: 'Frontend engineer & UI tinkerer',
      tagline2: 'I make the web feel a little more delightful',
      bio: 'I build delightful interfaces with a focus on accessibility, performance, and motion design. Coffee-driven, accessibility advocate, and lifelong learner.',
      aboutFacts: facts({
        working: 'a design system for fintech',
        learning: 'WebGPU and 3D animations',
        collab: 'open-source React libraries',
        help: 'WebGL shaders',
        ask: 'CSS, Framer Motion, accessibility',
        pronouns: 'she/her',
        fun: 'I have 42 tabs open and know what each one is for',
      }),
      selectedTech: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'Framer Motion', 'Three.js', 'Vite', 'Figma'],
    },
  },
  {
    id: 'student',
    name: 'CS Student',
    description: 'Friendly, learning-focused README for a student.',
    emoji: '🎓',
    data: {
      greeting: "Hello, I'm",
      tagline: 'CS student exploring the web',
      tagline2: 'Learning one commit at a time',
      bio: 'Computer science student passionate about web development and open source. Currently internship-hunting and building side projects to learn new things.',
      aboutFacts: facts({
        working: 'a campus event platform',
        learning: 'algorithms, system design, and Go',
        collab: 'student hackathon projects',
        help: 'internship referrals',
        ask: 'web dev, student life, hackathons',
        pronouns: 'he/him',
        fun: 'I taught my dog to sit on command (sometimes)',
      }),
      selectedTech: ['JavaScript', 'Python', 'React', 'Node.js', 'Git', 'Linux'],
    },
  },
  {
    id: 'designer',
    name: 'Designer-Dev',
    description: 'Creative README for someone who codes + designs.',
    emoji: '✨',
    data: {
      greeting: "👋 I'm",
      tagline: 'Designer who codes · I shape pixels & ship product',
      tagline2: 'Bridging the gap between design and engineering',
      bio: 'Product designer with an engineering mindset. I prototype in code, ship in Figma, and believe great products come from blurring the line between design and dev.',
      aboutFacts: facts({
        working: 'a design tokens pipeline',
        learning: 'WebGL and generative art',
        collab: 'design systems & component libraries',
        help: 'SVG animation libraries',
        ask: 'design systems, Figma plugins, React',
        pronouns: 'they/them',
        fun: 'I have 1000+ Figma components and use maybe 12',
      }),
      selectedTech: ['Figma', 'React', 'TypeScript', 'Tailwind CSS', 'Framer Motion', 'Storybook', 'Next.js'],
    },
  },
  {
    id: 'devadvocate',
    name: 'Dev Advocate',
    description: 'Community-focused README for a dev rel / advocate.',
    emoji: '📢',
    data: {
      greeting: "Hey! I'm",
      tagline: 'Developer Advocate · I make tech accessible',
      tagline2: 'Teaching, building, and breaking things in public',
      bio: 'Developer advocate who loves teaching, writing, and building demos. I speak at conferences, run workshops, and create content that helps developers ship faster.',
      aboutFacts: facts({
        working: 'a free course on distributed systems',
        learning: 'video production and editing',
        collab: 'community open-source projects',
        help: 'conference talk proposals',
        ask: 'dev rel, public speaking, content creation',
        pronouns: 'she/her',
        fun: 'I have given a talk in 7 countries and counting',
      }),
      selectedTech: ['JavaScript', 'TypeScript', 'React', 'Node.js', 'GraphQL', 'Git', 'GitHub Actions'],
    },
  },
  {
    id: 'minimal',
    name: 'Minimal',
    description: 'Bare-bones README — just the essentials.',
    emoji: '⚪',
    data: {
      greeting: '',
      tagline: '',
      tagline2: '',
      bio: '',
      aboutFacts: facts({}),
      selectedTech: [],
    },
  },
  {
    id: 'devops',
    name: 'DevOps',
    description: 'Infrastructure-minded README for platform & SRE folks.',
    emoji: '⚙️',
    data: {
      greeting: "👋 I'm",
      tagline: 'DevOps Engineer · I keep the lights on',
      tagline2: 'Automating everything so you do not have to',
      bio: 'Platform engineer focused on reliability, automation, and developer productivity. I treat infrastructure as code and incidents as learning opportunities.',
      aboutFacts: facts({
        working: 'a zero-downtime migration to GitOps',
        learning: 'eBPF and observability internals',
        collab: 'infrastructure-as-code tooling',
        help: 'multi-region failover strategies',
        ask: 'Kubernetes, Terraform, CI/CD, observability',
        pronouns: 'he/him',
        fun: 'My on-call pager has its own pillow',
      }),
      selectedTech: ['Kubernetes', 'Docker', 'Terraform', 'AWS', 'Prometheus', 'Grafana', 'GitHub Actions', 'Ansible'],
    },
  },
  {
    id: 'datascientist',
    name: 'Data Scientist',
    description: 'Analytics & ML focused README for data folks.',
    emoji: '📊',
    data: {
      greeting: "Hi 👋, I'm",
      tagline: 'Data Scientist · I turn numbers into decisions',
      tagline2: 'Models, dashboards, and a lot of caffeine',
      bio: 'Data scientist working at the intersection of ML and product. I build models that ship and dashboards that people actually use.',
      aboutFacts: facts({
        working: 'a recommendation system for long-tail content',
        learning: 'causal inference and Bayesian methods',
        collab: 'open-source ML tooling',
        help: 'feature store design patterns',
        ask: 'Python, scikit-learn, statistics, data viz',
        pronouns: 'she/her',
        fun: 'I have a notebook named "final_FINAL_v3.ipynb"',
      }),
      selectedTech: ['Python', 'Pandas', 'PyTorch', 'TensorFlow', 'Jupyter', 'PostgreSQL', 'Docker', 'AWS'],
    },
  },
  {
    id: 'mobile',
    name: 'Mobile Dev',
    description: 'Cross-platform README for iOS & Android builders.',
    emoji: '📱',
    data: {
      greeting: "Hey 👋, I'm",
      tagline: 'Mobile Engineer · I ship to pockets worldwide',
      tagline2: 'Pixels perfect on every screen size',
      bio: 'Mobile engineer building cross-platform apps with React Native and Flutter. Obsessed with smooth 60fps animations and offline-first architecture.',
      aboutFacts: facts({
        working: 'an offline-first journaling app',
        learning: 'SwiftUI and native iOS performance',
        collab: 'open-source React Native libraries',
        help: 'reducing app startup time',
        ask: 'React Native, Flutter, mobile UX, animations',
        pronouns: 'they/them',
        fun: 'I have tested my app on 14 different Android devices',
      }),
      selectedTech: ['React', 'React Native', 'TypeScript', 'Swift', 'Kotlin', 'Firebase', 'Xcode'],
    },
  },
  {
    id: 'gamedev',
    name: 'Game Dev',
    description: 'Playful README for game makers and engine tinkerers.',
    emoji: '🎮',
    data: {
      greeting: "Player 1 — I'm",
      tagline: 'Game Developer · I build worlds, one frame at a time',
      tagline2: 'Shaders, physics, and juicy game feel',
      bio: 'Indie game developer and engine programmer. I love procedural generation, shader art, and the little details that make games feel alive.',
      aboutFacts: facts({
        working: 'a roguelike with procedural dungeons',
        learning: 'compute shaders and GPU particle systems',
        collab: 'game jams and open-source engines',
        help: 'inverse kinematics for character animation',
        ask: 'Unity, Godot, shaders, game design',
        pronouns: 'he/him',
        fun: 'I have shipped a game in every Ludum Dare since 2019',
      }),
      selectedTech: ['C++', 'C#', 'Python', 'Unity', 'Godot', 'Blender', 'Linux', 'Git'],
    },
  },
  {
    id: 'security',
    name: 'Security',
    description: 'Security researcher / blue-team / red-team README.',
    emoji: '🔒',
    data: {
      greeting: "🔐 I'm",
      tagline: 'Security Engineer · I break things so you do not have to',
      tagline2: 'Defense in depth, offense in practice',
      bio: 'Application security engineer with a background in penetration testing. I review code, threat-model systems, and write tools that make secure the easy path.',
      aboutFacts: facts({
        working: 'a static analysis tool for smart contracts',
        learning: 'hardware security and side-channel attacks',
        collab: 'open-source security tooling',
        help: 'fuzzing harness design',
        ask: 'AppSec, threat modeling, cryptography',
        pronouns: 'they/them',
        fun: 'I found my first bug bounty while procrastinating',
      }),
      selectedTech: ['Python', 'Go', 'Rust', 'Linux', 'Docker', 'Burp Suite', 'Wireshark', 'Git'],
    },
  },
  {
    id: 'web3',
    name: 'Web3',
    description: 'Decentralized, on-chain README for builders in crypto.',
    emoji: '⛓️',
    data: {
      greeting: "👋 gm, I'm",
      tagline: 'Web3 Developer · I build on open protocols',
      tagline2: 'Composable, permissionless, and verifiable',
      bio: 'Smart contract developer building on Ethereum and L2s. I care about composability, open-source, and making decentralization useful.',
      aboutFacts: facts({
        working: 'a gas-optimized AMM for long-tail assets',
        learning: 'zero-knowledge proofs and zkEVMs',
        collab: 'open-source protocol tooling',
        help: 'formal verification of smart contracts',
        ask: 'Solidity, Foundry, DeFi, governance',
        pronouns: 'he/him',
        fun: 'I have been rugged exactly once (and learned a lot)',
      }),
      selectedTech: ['Solidity', 'TypeScript', 'Rust', 'React', 'Foundry', 'Ethereum', 'IPFS', 'Docker'],
    },
  },
]

/** Look up a preset by id. */
export function getPreset(id: string): Preset | undefined {
  return PRESETS.find((p) => p.id === id)
}

/** Default preset id — used for the "popular" badge. */
export const DEFAULT_PRESET_ID = 'developer'
