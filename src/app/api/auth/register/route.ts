/**
 * POST /api/auth/register
 * Body: { email, password, name? }
 * Sets a session cookie and returns the public user.
 */
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import {
  hashPassword,
  createSession,
  setSessionCookie,
  toPublicUser,
} from '@/lib/server/auth'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null)
    const email = String(body?.email ?? '').trim().toLowerCase()
    const password = String(body?.password ?? '')
    const name = String(body?.name ?? '').trim() || null

    if (!email || !email.includes('@')) {
      return NextResponse.json({ error: 'A valid email is required.' }, { status: 400 })
    }
    if (password.length < 6) {
      return NextResponse.json({ error: 'Password must be at least 6 characters.' }, { status: 400 })
    }

    const existing = await db.authUser.findUnique({ where: { email } })
    if (existing) {
      return NextResponse.json({ error: 'An account with that email already exists.' }, { status: 409 })
    }

    const user = await db.authUser.create({
      data: {
        email,
        name,
        password: hashPassword(password),
        avatarUrl: `https://i.pravatar.cc/80?u=${encodeURIComponent(email)}`,
      },
    })

    const token = await createSession(user.id)
    await setSessionCookie(token)

    return NextResponse.json({ user: toPublicUser(user) })
  } catch (err) {
    console.error('[auth/register]', err)
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 })
  }
}
