/**
 * GET /api/github-sync?username=octocat
 *
 * Fetches a GitHub user's public profile, top repositories, and aggregate
 * language breakdown from the GitHub REST API, then returns a single
 * structured JSON payload the builder can use to pre-fill the form.
 *
 * Defenses:
 *   - Rate limited to 10 requests/minute per IP (rate-limiter.ts `githubSync`).
 *   - Username validated against GitHub's naming rules (alphanumeric +
 *     hyphens, 1–39 chars, no leading/trailing/consecutive hyphens).
 *   - GitHub API errors are mapped to clean status codes (404/403/502).
 *   - Unexpected errors return a generic message — never `err.message`.
 */
import { NextRequest, NextResponse } from 'next/server'
import { checkFeature } from '@/lib/builder/rate-limiter'

/**
 * GitHub username rules (per GitHub docs):
 *   - 1–39 characters
 *   - Alphanumeric and hyphens only
 *   - Cannot start or end with a hyphen
 *   - Cannot contain consecutive hyphens
 *
 * The regex below encodes all four rules in a single anchored pattern.
 */
const USERNAME_RE = /^(?=.{1,39}$)[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/

const GITHUB_API = 'https://api.github.com'

/** Standard headers for the GitHub REST API (v2 version pin, JSON accept). */
const GITHUB_HEADERS: HeadersInit = {
  Accept: 'application/vnd.github+json',
  'X-GitHub-Api-Version': '2022-11-28',
  'User-Agent': 'eramosa-readme-builder',
}

/** Extract the client IP from the request, falling back to "unknown". */
function getClientIp(req: NextRequest): string {
  const xff = req.headers.get('x-forwarded-for')
  if (xff) {
    const first = xff.split(',')[0]?.trim()
    if (first) return first
  }
  return req.headers.get('x-real-ip') ?? 'unknown'
}

/* ── Response shape ────────────────────────────────────────────────── */

interface TopRepo {
  name: string
  full_name: string
  html_url: string
  description: string | null
  language: string | null
  stargazers_count: number
  forks_count: number
  topics: string[]
  updated_at: string
}

interface GitHubSyncResponse {
  username: string
  profile: {
    login: string
    name: string | null
    bio: string | null
    blog: string | null
    location: string | null
    company: string | null
    twitter_username: string | null
    html_url: string
    avatar_url: string
    followers: number
    following: number
    public_repos: number
    public_gists: number
    created_at: string
  }
  topRepos: TopRepo[]
  languages: Record<string, number>
}

/* ── Helper fetchers ───────────────────────────────────────────────── */

async function fetchProfile(username: string): Promise<Response> {
  return fetch(`${GITHUB_API}/users/${encodeURIComponent(username)}`, {
    headers: GITHUB_HEADERS,
    // Always hit the network — this data changes constantly.
    cache: 'no-store',
  })
}

async function fetchTopRepos(username: string): Promise<Response> {
  const qs = new URLSearchParams({
    sort: 'stars',
    direction: 'desc',
    per_page: '5',
  })
  return fetch(
    `${GITHUB_API}/users/${encodeURIComponent(username)}/repos?${qs}`,
    { headers: GITHUB_HEADERS, cache: 'no-store' },
  )
}

async function fetchRepoLanguages(languagesUrl: string): Promise<Record<string, number>> {
  const res = await fetch(languagesUrl, { headers: GITHUB_HEADERS, cache: 'no-store' })
  if (!res.ok) return {}
  try {
    return (await res.json()) as Record<string, number>
  } catch {
    return {}
  }
}

/* ── Handler ───────────────────────────────────────────────────────── */

export async function GET(req: NextRequest) {
  // 1. Rate-limit check — 10 requests/minute per IP.
  const ip = getClientIp(req)
  const rl = checkFeature('githubSync', ip)
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Too many requests. Please try again shortly.' },
      {
        status: 429,
        headers: {
          'Retry-After': String(Math.max(1, Math.ceil((rl.resetAt - Date.now()) / 1000))),
          'X-RateLimit-Remaining': String(rl.remaining),
          'X-RateLimit-Reset': String(rl.resetAt),
        },
      },
    )
  }

  // 2. Pull + validate the username.
  const username = req.nextUrl.searchParams.get('username')?.trim() ?? ''
  if (!username) {
    return NextResponse.json(
      { error: 'Missing "username" query parameter.' },
      { status: 400 },
    )
  }
  if (!USERNAME_RE.test(username)) {
    return NextResponse.json(
      { error: 'Invalid username. GitHub usernames are 1–39 chars, alphanumeric + hyphens.' },
      { status: 400 },
    )
  }

  // 3. Fetch profile + top repos in parallel.
  let profileRes: Response
  let reposRes: Response
  try {
    [profileRes, reposRes] = await Promise.all([
      fetchProfile(username),
      fetchTopRepos(username),
    ])
  } catch (err) {
    console.error('[github-sync] network error:', err)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    )
  }

  // 4. Translate GitHub API errors to clean status codes.
  if (profileRes.status === 404) {
    return NextResponse.json(
      { error: `GitHub user "${username}" was not found.` },
      { status: 404 },
    )
  }
  if (profileRes.status === 403 || reposRes.status === 403) {
    return NextResponse.json(
      { error: 'GitHub API rate limit exceeded. Please try again later.' },
      { status: 429 },
    )
  }
  if (!profileRes.ok) {
    console.error('[github-sync] profile fetch failed:', profileRes.status)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    )
  }

  let profile: GitHubSyncResponse['profile']
  let rawRepos: unknown[]
  try {
    profile = (await profileRes.json()) as GitHubSyncResponse['profile']
    if (!reposRes.ok) {
      // Profile succeeded but repos failed — degrade gracefully.
      rawRepos = []
    } else {
      rawRepos = (await reposRes.json()) as unknown[]
    }
  } catch (err) {
    console.error('[github-sync] JSON parse failed:', err)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    )
  }

  // 5. Normalize the top repos.
  const topRepos: TopRepo[] = []
  for (const r of rawRepos) {
    const repo = r as Record<string, unknown>
    if (typeof repo !== 'object' || repo === null) continue
    topRepos.push({
      name: String(repo.name ?? ''),
      full_name: String(repo.full_name ?? ''),
      html_url: String(repo.html_url ?? ''),
      description: (repo.description as string | null) ?? null,
      language: (repo.language as string | null) ?? null,
      stargazers_count: Number(repo.stargazers_count ?? 0),
      forks_count: Number(repo.forks_count ?? 0),
      topics: Array.isArray(repo.topics) ? (repo.topics as string[]) : [],
      updated_at: String(repo.updated_at ?? ''),
    })
  }

  // 6. Aggregate language bytes across the top repos (in parallel, bounded).
  const languages: Record<string, number> = {}
  if (topRepos.length > 0) {
    const langsUrlPattern = `${GITHUB_API}/repos/${encodeURIComponent(username)}/`
    const langResults = await Promise.all(
      topRepos.map((r) =>
        fetchRepoLanguages(`${langsUrlPattern}${encodeURIComponent(r.name)}/languages`),
      ),
    )
    for (const langs of langResults) {
      for (const [lang, bytes] of Object.entries(langs)) {
        languages[lang] = (languages[lang] ?? 0) + (bytes ?? 0)
      }
    }
  }

  // 7. Return the assembled payload.
  const body: GitHubSyncResponse = {
    username,
    profile,
    topRepos,
    languages,
  }
  return NextResponse.json(body)
}
