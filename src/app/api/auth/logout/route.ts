/**
 * POST /api/auth/logout
 * Clears the session cookie + deletes the session row.
 */
import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { cookies } from 'next/headers'
import { SESSION_COOKIE } from '@/lib/builder/supabase-client'
import { clearSessionCookie } from '@/lib/server/auth'

export async function POST() {
  try {
    const store = await cookies()
    const token = store.get(SESSION_COOKIE)?.value
    if (token) {
      await db.authSession.deleteMany({ where: { token } }).catch(() => {})
    }
    await clearSessionCookie()
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('[auth/logout]', err)
    return NextResponse.json({ error: 'Logout failed.' }, { status: 500 })
  }
}
