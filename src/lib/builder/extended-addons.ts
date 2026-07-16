/**
 * Extended add-ons catalog — 24 optional widgets grouped into four
 * categories. Each add-on knows how to render itself into a markdown snippet
 * given the current builder context (mostly the username).
 *
 * These differ from the built-in `AddonState` toggles: extended add-ons are
 * opt-in "power user" widgets (coding-platform badges, funding buttons, blog
 * feeds, GitHub deep-stats) that are kept behind a single `extendedAddonsEnabled`
 * master switch in the store.
 */

export type ExtendedAddonCategory =
  | 'GitHub Stats'
  | 'Blog Feeds'
  | 'Funding'
  | 'Coding Platforms'

/** Minimal context an add-on needs to render itself. */
export interface ExtendedAddonContext {
  username: string
  /** Optional site/blog URL for RSS-style feeds. */
  website?: string
  /** Optional list of coding-platform handles. */
  handles?: Record<string, string>
}

export interface ExtendedAddon {
  /** Unique identifier stored in the builder state. */
  key: string
  /** Human-readable name. */
  name: string
  /** One-line description. */
  description: string
  category: ExtendedAddonCategory
  /** Emoji glyph used in the picker UI. */
  icon: string
  /** Render the add-on as a markdown string. */
  render: (ctx: ExtendedAddonContext) => string
}

/** Build a shields.io badge URL helper. */
function badge(label: string, message: string, color: string, logo?: string, logoColor = 'white'): string {
  const params = new URLSearchParams({ style: 'flat-square' })
  if (logo) params.set('logo', logo)
  params.set('logoColor', logoColor)
  return `https://img.shields.io/badge/${encodeURIComponent(label)}-${encodeURIComponent(message)}-${color}?${params.toString()}`
}

function img(url: string, alt: string): string {
  return `<img src="${url}" alt="${alt}" />`
}

