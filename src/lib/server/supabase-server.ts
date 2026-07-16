import { createClient, SupabaseClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

/**
 * Returns an authenticated Supabase client for server-side route handlers.
 * 
 * If a user session is active (found in Next.js cookies), we automatically
 * apply their access_token so queries execute with RLS (Row Level Security) active.
 */
export async function getSupabaseServerClient(): Promise<SupabaseClient | null> {
  if (!isSupabaseConfigured) return null

  const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  })

  try {
    const store = await cookies()
    // Supabase cookies are named `sb-<project-ref>-auth-token` or similar
    const allCookies = store.getAll()
    const authCookie = allCookies.find((c) => c.name.includes('-auth-token'))

    if (authCookie?.value) {
      const tokenData = JSON.parse(authCookie.value)
      if (tokenData.access_token) {
        await supabase.auth.setSession({
          access_token: tokenData.access_token,
          refresh_token: tokenData.refresh_token || '',
        })
      }
    }
  } catch (err) {
    // Cookie parsing or setSession failed, or cookies are not accessible (e.g. static rendering)
    // We fall back to the anonymous public client.
  }

  return supabase
}
