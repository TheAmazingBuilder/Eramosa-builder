/**
 * auth.ts (server-only)
 * ─────────────────────────────────────────────────────────────────────────
 * Session helpers used by the `/api/community/*` routes.
 *
 * When Supabase is configured: reads the Supabase session from cookies.
 * When not configured: falls back to the local Prisma/SQLite session.
 */
import { scryptSync, randomBytes, timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'
import { db } from '@/lib/db'

/** Session cookie name for local (Prisma) auth fallback. */
export const LOCAL_SESSION_COOKIE = 'eramosa_session'

/** Session lifetime — 7 days. */
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7

/** Hash a password with scrypt + a per-password salt. */
export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex')
  const hash = scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${hash}`
}

/** Verify a password against a `salt:hash` string. */
export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(':')
  if (!salt || !hash) return false
  const candidate = scryptSync(password, salt, 64)
  const actual = Buffer.from(hash, 'hex')
  return candidate.length === actual.length && timingSafeEqual(candidate, actual)
}

/** Create a new local session. */
export async function createSession(userId: string): Promise<string> {
  const token = randomBytes(32).toString('hex')
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS)
  await db.authSession.create({ data: { token, userId, expiresAt } })
  return token
}

export async function setSessionCookie(token: string): Promise<void> {
  const store = await cookies()
  store.set(LOCAL_SESSION_COOKIE, token, {
    httpOnly: true, sameSite: 'lax', path: '/',
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  })
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies()
  store.delete(LOCAL_SESSION_COOKIE)
}

export interface ServerUser {
  id: string
  email: string
  name: string | null
  avatarUrl: string | null
  username: string | null
  createdAt: string
}

/** Strip sensitive fields (password, sessions) from a user row before sending
 *  it to the client. Accepts both `AuthUser` rows from Prisma and `ServerUser`. */
export function toPublicUser(u: {
  id: string
  email: string
  name: string | null
  avatarUrl: string | null
  createdAt: Date | string
}): ServerUser {
  return {
    id: u.id,
    email: u.email,
    name: u.name,
    avatarUrl: u.avatarUrl,
    username: null,
    createdAt: u.createdAt instanceof Date ? u.createdAt.toISOString() : u.createdAt,
  }
}

/**
 * Get the current user from the request.
 *
 * Tries Supabase first (if configured), then falls back to local Prisma session.
 */
export async function getCurrentUser(): Promise<ServerUser | null> {
  // Try Supabase first
  const supabaseUser = await getSupabaseUser()
  if (supabaseUser) return supabaseUser

  // Fall back to local Prisma session
  return getLocalUser()
}

/** Read Supabase session from cookies and return the user. */
async function getSupabaseUser(): Promise<ServerUser | null> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!supabaseUrl || !supabaseAnonKey) return null

  try {
    const store = await cookies()
    // Supabase stores auth tokens in cookies named like sb-<project-ref>-auth-token
    // We need to find it
    const allCookies = store.getAll()
    const authCookie = allCookies.find((c) => c.name.includes('-auth-token'))

    if (!authCookie?.value) return null

    // Use dynamic import to avoid loading supabase-js in non-supabase environments
    const { createClient } = await import('@supabase/supabase-js')
    const supabase = createClient(supabaseUrl, supabaseAnonKey)

    // Set the session from the cookie
    const { data: { session } } = await supabase.auth.getSession()
    if (!session?.user) {
      // Try to set the session from the cookie value
      try {
        const tokenData = JSON.parse(authCookie.value)
        if (tokenData.access_token) {
          const { data } = await supabase.auth.getUser(tokenData.access_token)
          if (data.user) {
            return mapSupabaseUser(data.user)
          }
        }
      } catch {
        // Cookie format might be different, try as plain token
        const { data } = await supabase.auth.getUser(authCookie.value)
        if (data.user) {
          return mapSupabaseUser(data.user)
        }
      }
      return null
    }

    return mapSupabaseUser(session.user)
  } catch {
    return null
  }
}

function mapSupabaseUser(u: { id: string; email?: string; user_metadata?: Record<string, unknown>; created_at?: string }): ServerUser {
  const meta = u.user_metadata || {}
  return {
    id: u.id,
    email: u.email || '',
    name: (meta.full_name as string) || (meta.name as string) || (meta.user_name as string) || u.email?.split('@')[0] || 'User',
    avatarUrl: (meta.avatar_url as string) || (meta.picture as string) || null,
    username: (meta.user_name as string) || (meta.login as string) || null,
    createdAt: u.created_at || new Date().toISOString(),
  }
}

/** Read local Prisma session from cookies. */
async function getLocalUser(): Promise<ServerUser | null> {
  const store = await cookies()
  const token = store.get(LOCAL_SESSION_COOKIE)?.value
  if (!token) return null

  const session = await db.authSession.findUnique({
    where: { token },
    include: { user: true },
  })
  if (!session) return null

  if (session.expiresAt.getTime() < Date.now()) {
    await db.authSession.delete({ where: { id: session.id } }).catch(() => {})
    return null
  }

  return {
    id: session.user.id,
    email: session.user.email,
    name: session.user.name,
    avatarUrl: session.user.avatarUrl,
    username: null,
    createdAt: session.user.createdAt.toISOString(),
  }
}
