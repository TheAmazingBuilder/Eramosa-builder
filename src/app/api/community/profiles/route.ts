import { NextRequest, NextResponse } from 'next/server'
import { getProfiles, submitProfile } from '@/lib/server/community-service'
import { getCurrentUser } from '@/lib/server/auth'

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser()
    const limit = Math.min(Number(req.nextUrl.searchParams.get('limit') ?? '40'), 100)
    const profiles = await getProfiles(limit, user?.id)
    return NextResponse.json({ profiles })
  } catch (err) {
    console.error('[community/profiles GET]', err)
    return NextResponse.json({ error: 'Failed to load profiles.' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Sign in to submit your README.' }, { status: 401 })
    }

    const body = await req.json().catch(() => null)
    const name = String(body?.name ?? '').trim()
    const username = String(body?.username ?? '').trim().replace(/^@/, '')
    const bio = String(body?.bio ?? '').trim()
    const avatarUrl = body?.avatarUrl ? String(body.avatarUrl).trim() : null
    const techs: string[] = Array.isArray(body?.techs)
      ? body.techs.map(String).map((t) => t.trim()).filter(Boolean).slice(0, 12)
      : []

    if (!name || !username || !bio) {
      return NextResponse.json({ error: 'Name, username, and bio are required.' }, { status: 400 })
    }
    if (bio.length > 600) {
      return NextResponse.json({ error: 'Bio must be 600 characters or fewer.' }, { status: 400 })
    }

    const profile = await submitProfile(user.id, name, username, bio, avatarUrl ?? user.avatarUrl, techs)
    return NextResponse.json({ profile }, { status: 201 })
  } catch (err) {
    console.error('[community/profiles POST]', err)
    return NextResponse.json({ error: 'Failed to submit profile.' }, { status: 500 })
  }
}
