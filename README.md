# Eramosa

> The most complete GitHub profile README builder — 20 moods, 12 templates, AI bio generator, 60+ AI/ML tools, live preview, health score, and one-click deploy.

[![Eramosa](https://img.shields.io/badge/Eramosa-1e3a8a?style=for-the-badge&logo=github&logoColor=white)](https://github.com/TheAmazingBuilder)
[![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![License](https://img.shields.io/badge/License-MIT-22c55e?style=for-the-badge)](LICENSE)

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Deployment](#deployment)
- [Security](#security)
- [PWA Support](#pwa-support)
- [Community](#community)
- [License](#license)

---

## Overview

Eramosa is a free, open-source builder for GitHub profile READMEs. It features an 11-step wizard with real-time live preview, 20 mood themes (including 5 gradients), 12 pre-built templates, AI-powered bio generation (GLM/OpenAI/Anthropic), 60+ AI/ML tools, 100+ tech badges, 22 social platforms, 12+ add-on widgets, 20+ extended add-ons, multi-language support, a Word-like custom banner generator, OG card export, shareable URLs, version history, undo/redo, command palette (Cmd+K), 17 achievements, easter eggs, a full community page, health score, diff viewer, social media preview, embed widget, animated SVG patterns, custom font uploader, and PWA support.

---

## Features

### Wizard (11 steps)

1. **Identity** — GitHub username, greeting, taglines, headline color
2. **About** — Bio + 8 drag-and-drop quick facts
3. **Tech Stack** — 100+ technologies across 6 categories with 3 layout options
4. **AI/ML Stack** — 60+ AI/ML tools across 9 categories (Deep Learning, LLM & GenAI, Vector DBs, MLOps, Data, Visualization, Cloud AI, Computer Vision, NLP)
5. **Education** — Degrees + Certifications with editable entries
6. **Experience** — Work history + Skills matrix (Beginner→Expert) + Open source contributions
7. **Personal** — Currently reading, Goals for the year, GitHub highlights, Languages spoken, Fun stats
8. **Career** — Hire me badge, Resume/CV download, Newsletter subscription
9. **Socials** — 22 social platforms with auto-generated badges
10. **Projects** — Featured repos with github-readme-stats pin cards
11. **Add-ons** — 12 core widgets + 20+ extended add-ons

### Creation Tools

- **12 Templates** — Software Engineer, Frontend Wizard, CS Student, Designer-Dev, Dev Advocate, Minimal, DevOps, Data Scientist, Mobile Dev, Game Dev, Security, Web3
- **AI Bio Generator** — 10 tones (Professional, Casual, Funny, Inspirational, Concise, Storytelling, Technical, Humble, Bold, Minimalist)
- **Banner Generator** — Word-like text editor with 12 fonts, 8 text styles, bold/italic/underline/strikethrough, 4 alignment options, 5 text cases, colors, borders, image overlay, 3 animated SVG patterns (particles, waves, matrix), custom font uploader
- **20 Mood Themes** — 15 solid + 5 gradient moods (Aurora, Sunset Glow, Deep Sea, Wildfire, Cotton Candy)
- **Multi-language** — English, French, Spanish with per-language bio + facts

### Utilities

- **Health Score Badge** — Real-time 0-100 score with grade (A-F) and actionable checks
- **Dark/Light Preview Toggle** — See how README renders in GitHub dark/light mode
- **Diff Viewer** — Compare two version snapshots side-by-side with line-level diff
- **Social Media Preview** — Mock previews for Twitter/X, LinkedIn, Discord, Slack
- **Embed Widget** — Generate a JS script to embed your README on any website
- **Share URL** — Encodes entire config in URL hash (no backend)
- **JSON Export/Import** — Backup and restore configurations
- **Version History** — Named snapshots with restore and diff comparison
- **GitHub Import** — Fetch public profile data
- **Live GitHub Sync** — Fetch repos, languages, and stats
- **OG Card Generator** — Export PNG for social sharing
- **QR Code** — Generate QR of profile URL
- **Undo/Redo** — Full history (Ctrl+Z / Ctrl+Shift+Z)
- **Command Palette** — Cmd+K to search all actions
- **17 Achievements** — Unlockable badges
- **Easter Eggs** — Konami code (Matrix mode) + logo clicker
- **Tutorial Overlay** — Transparent spotlight onboarding that moves position
- **README Linter** — Checks for missing alt text, broken links, unclosed tags

### Export Formats

| Format | Description |
|--------|-------------|
| Copy | Markdown to clipboard |
| .md | README.md file (multi-language: README.md + README.fr.md + README.es.md) |
| .html | Standalone index.html with theme toggle + analytics injection + DOMPurify 3.2.4 |
| QR | QR code PNG of profile URL |
| OG Card | PNG image for social sharing |

### Extended Add-ons (20+ widgets)

- **GitHub Stats**: Contribution graph, top contributors, repo languages, commit heatmap, stargazers over time, profile trophy, WakaTime stats
- **Blog Feeds**: Hashnode, YouTube latest, Mastodon, RSS aggregator
- **Funding**: Buy Me a Coffee (card), GitHub Sponsors card, Open Collective, Ko-fi interactive, Patreon tiers
- **Coding Platforms**: Stack Overflow flair, LeetCode stats, CodeWars rank, HackerRank badge, CodinGame profile

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router, Turbopack) |
| Language | TypeScript 5 (strict mode) |
| Styling | Tailwind CSS 4 + shadcn/ui (New York) |
| State | Zustand (persisted to localStorage, excludes API keys) |
| Drag & drop | @dnd-kit |
| Animation | Framer Motion |
| Markdown | react-markdown + remark-gfm + rehype-raw + rehype-sanitize |
| Color | react-colorful |
| Icons | lucide-react |
| Fonts | Inter + JetBrains Mono (next/font) |
| AI | z-ai-web-dev-sdk (GLM) + infrastructure for OpenAI/Anthropic |
| Security | rehype-sanitize, DOMPurify 3.2.4, CSP proxy, rate limiting, zod validation |
| PWA | manifest.json + service worker + icons (192/512/180px) |

---

## Project Structure

```
eramosa/
├── src/
│   ├── app/
│   │   ├── layout.tsx              # Root layout, fonts, ThemeProvider, SW registration
│   │   ├── page.tsx                # Main 3-column layout + wizard
│   │   ├── globals.css             # Design system (dark blue theme)
│   │   ├── proxy.ts                # Security headers (CSP, X-Frame-Options, etc.)
│   │   └── api/
│   │       ├── generate-bio/       # AI bio generation (GLM + zod + rate limit)
│   │       ├── github-sync/        # Live GitHub data sync (validated + rate limited)
│   │       └── ai/                 # 5 AI stub routes (rate limited)
│   ├── components/
│   │   └── builder/
│   │       ├── builder-header.tsx  # Top bar (tools, health score, accent picker)
│   │       ├── builder-footer.tsx  # Minimalist footer (tools, GitHub link)
│   │       ├── wizard-stepper.tsx  # Sidebar nav (11 steps) + mobile stepper
│   │       ├── preview-pane.tsx    # Live preview (GitHub chrome + dark/light toggle)
│   │       ├── deploy-bar.tsx      # Deploy dialog (GitHub Pages + Vercel)
│   │       ├── community-page.tsx  # Full-screen community (gallery, challenges, etc.)
│   │       ├── command-palette.tsx # Cmd+K command palette
│   │       ├── tutorial-overlay.tsx# Transparent spotlight onboarding
│   │       ├── eramosa-logo.tsx    # Custom SVG logo
│   │       ├── sw-register.tsx     # Service worker registration
│   │       ├── diff-viewer-dialog.tsx      # Version comparison
│   │       ├── social-preview-dialog.tsx   # Twitter/LinkedIn/Discord/Slack preview
│   │       ├── embed-widget-dialog.tsx     # JS embed script generator
│   │       ├── banner-generator-dialog.tsx # Word-like banner editor
│   │       ├── mood-picker.tsx     # 20 mood themes
│   │       ├── steps/              # 11 wizard step components
│   │       └── ...                 # 20+ more dialog/utility components
│   └── lib/
│       └── builder/
│           ├── builder-store.ts    # Zustand store (60+ actions, undo/redo, persist)
│           ├── tech-catalog.ts     # 100+ tech badges
│           ├── aiml-catalog.ts     # 60+ AI/ML tools
│           ├── social-catalog.ts   # 22 social platforms
│           ├── markdown-generator.ts # README.md generator
│           ├── html-exporter.ts    # Standalone HTML generator (DOMPurify 3.2.4)
│           ├── banner-generator.ts # SVG banner (animated patterns + custom fonts)
│           ├── share-manager.ts    # URL encode/decode (excludes API keys)
│           ├── random-generator.ts # Random config generator
│           ├── github-importer.ts  # GitHub API client
│           ├── presets.ts          # 12 templates
│           ├── extended-addons.ts  # 20+ widget definitions
│           ├── health-score.ts     # README health score calculator
│           ├── markdown-linter.ts  # Markdown linting
│           ├── ai-service.ts       # AI abstraction layer
│           └── rate-limiter.ts     # In-memory rate limiter
├── public/
│   ├── favicon.svg                 # Custom Eramosa logo
│   ├── icon-192.png                # PWA icon 192x192
│   ├── icon-512.png                # PWA icon 512x512
│   ├── apple-touch-icon.png        # iOS icon 180x180
│   ├── manifest.json               # PWA manifest
│   ├── sw.js                        # Service worker
│   └── robots.txt
├── next.config.ts                  # strictMode: true, ignoreBuildErrors: false
├── package.json
├── tsconfig.json
├── eslint.config.mjs
├── tailwind.config.ts
├── postcss.config.mjs
└── README.md
```

---

## Getting Started

### Prerequisites

- **Node.js 18.17+** (or **Bun 1.1+** for faster installs)
- **Git** for version control
- A **GitHub account** (for deployment)

### Install & run locally

```bash
# 1. Clone the repo
git clone https://github.com/TheAmazingBuilder/eramosa.git
cd eramosa

# 2. Install dependencies
bun install        # recommended — fastest
# or
npm install

# 3. Start the dev server
bun run dev        # or npm run dev
```

Open `http://localhost:3000` — Eramosa is now running.

### Build for production

```bash
bun run build
bun run start
```

---

## Deployment

### Option A — Vercel (recommended)

1. Push your repo to GitHub.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repo.
3. Vercel auto-detects Next.js — just click **Deploy**.
4. You're live on `eramosa-<your-username>.vercel.app`.

### Option B — GitHub Pages

1. Edit `next.config.ts`: change `output: "standalone"` to `output: "export"`.
2. If your repo isn't named `<username>.github.io`, uncomment `basePath` and `assetPrefix`.
3. Build: `bun run build` → generates `out/` directory.
4. Push `out/` contents to a `gh-pages` branch.
5. In repo Settings → Pages, select the `gh-pages` branch.
6. Live at `https://<your-username>.github.io/eramosa/`.

### Option C — Standalone HTML (no repo needed)

1. Open Eramosa, customize your README.
2. Click the **.html** button in the preview header.
3. You get a self-contained `index.html` — drop it anywhere.

---

## Security

Eramosa takes security seriously. The following measures are in place:

| Measure | Description |
|---------|-------------|
| XSS prevention | `escapeMd()` escapes all user input before HTML generation |
| HTML sanitization | `rehype-sanitize` with strict schema in preview pane |
| DOMPurify 3.2.4 | Used in standalone HTML export (CVE-2025-26791 patched) |
| CSP | Content-Security-Policy set via `proxy.ts` |
| Security headers | X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy, COOP, CORP, HSTS |
| Rate limiting | In-memory rate limiter on all API routes (5-20/min per IP) |
| Input validation | Zod schemas on API routes + GitHub username regex validation |
| API key protection | AI config (including API keys) is NOT persisted to localStorage or share URLs |
| Error handling | API routes return generic error messages (no stack traces leaked) |
| Strict mode | `reactStrictMode: true` + `ignoreBuildErrors: false` |
| No secrets in repo | `.gitignore` excludes `.env*`, `*.db`, `*.pem` |

---

## PWA Support

Eramosa is a fully installable PWA:

- `manifest.json` with name, icons, theme color, and display mode
- Service worker (`sw.js`) for offline app shell caching (network-first for navigation, cache-first for assets)
- PWA icons (192x192, 512x512, 180x180 apple-touch-icon)
- `theme-color` meta tag for mobile browser theming
- Installable on Chrome, Edge, Safari (iOS), and Samsung Internet

---

## Community

Eramosa includes a full-screen community page accessible from the header:

- **Gallery** — Browse 12+ community profiles with avatars, tech badges, and likes
- **Feedback** — Post comments and feedback about Eramosa
- **README of the Week** — Vote for the best README and view past winners
- **Stats** — Community-wide stats (READMEs built, exports, likes, comments)
- **Trending Technologies** — Top 10 technologies used by the community
- **Top Contributors** — Leaderboard of the most active contributors
- **Featured Collections** — Curated collections (Minimalist, AI/ML, Creative Banners, etc.)
- **Community Challenges** — Active challenges with rewards
- **Activity Feed** — Real-time community activity
- **Hall of Fame** — Legendary members with achievements
- **Pinned Templates** — Community-created templates

---

## License

MIT — see [LICENSE](LICENSE).

---

<p align="center">Built with care by <a href="https://github.com/TheAmazingBuilder">@TheAmazingBuilder</a> · Open source · MIT licensed</p>
