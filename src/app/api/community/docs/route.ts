/**
 * GET /api/community/docs
 *
 * Self-documenting API descriptor for the Eramosa community endpoints.
 * Returns a JSON object describing every available route, its HTTP methods,
 * parameters, auth requirements, and an example response — so third-party
 * developers can build on top of Eramosa without reading the source.
 *
 * This route is read-only and public (no auth). It is intentionally not
 * cached so newly added endpoints show up immediately during development.
 */
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

/* ── Shared type reference (mirrors `src/lib/builder/supabase-client.ts`) ──
 * Kept as plain data so consumers can introspect the shapes programmatically. */
const TYPES = {
  AuthUser: {
    description: 'A signed-in Eramosa user.',
    shape: {
      id: 'string',
      email: 'string',
      name: 'string | null',
      avatarUrl: 'string | null',
      createdAt: 'string (ISO 8601)',
    },
  },
  CommunityProfile: {
    description: 'A README showcase entry in the community gallery.',
    shape: {
      id: 'string',
      name: 'string',
      username: 'string',
      bio: 'string',
      avatarUrl: 'string | null',
      techs: 'string[]',
      likes: 'number',
      likedByMe: 'boolean',
      authorId: 'string | null',
      createdAt: 'string (ISO 8601)',
    },
  },
  CommunityComment: {
    description: 'A feedback comment posted by a community member.',
    shape: {
      id: 'string',
      author: 'string',
      authorId: 'string | null',
      avatarUrl: 'string | null',
      text: 'string',
      likes: 'number',
      likedByMe: 'boolean',
      createdAt: 'string (ISO 8601)',
    },
  },
  FeatureRequest: {
    description: 'A community feature request with vote counts and status.',
    shape: {
      id: 'string',
      title: 'string',
      description: 'string',
      category: 'string',
      status: "'open' | 'planned' | 'shipped'",
      votes: 'number',
      votedByMe: 'boolean',
      authorId: 'string | null',
      authorName: 'string | null',
      createdAt: 'string (ISO 8601)',
    },
  },
  CommunityEvent: {
    description: 'A community event (hackathon, live review, or workshop).',
    shape: {
      id: 'string',
      emoji: 'string',
      title: 'string',
      description: 'string',
      type: "'hackathon' | 'live-review' | 'workshop'",
      date: 'string (ISO 8601)',
      participants: 'number',
      maxParticipants: 'number | null',
      prize: 'string | null',
      joinedByMe: 'boolean',
      hostName: 'string | null',
    },
  },
}

/** Example responses mirror the exact shapes returned by the live routes. */
const EXAMPLES = {
  profile: {
    id: 'clxk3qz9n0000p9u0v2x4r1q8',
    name: 'Mira Chen',
    username: 'mira-c',
    bio: 'Full-stack engineer building delightful dev tools. Coffee-driven.',
    avatarUrl: 'https://i.pravatar.cc/80?u=mira-c',
    techs: ['TypeScript', 'Next.js', 'Prisma'],
    likes: 342,
    likedByMe: false,
    authorId: 'clxk3qz8m0000p9u0v2x4r1q7',
    createdAt: '2024-10-02T13:45:00.000Z',
  },
  comment: {
    id: 'clxk4a1b20000p9u0v2x4r1q9',
    author: 'Jamie Rivera',
    authorId: null,
    avatarUrl: 'https://i.pravatar.cc/40?img=15',
    text: 'The new banner generator is a game-changer! Saved me hours.',
    likes: 24,
    likedByMe: false,
    createdAt: '2024-10-02T11:45:00.000Z',
  },
  feature: {
    id: 'clxk4f2c30000p9u0v2x4r1qa',
    title: 'Export to PDF',
    description: 'One-click PDF export of the rendered README for offline sharing.',
    category: 'Export',
    status: 'open',
    votes: 47,
    votedByMe: false,
    authorId: null,
    authorName: 'sam-w',
    createdAt: '2024-10-01T09:12:00.000Z',
  },
  event: {
    id: 'clxk4k3d40000p9u0v2x4r1qb',
    emoji: '🏆',
    title: 'Spring README Hackathon',
    description: '48 hours to ship the most creative README. Top 3 win featured spots + swag.',
    type: 'hackathon',
    date: '2024-10-09T17:00:00.000Z',
    participants: 234,
    maxParticipants: 500,
    prize: 'Featured spot + $500',
    joinedByMe: false,
    hostName: 'Eramosa Team',
  },
}

/* ── Endpoint catalogue ─────────────────────────────────────────────────── */

