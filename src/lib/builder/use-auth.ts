/**
 * useAuth — unified auth hook.
 *
 * Works in two modes:
 *   1. **Supabase mode** — when `NEXT_PUBLIC_SUPABASE_URL` and
 *      `NEXT_PUBLIC_SUPABASE_ANON_KEY` are set, signs in with GitHub OAuth
 *      via the Supabase client.
 *   2. **Local mode** — otherwise, uses the Prisma/SQLite email+password
 *      backend exposed at `/api/auth/{login,register,logout,session}`.
 *
 * The hook exposes a single `user` object regardless of which mode is
 * active, so callers (AuthButton, community-page, etc.) don't need to care.
 */
'use client'
import * as React from 'react'
import { supabase, isSupabaseConfigured, type AuthUser } from './supabase-client'

interface UseAuthResult {
  user: AuthUser | null
  loading: boolean
  isAuthed: boolean
  /** True when GitHub OAuth (Supabase) is the active mode. */
  isSupabaseMode: boolean
  /** True when local email/password auth is the active mode. */
  isLocalMode: boolean
  signInWithGitHub: () => Promise<void>
  signInWithEmail: (email: string, password: string) => Promise<void>
  registerWithEmail: (email: string, password: string, name?: string) => Promise<void>
  signOut: () => Promise<void>
}

export function useAuth(): UseAuthResult {
  const [user, setUser] = React.useState<AuthUser | null>(null)
  const [loading, setLoading] = React.useState(true)

  const isSupabaseMode = isSupabaseConfigured
  const isLocalMode = !isSupabaseConfigured

  // ── Supabase mode ────────────────────────────────────────────────
  React.useEffect(() => {
    if (!isSupabaseMode) return
    if (!supabase) return

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) setUser(mapSupabaseUser(session.user))
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) setUser(mapSupabaseUser(session.user))
      else setUser(null)
      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [isSupabaseMode])

  // ── Local mode ───────────────────────────────────────────────────
  React.useEffect(() => {
    if (!isLocalMode) return
    let cancelled = false
    fetch('/api/auth/session', { cache: 'no-store' })
      .then(async (r) => {
        if (!r.ok) return null
        const json = await r.json()
        return json?.user ?? null
      })
      .then((u) => {
        if (cancelled) return
        setUser(u)
      })
      .catch(() => { /* network error — leave user as null */ })
      .finally(() => !cancelled && setLoading(false))
    return () => { cancelled = true }
  }, [isLocalMode])

  const signInWithGitHub = async () => {
    if (!supabase) return
    await supabase.auth.signInWithOAuth({
      provider: 'github',
      options: {
        scopes: 'read:user',
        redirectTo: typeof window !== 'undefined' ? window.location.origin : undefined,
      },
    })
  }

  const signInWithEmail = async (email: string, password: string) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
    const data = await res.json().catch(() => null)
    if (!res.ok) throw new Error(data?.error ?? 'Login failed.')
    setUser(data.user)
  }

  const registerWithEmail = async (email: string, password: string, name?: string) => {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, name }),
    })
    const data = await res.json().catch(() => null)
    if (!res.ok) throw new Error(data?.error ?? 'Registration failed.')
    setUser(data.user)
  }

  const signOut = async () => {
    if (supabase) {
      await supabase.auth.signOut()
    } else {
      await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {})
    }
    setUser(null)
  }

  return {
    user,
    loading,
    isAuthed: !!user,
    isSupabaseMode,
    isLocalMode,
    signInWithGitHub,
    signInWithEmail,
    registerWithEmail,
    signOut,
  }
}

/** Map a Supabase auth user to our AuthUser type. */
function mapSupabaseUser(u: import('@supabase/supabase-js').User): AuthUser {
  const meta = u.user_metadata || {}
  return {
    id: u.id,
    email: u.email || '',
    name: meta.full_name || meta.name || meta.user_name || u.email?.split('@')[0] || 'User',
    avatarUrl: meta.avatar_url || meta.picture || null,
    username: meta.user_name || meta.login || null,
    createdAt: u.created_at || new Date().toISOString(),
  }
}
