/**
 * In-memory rate limiter — sliding window implementation.
 *
 * Used by API routes to cap expensive operations (AI calls, GitHub syncs,
 * stub generation) per-identifier. The identifier is usually a user IP or
 * a session key. Buckets are pruned lazily on every check.
 *
 * This is a server-only utility. Never import it from a client component.
 */

interface Bucket {
  /** Timestamps (ms) of requests inside the current window. */
  hits: number[]
  /** Last time the bucket was touched — used for garbage collection. */
  updatedAt: number
}

const store = new Map<string, Bucket>()

/** How often we sweep expired buckets. */
const SWEEP_INTERVAL_MS = 5 * 60 * 1000
let lastSweep = Date.now()

export interface RateLimitOptions {
  /** Unique key (e.g. `aiBio:1.2.3.4`). */
  key: string
  /** Maximum requests allowed within the window. */
  limit: number
  /** Window length in milliseconds. */
  windowMs: number
}

export interface RateLimitResult {
  /** Whether the request is allowed. */
  allowed: boolean
  /** Remaining requests in the current window. */
  remaining: number
  /** Unix ms timestamp when the window resets. */
  resetAt: number
  /** Total requests made in the current window (including this one). */
  total: number
}

/**
 * Check (and count) a request against the rate limit.
 *
 * Returns `allowed: true` and increments the counter when within the limit.
 * Returns `allowed: false` and leaves the counter untouched when exceeded.
 */
export function rateLimit(opts: RateLimitOptions): RateLimitResult {
  const now = Date.now()
  const windowStart = now - opts.windowMs

  // Lazy sweep — prune expired buckets every few minutes to keep memory bounded.
  if (now - lastSweep > SWEEP_INTERVAL_MS) {
    sweep(now)
    lastSweep = now
  }

  const bucket = store.get(opts.key)
  let hits: number[]

  if (!bucket) {
    hits = [now]
  } else {
    // Drop hits that fell outside the window.
    hits = bucket.hits.filter((t) => t > windowStart)
    hits.push(now)
  }

  const resetAt = hits.length > 0 ? hits[0] + opts.windowMs : now + opts.windowMs

  if (hits.length > opts.limit) {
    // Denied — do not record the hit so the user can retry as the window slides.
    if (bucket) {
      bucket.hits = hits.slice(0, -1)
      bucket.updatedAt = now
    }
    return {
      allowed: false,
      remaining: 0,
      resetAt,
      total: hits.length - 1,
    }
  }

  // Allowed — record the hit.
  store.set(opts.key, { hits, updatedAt: now })

  return {
    allowed: true,
    remaining: Math.max(0, opts.limit - hits.length),
    resetAt,
    total: hits.length,
  }
}

/** Remove buckets whose every hit has expired. */
function sweep(now: number): void {
  const maxAge = 60 * 60 * 1000 // 1 hour
  for (const [key, bucket] of store) {
    if (now - bucket.updatedAt > maxAge && bucket.hits.length === 0) {
      store.delete(key)
    } else {
      // Trim expired hits; if none remain, the bucket will be collected later.
      bucket.hits = bucket.hits.filter((t) => t > now - maxAge)
      if (bucket.hits.length === 0) {
        store.delete(key)
      }
    }
  }
}

/** Manually reset a key's bucket (e.g. after a successful auth upgrade). */
export function resetRateLimit(key: string): void {
  store.delete(key)
}

/** Inspect a bucket without consuming a request — useful for UI hints. */
export function peekRateLimit(key: string): { total: number; updatedAt: number } | null {
  const bucket = store.get(key)
  if (!bucket) return null
  return { total: bucket.hits.length, updatedAt: bucket.updatedAt }
}

/**
 * Preset rate limits keyed by feature name.
 *
 * Each entry defines a per-identifier cap. `windowMs` is one minute for all
 * presets, matching the documentation (N requests per minute).
 */
export const RATE_LIMITS = {
  /** AI bio generation — expensive LLM call. */
  aiBio: { limit: 5, windowMs: 60 * 1000 },
  /** GitHub profile sync — hits the GitHub API (already rate-limited). */
  githubSync: { limit: 10, windowMs: 60 * 1000 },
  /** AI stub generation for empty sections. */
  aiStubs: { limit: 20, windowMs: 60 * 1000 },
} as const

export type RateLimitFeature = keyof typeof RATE_LIMITS

/**
 * Convenience wrapper — check a feature preset for a given identifier.
 *
 *   checkFeature('aiBio', ip)
 *   // → { allowed: true, remaining: 4, ... }
 */
export function checkFeature(
  feature: RateLimitFeature,
  identifier: string,
): RateLimitResult {
  const preset = RATE_LIMITS[feature]
  return rateLimit({
    key: `${feature}:${identifier}`,
    limit: preset.limit,
    windowMs: preset.windowMs,
  })
}
