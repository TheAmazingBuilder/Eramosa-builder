/**
 * GET /api/auth/session
 * Returns the currently signed-in user (or `{ user: null }`).
 */
import { NextResponse } from 'next/server'
import { getCurrentUser, toPublicUser } from '@/lib/server/auth'

export async function GET() {
  const user = await getCurrentUser()
  return NextResponse.json({ user: user ? toPublicUser(user) : null })
}