const ENDPOINTS = [
  {
    path: '/api/community/profiles',
    description:
      'List community README profiles (newest first) or submit a new profile to the gallery.',
    methods: {
      GET: {
        summary: 'List the latest profiles.',
        authRequired: false,
        queryParams: [
          { name: 'limit', type: 'number', default: 40, max: 100, description: 'Maximum number of profiles to return.' },
        ],
        response: { profiles: 'CommunityProfile[]' },
        exampleResponse: { profiles: [EXAMPLES.profile] },
      },
      POST: {
        summary: 'Submit a new profile to the gallery.',
        authRequired: true,
        body: {
          name: 'string (required)',
          username: 'string (required, no leading @)',
          bio: 'string (required, ≤ 600 chars)',
          avatarUrl: 'string? (defaults to a generated avatar)',
          techs: 'string[] (≤ 12 entries)',
        },
        response: { profile: 'CommunityProfile' },
        exampleResponse: { profile: EXAMPLES.profile },
        errors: [
          { status: 400, message: 'Name, username, and bio are required.' },
          { status: 401, message: 'Sign in to submit your README.' },
        ],
      },
    },
  },
  {
    path: '/api/community/profiles/{id}/like',
    description: 'Toggle the current user’s like on a profile (idempotent per click).',
    methods: {
      POST: {
        summary: 'Toggle like on a profile.',
        authRequired: true,
        pathParams: [{ name: 'id', type: 'string', description: 'The profile id.' }],
        response: { liked: 'boolean', likes: 'number' },
        exampleResponse: { liked: true, likes: 343 },
        errors: [
          { status: 401, message: 'Sign in to like a profile.' },
          { status: 404, message: 'Profile not found.' },
        ],
      },
    },
  },
  {
    path: '/api/community/comments',
    description: 'List community feedback comments (newest first) or post a new one.',
    methods: {
      GET: {
        summary: 'List the latest comments.',
        authRequired: false,
        queryParams: [
          { name: 'limit', type: 'number', default: 50, max: 200, description: 'Maximum number of comments to return.' },
        ],
        response: { comments: 'CommunityComment[]' },
        exampleResponse: { comments: [EXAMPLES.comment] },
      },
      POST: {
        summary: 'Post a new comment.',
        authRequired: true,
        body: { text: 'string (required, ≤ 1000 chars)' },
        response: { comment: 'CommunityComment' },
        exampleResponse: { comment: EXAMPLES.comment },
        errors: [
          { status: 400, message: 'Comment cannot be empty.' },
          { status: 401, message: 'Sign in to post a comment.' },
        ],
      },
    },
  },
  {
    path: '/api/community/comments/{id}/like',
    description: 'Toggle the current user’s like on a comment.',
    methods: {
      POST: {
        summary: 'Toggle like on a comment.',
        authRequired: true,
        pathParams: [{ name: 'id', type: 'string', description: 'The comment id.' }],
        response: { liked: 'boolean', likes: 'number' },
        exampleResponse: { liked: true, likes: 25 },
        errors: [
          { status: 401, message: 'Sign in to like a comment.' },
          { status: 404, message: 'Comment not found.' },
        ],
      },
    },
  },
  {
    path: '/api/community/features',
    description: 'List feature requests (top-voted first) or create a new one.',
    methods: {
      GET: {
        summary: 'List feature requests, ordered by votes then recency.',
        authRequired: false,
        queryParams: [
          { name: 'limit', type: 'number', default: 50, max: 200, description: 'Maximum number of features to return.' },
        ],
        response: { features: 'FeatureRequest[]' },
        exampleResponse: { features: [EXAMPLES.feature] },
      },
      POST: {
        summary: 'Submit a feature request.',
        authRequired: true,
        body: {
          title: 'string (required, ≤ 140 chars)',
          description: 'string (required, ≤ 1000 chars)',
          category: 'string (default "General")',
        },
        response: { feature: 'FeatureRequest' },
        exampleResponse: { feature: EXAMPLES.feature },
        errors: [
          { status: 400, message: 'Title and description are required.' },
          { status: 401, message: 'Sign in to submit a feature request.' },
        ],
      },
    },
  },
  {
    path: '/api/community/features/{id}/vote',
    description: 'Toggle the current user’s vote on a feature request.',
    methods: {
      POST: {
        summary: 'Toggle vote on a feature request.',
        authRequired: true,
        pathParams: [{ name: 'id', type: 'string', description: 'The feature id.' }],
        response: { voted: 'boolean', votes: 'number' },
        exampleResponse: { voted: true, votes: 48 },
        errors: [
          { status: 401, message: 'Sign in to vote.' },
          { status: 404, message: 'Feature not found.' },
        ],
      },
    },
  },
  {
    path: '/api/community/events',
    description:
      'List upcoming community events (hackathons, live reviews, workshops). ' +
      'Auto-seeds demo events the first time the table is empty.',
    methods: {
      GET: {
        summary: 'List events ordered by start date (ascending).',
        authRequired: false,
        queryParams: [
          { name: 'type', type: 'string', enum: ['hackathon', 'live-review', 'workshop'], description: 'Optional type filter.' },
        ],
        response: { events: 'CommunityEvent[]' },
        exampleResponse: { events: [EXAMPLES.event] },
      },
    },
  },
  {
    path: '/api/community/events/{id}/join',
    description: 'Toggle the current user’s RSVP for an event (enforces capacity).',
    methods: {
      POST: {
        summary: 'Toggle RSVP for an event.',
        authRequired: true,
        pathParams: [{ name: 'id', type: 'string', description: 'The event id.' }],
        response: { joined: 'boolean', participants: 'number' },
        exampleResponse: { joined: true, participants: 235 },
        errors: [
          { status: 401, message: 'Sign in to join an event.' },
          { status: 404, message: 'Event not found.' },
          { status: 409, message: 'Event is full.' },
        ],
      },
    },
  },
  {
    path: '/api/community/newsletter',
    description: 'Subscribe an email address to the Eramosa newsletter. Idempotent.',
    methods: {
      POST: {
        summary: 'Subscribe an email.',
        authRequired: false,
        body: { email: 'string (required, valid email)' },
        response: { ok: 'boolean', alreadySubscribed: 'boolean' },
        exampleResponse: { ok: true, alreadySubscribed: false },
        errors: [{ status: 400, message: 'Please enter a valid email address.' }],
      },
    },
  },
  {
    path: '/api/community/rss',
    description:
      'RSS 2.0 feed of the latest 20 community README profiles. ' +
      'Subscribe in any feed reader. Cached for 5 minutes.',
    methods: {
      GET: {
        summary: 'Fetch the RSS feed.',
        authRequired: false,
        contentType: 'application/rss+xml; charset=utf-8',
        cache: 'public, max-age=300',
        response: 'RSS 2.0 XML document (channel + <item> per profile)',
        exampleResponse:
          '<?xml version="1.0" encoding="UTF-8"?>\n' +
          '<rss version="2.0">\n  <channel>\n    <title>Eramosa Community — Latest READMEs</title>\n' +
          '    <item>\n      <title>mira-c\'s README</title>\n      <description>Full-stack engineer…</description>\n' +
          '      <link>https://github.com/mira-c</link>\n      <guid isPermaLink="true">https://github.com/mira-c</guid>\n' +
          '      <pubDate>Wed, 02 Oct 2024 13:45:00 GMT</pubDate>\n    </item>\n  </channel>\n</rss>',
      },
    },
  },
  {
    path: '/api/community/docs',
    description:
      'This endpoint. Returns a machine-readable description of the whole ' +
      'community API (endpoints, methods, parameters, example responses).',
    methods: {
      GET: {
        summary: 'Fetch the API documentation.',
        authRequired: false,
        contentType: 'application/json',
        response: 'ApiDocumentation (this object)',
      },
    },
  },
]

