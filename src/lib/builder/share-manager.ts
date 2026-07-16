/**
 * Share manager — encode/decode the builder state into a URL-safe string so
 * configs can be shared via a single link.
 *
 * Encoding pipeline:
 *   state → extractShareable() → JSON → base64url → URL fragment
 *
 * We use the URL *fragment* (#) rather than the query string so the encoded
 * blob is never sent to the server. This keeps share links private and avoids
 * hitting URL-length limits in server logs.
 *
 * `aiConfig` is intentionally excluded from shareable state because it may
 * contain an API key — that must never leave the browser.
 */
import type { BuilderState } from './builder-store'

/**
 * Keys that are safe to share. Every top-level data field is listed here
 * EXCEPT `aiConfig` (which may carry secrets).
 *
 * This list must stay in sync with the `BuilderState` data fields. Add new
 * shareable fields here when you extend the store.
 */
export const SHAREABLE_KEYS = [
  'step',
  'visitedSteps',
  'username',
  'greeting',
  'tagline',
  'tagline2',
  'headlineColor',
  'bio',
  'aboutFacts',
  'selectedTech',
  'stackLayout',
  'socials',
  'addons',
  'accentColor',
  'projects',
  'selectedAiMl',
  'aiMlLayout',
  'aiMlEnabled',
  'education',
  'educationEnabled',
  'certifications',
  'certificationsEnabled',
  'experience',
  'experienceEnabled',
  'openSource',
  'openSourceEnabled',
  'skills',
  'skillsEnabled',
  'languagesSpoken',
  'languagesSpokenEnabled',
  'reading',
  'readingEnabled',
  'goals',
  'goalsEnabled',
  'funStats',
  'funStatsEnabled',
  'githubHighlights',
  'githubHighlightsEnabled',
  'stackDecisions',
  'stackDecisionsEnabled',
  'career',
  'careerEnabled',
  'extendedAddonsEnabled',
  'customCss',
  'previewTheme',
  'zoomLevel',
  'changelog',
  'tutorialCompleted',
  'banner',
  'languages',
  'languageContent',
  'mood',
  'unlockedAchievements',
  'analytics',
  'seasonal',
  'previewOnly',
] as const

export type ShareableKey = (typeof SHAREABLE_KEYS)[number]

/** A shareable state object — every key is a data field except `aiConfig`. */
export type ShareableState = Pick<BuilderState, ShareableKey>

/** URL fragment parameter name that holds the encoded blob. */
export const SHARE_PARAM = 'eramosa'

/**
 * Extract only the shareable fields from a full builder state.
 *
 * Returns a plain object with exactly the keys in `SHAREABLE_KEYS`. Any field
 * not present in the input (e.g. a partial preset) is simply omitted.
 */
export function extractShareable(state: Partial<BuilderState>): Partial<ShareableState> {
  const out: Record<string, unknown> = {}
  for (const key of SHAREABLE_KEYS) {
    if (key in state) {
      out[key] = state[key as keyof BuilderState]
    }
  }
  return out as Partial<ShareableState>
}

/* ── Base64url helpers (URL-safe, no padding) ───────────────────── */

function bytesToBase64url(bytes: Uint8Array): string {
  let bin = ''
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i])
  const b64 = typeof btoa !== 'undefined'
    ? btoa(bin)
    : Buffer.from(bin, 'binary').toString('base64')
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function base64urlToBytes(b64url: string): Uint8Array {
  const b64 = b64url.replace(/-/g, '+').replace(/_/g, '/')
  const pad = b64.length % 4 === 0 ? '' : '='.repeat(4 - (b64.length % 4))
  const bin = typeof atob !== 'undefined'
    ? atob(b64 + pad)
    : Buffer.from(b64 + pad, 'base64').toString('binary')
  const bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
  return bytes
}

function encodeUtf8(s: string): Uint8Array {
  if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(s)
  const buf = Buffer.from(s, 'utf-8')
  return new Uint8Array(buf)
}

function decodeUtf8(bytes: Uint8Array): string {
  if (typeof TextDecoder !== 'undefined') return new TextDecoder().decode(bytes)
  return Buffer.from(bytes).toString('utf-8')
}

/* ── Public encode / decode ─────────────────────────────────────── */

/**
 * Encode (a portion of) the builder state into a compact base64url string.
 *
 * Accepts either a full `BuilderState` or a partial — both are filtered
 * through `extractShareable` so secrets never leak.
 */
export function encodeState(state: Partial<BuilderState>): string {
  const shareable = extractShareable(state)
  const json = JSON.stringify(shareable)
  return bytesToBase64url(encodeUtf8(json))
}

/**
 * Decode a base64url string back into a partial shareable-state object.
 *
 * Returns `null` if the input is malformed. Never throws.
 */
export function decodeState(encoded: string): Partial<ShareableState> | null {
  if (!encoded) return null
  try {
    const bytes = base64urlToBytes(encoded)
    const json = decodeUtf8(bytes)
    const parsed = JSON.parse(json)
    if (typeof parsed !== 'object' || parsed === null) return null
    return extractShareable(parsed as Partial<BuilderState>)
  } catch {
    return null
  }
}

/* ── URL helpers (browser-only) ─────────────────────────────────── */

/**
 * Build a shareable URL that encodes the given state in the fragment.
 *
 * Safe to call on the server (returns a path-only string) but intended for
 * client use where `window.location` is available.
 */
export function buildShareUrl(state: Partial<BuilderState>): string {
  const encoded = encodeState(state)
  const origin = typeof window !== 'undefined' ? window.location.origin + window.location.pathname : '/'
  return `${origin}#${SHARE_PARAM}=${encoded}`
}

/**
 * Read an encoded config from the current URL fragment, if present.
 *
 * Returns `null` when there is no `#eramosa=...` fragment or the payload is
 * invalid. Always reads from `window.location` — call this on the client only.
 */
export function readConfigFromUrl(): Partial<ShareableState> | null {
  if (typeof window === 'undefined') return null
  const hash = window.location.hash
  if (!hash) return null
  const match = hash.match(new RegExp(`#${SHARE_PARAM}=([^&]+)`))
  if (!match) return null
  return decodeState(match[1])
}

/**
 * Remove the share fragment from the current URL without triggering a
 * navigation/reload. Call after `readConfigFromUrl` has consumed the payload.
 */
export function clearConfigFromUrl(): void {
  if (typeof window === 'undefined') return
  const url = new URL(window.location.href)
  url.hash = ''
  window.history.replaceState(null, '', url.toString())
}

/**
 * Copy a share link to the clipboard. Returns true on success.
 *
 * Falls back to a legacy `document.execCommand` path when the async Clipboard
 * API is unavailable (older browsers, insecure contexts).
 */
export async function copyShareUrl(state: Partial<BuilderState>): Promise<boolean> {
  const url = buildShareUrl(state)
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(url)
      return true
    }
    const ta = document.createElement('textarea')
    ta.value = url
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(ta)
    return ok
  } catch {
    return false
  }
}

/**
 * Estimate the encoded size in bytes — used by the UI to warn when a share
 * link is approaching URL-length limits (~8 KB is a safe ceiling).
 */
export function estimateShareSize(state: Partial<BuilderState>): number {
  return encodeState(state).length
}