export const EXTENDED_ADDONS: ExtendedAddon[] = [
  // ── GitHub Stats ───────────────────────────────────────────────
  {
    key: 'github-traffic',
    name: 'Repo Traffic',
    description: 'Shows views & clones for your most popular repo.',
    category: 'GitHub Stats',
    icon: '📈',
    render: (ctx) =>
      `<div align="center">\n${img(
        `https://img.shields.io/badge/dynamic/json?label=Profile%20Views&query=$&url=https://github.com/${encodeURIComponent(ctx.username)}`,
        'Profile views',
      )}\n</div>`,
  },
  {
    key: 'github-commits',
    name: 'Recent Commits',
    description: 'List your latest commit messages in a compact card.',
    category: 'GitHub Stats',
    icon: '🔧',
    render: (ctx) =>
      `<div align="center">\n${img(
        `https://github-readme-activity-graph.vercel.app/graph?username=${encodeURIComponent(ctx.username)}&theme=github-compact&area=true`,
        'Recent commits activity',
      )}\n</div>`,
  },
  {
    key: 'github-repos',
    name: 'Top Repositories',
    description: 'Pinned-style cards for your most-starred repositories.',
    category: 'GitHub Stats',
    icon: '📦',
    render: (ctx) =>
      `<div align="center">\n${img(
        `https://github-readme-stats.vercel.app/api/pin/?username=${encodeURIComponent(ctx.username)}&theme=dark`,
        'Pinned repository',
      )}\n</div>`,
  },
  {
    key: 'github-followers',
    name: 'Followers Count',
    description: 'A small badge showing your GitHub follower count.',
    category: 'GitHub Stats',
    icon: '👥',
    render: (ctx) =>
      `<div align="center">\n${img(
        `https://img.shields.io/github/followers/${encodeURIComponent(ctx.username)}?label=Followers&style=social`,
        'GitHub followers',
      )}\n</div>`,
  },
  {
    key: 'github-pinned',
    name: 'Pinned Gist',
    description: 'Embed a pinned gist as a syntax-highlighted card.',
    category: 'GitHub Stats',
    icon: '📌',
    render: () =>
      `<div align="center">\n<sub>Replace the gist ID below with your own.</sub>\n<br/>\n<script src="https://gist.github.com/your-id/your-gist-id.js"></script>\n</div>`,
  },
  {
    key: 'github-metrics',
    name: 'Metrics Card',
    description: 'A rich metrics card from lowlighter/metrics.',
    category: 'GitHub Stats',
    icon: '📊',
    render: (ctx) =>
      `<div align="center">\n${img(
        `https://github.com/${encodeURIComponent(ctx.username)}/${encodeURIComponent(ctx.username)}/output/github-metrics.svg`,
        'GitHub metrics',
      )}\n</div>`,
  },

  // ── Blog Feeds ─────────────────────────────────────────────────
  {
    key: 'dev-feed',
    name: 'DEV.to Feed',
    description: 'Your latest DEV.to posts as a styled card.',
    category: 'Blog Feeds',
    icon: '✍️',
    render: (ctx) =>
      `<div align="center">\n${img(
        `https://github-readme-medium-card.vercel.app/?username=${encodeURIComponent(ctx.username)}&layout=compact`,
        'DEV.to feed',
      )}\n</div>`,
  },
  {
    key: 'hashnode-feed',
    name: 'Hashnode Feed',
    description: 'Latest articles from your Hashnode blog.',
    category: 'Blog Feeds',
    icon: '#️⃣',
    render: (ctx) =>
      `<div align="center">\n${img(
        `https://hashnode-blog-card.vercel.app/api/blog-card?username=${encodeURIComponent(ctx.username)}`,
        'Hashnode feed',
      )}\n</div>`,
  },
  {
    key: 'medium-feed',
    name: 'Medium Feed',
    description: 'Recent Medium posts in a card layout.',
    category: 'Blog Feeds',
    icon: '📝',
    render: (ctx) =>
      `<div align="center">\n${img(
        `https://github-readme-medium-card.vercel.app/?username=${encodeURIComponent(ctx.username)}`,
        'Medium feed',
      )}\n</div>`,
  },
  {
    key: 'rss-feed',
    name: 'RSS Feed',
    description: 'Latest posts from any RSS/Atom feed.',
    category: 'Blog Feeds',
    icon: '📡',
    render: (ctx) =>
      `<div align="center">\n<sub>Replace the feed URL below.</sub>\n<br/>\n${img(
        `https://rss2github.vercel.app/api/feed?username=${encodeURIComponent(ctx.username)}&feed_url=https://your-blog.com/rss.xml`,
        'RSS feed',
      )}\n</div>`,
  },
  {
    key: 'wordpress-feed',
    name: 'WordPress Feed',
    description: 'Latest posts from a self-hosted WordPress blog.',
    category: 'Blog Feeds',
    icon: '🗒️',
    render: () =>
      `<div align="center">\n<sub>Add your WordPress RSS URL below.</sub>\n<br/>\n${img(
        `https://rss2github.vercel.app/api/feed?feed_url=https://your-site.com/feed`,
        'WordPress feed',
      )}\n</div>`,
  },

  // ── Funding ────────────────────────────────────────────────────
  {
    key: 'ko-fi',
    name: 'Ko-fi Button',
    description: 'A "Buy me a coffee" style Ko-fi support button.',
    category: 'Funding',
    icon: '☕',
    render: (ctx) =>
      `<div align="center">\n<a href="https://ko-fi.com/${encodeURIComponent(ctx.username)}" target="_blank">${img(
        badge('Ko--fi', 'Support me', 'F16061', 'ko-fi'),
        'Ko-fi',
      )}</a>\n</div>`,
  },
  {
    key: 'buymeacoffee',
    name: 'Buy Me a Coffee',
    description: 'A Buy Me a Coffee support badge.',
    category: 'Funding',
    icon: '🥤',
    render: (ctx) =>
      `<div align="center">\n<a href="https://buymeacoffee.com/${encodeURIComponent(ctx.username)}" target="_blank">${img(
        badge('Buy Me a Coffee', 'Support', 'FFDD00', 'buy-me-a-coffee', 'black'),
        'Buy Me a Coffee',
      )}</a>\n</div>`,
  },
  {
    key: 'patreon',
    name: 'Patreon',
    description: 'Patreon support badge linking to your creator page.',
    category: 'Funding',
    icon: '🎨',
    render: (ctx) =>
      `<div align="center">\n<a href="https://patreon.com/${encodeURIComponent(ctx.username)}" target="_blank">${img(
        badge('Patreon', 'Become a patron', 'FF424D', 'patreon'),
        'Patreon',
      )}</a>\n</div>`,
  },
  {
    key: 'paypal',
    name: 'PayPal',
    description: 'A PayPal donation badge.',
    category: 'Funding',
    icon: '💳',
    render: (ctx) =>
      `<div align="center">\n<a href="https://paypal.me/${encodeURIComponent(ctx.username)}" target="_blank">${img(
        badge('PayPal', 'Donate', '00457C', 'paypal'),
        'PayPal',
      )}</a>\n</div>`,
  },
  {
    key: 'github-sponsors',
    name: 'GitHub Sponsors',
    description: 'Link to your GitHub Sponsors profile.',
    category: 'Funding',
    icon: '❤️',
    render: (ctx) =>
      `<div align="center">\n<a href="https://github.com/sponsors/${encodeURIComponent(ctx.username)}" target="_blank">${img(
        badge('Sponsor', 'on GitHub', 'EA4AAA', 'githubsponsors'),
        'GitHub Sponsors',
      )}</a>\n</div>`,
  },
  {
    key: 'liberapay',
    name: 'Liberapay',
    description: 'Recurring donations via Liberapay.',
    category: 'Funding',
    icon: '🤝',
    render: (ctx) =>
      `<div align="center">\n<a href="https://liberapay.com/${encodeURIComponent(ctx.username)}" target="_blank">${img(
        badge('Liberapay', 'Donate', 'F6C915', 'liberapay', 'black'),
        'Liberapay',
      )}</a>\n</div>`,
  },

  // ── Coding Platforms ───────────────────────────────────────────
  {
    key: 'leetcode',
    name: 'LeetCode',
    description: 'Your LeetCode stats (solved problems, ranking).',
    category: 'Coding Platforms',
    icon: '🧩',
    render: (ctx) =>
      `<div align="center">\n${img(
        `https://leetcard.jacoblin.cool/${encodeURIComponent(ctx.handles?.leetcode || ctx.username)}?theme=dark&font=baloo&ext=contest`,
        'LeetCode stats',
      )}\n</div>`,
  },
  {
    key: 'hackerrank',
    name: 'HackerRank',
    description: 'A badge linking to your HackerRank profile.',
    category: 'Coding Platforms',
    icon: '🟢',
    render: (ctx) =>
      `<div align="center">\n<a href="https://hackerrank.com/${encodeURIComponent(ctx.handles?.hackerrank || ctx.username)}" target="_blank">${img(
        badge('HackerRank', 'Profile', '00EA64', 'hackerrank', 'black'),
        'HackerRank',
      )}</a>\n</div>`,
  },
  {
    key: 'codeforces',
    name: 'Codeforces',
    description: 'Your Codeforces rating badge.',
    category: 'Coding Platforms',
    icon: '⚔️',
    render: (ctx) =>
      `<div align="center">\n${img(
        `https://cp-logo.vercel.app/api/codeforces/${encodeURIComponent(ctx.handles?.codeforces || ctx.username)}`,
        'Codeforces rating',
      )}\n</div>`,
  },
  {
    key: 'kaggle',
    name: 'Kaggle',
    description: 'A Kaggle profile badge with rank.',
    category: 'Coding Platforms',
    icon: '🏆',
    render: (ctx) =>
      `<div align="center">\n<a href="https://kaggle.com/${encodeURIComponent(ctx.handles?.kaggle || ctx.username)}" target="_blank">${img(
        badge('Kaggle', 'Profile', '20BEFF', 'kaggle'),
        'Kaggle',
      )}</a>\n</div>`,
  },
  {
    key: 'hackerearth',
    name: 'HackerEarth',
    description: 'A badge linking to your HackerEarth profile.',
    category: 'Coding Platforms',
    icon: '🌍',
    render: (ctx) =>
      `<div align="center">\n<a href="https://hackerearth.com/@${encodeURIComponent(ctx.handles?.hackerearth || ctx.username)}" target="_blank">${img(
        badge('HackerEarth', 'Profile', '323754', 'hackerearth'),
        'HackerEarth',
      )}</a>\n</div>`,
  },
  {
    key: 'codewars',
    name: 'Codewars',
    description: 'Your Codewars rank and honor badge.',
    category: 'Coding Platforms',
    icon: '🥋',
    render: (ctx) =>
      `<div align="center">\n${img(
        `https://www.codewars.com/users/${encodeURIComponent(ctx.handles?.codewars || ctx.username)}/badges/large`,
        'Codewars badge',
      )}\n</div>`,
  },
]

/** Index for O(1) lookup by key. */
const EXTENDED_INDEX: Record<string, ExtendedAddon> = EXTENDED_ADDONS.reduce(
  (acc, addon) => {
    acc[addon.key] = addon
    return acc
  },
  {} as Record<string, ExtendedAddon>,
)

/** All add-ons in a given category. */
export function getExtendedAddonsByCategory(category: ExtendedAddonCategory): ExtendedAddon[] {
  return EXTENDED_ADDONS.filter((a) => a.category === category)
}

/** Look up an add-on by its key. */
export function getExtendedAddon(key: string): ExtendedAddon | undefined {
  return EXTENDED_INDEX[key]
}

/** All distinct categories in catalog order. */
export function getExtendedAddonCategories(): ExtendedAddonCategory[] {
  const seen = new Set<ExtendedAddonCategory>()
  const out: ExtendedAddonCategory[] = []
  for (const a of EXTENDED_ADDONS) {
    if (!seen.has(a.category)) {
      seen.add(a.category)
      out.push(a.category)
    }
  }
  return out
}

/**
 * Render an add-on by key. Returns an empty string if the key is unknown so
 * callers can safely concatenate output.
 */
export function renderExtendedAddon(key: string, ctx: ExtendedAddonContext): string {
  const addon = EXTENDED_INDEX[key]
  if (!addon) return ''
  return addon.render(ctx)
}
