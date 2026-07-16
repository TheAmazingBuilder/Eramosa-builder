import { NextRequest, NextResponse } from 'next/server'
import { getProfileById, deleteProfile } from '@/lib/server/community-service'
import { getCurrentUser } from '@/lib/server/auth'

export async function GET(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser()
    const { id } = await ctx.params
    const profile = await getProfileById(id, user?.id)
    if (!profile) {
      return NextResponse.json({ error: 'Profile not found.' }, { status: 404 })
    }
    return NextResponse.json({ profile })
  } catch (err) {
    console.error('[community/profiles/[id] GET]', err)
    return NextResponse.json({ error: 'Failed to load profile.' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Sign in to delete profiles.' }, { status: 401 })
    }
    const { id } = await ctx.params
    await deleteProfile(user.id, id)
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('[community/profiles/[id] DELETE]', err)
    return NextResponse.json({ error: 'Failed to delete profile.' }, { status: 500 })
  }
}