/* ── Route ──────────────────────────────────────────────────────────────── */

export async function GET() {
  const body = {
    name: 'Eramosa Community API',
    version: '1.0.0',
    description:
      'Public, JSON-over-HTTP endpoints powering the Eramosa community ' +
      'experience — a gallery of GitHub profile READMEs, feedback comments, ' +
      'feature requests, events, a newsletter, and an RSS feed. All routes ' +
      'are relative to the host root and accept/return JSON unless noted.',
    baseUrl: '/api/community',
    authentication: {
      scheme: 'cookie',
      cookieName: 'eramosa_session',
      description:
        'Mutating endpoints require a signed-in user. Sign in via ' +
        'POST /api/auth/login or POST /api/auth/register, which set the ' +
        'eramosa_session cookie. Browsers send it automatically; non-browser ' +
        'clients must forward the cookie manually. Read endpoints (GET) are ' +
        'public — signed-in callers additionally get `likedByMe` / ' +
        '`votedByMe` / `joinedByMe` flags resolved.',
    },
    rateLimiting:
      'No hard rate limit is enforced in the dev sandbox. Be reasonable — ' +
      'prefer polling every few seconds rather than hot-looping.',
    conventions: {
      contentType: 'application/json; charset=utf-8 (except /rss which is XML)',
      timestamps: 'All dates are ISO 8601 strings (UTC).',
      errors: 'Failures return { "error": string } with an appropriate 4xx/5xx status.',
      cors: 'Same-origin by default; the app is served from a single host.',
    },
    endpoints: ENDPOINTS,
    types: TYPES,
    links: {
      self: '/api/community/docs',
      rss: '/api/community/rss',
    },
    generatedAt: new Date().toISOString(),
  }

  return NextResponse.json(body, {
    status: 200,
    headers: {
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
