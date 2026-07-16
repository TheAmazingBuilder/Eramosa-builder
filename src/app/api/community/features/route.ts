import { NextRequest, NextResponse } from 'next/server'
import { getFeatures, submitFeature } from '@/lib/server/community-service'
import { getCurrentUser } from '@/lib/server/auth'

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser()
    const limit = Math.min(Number(req.nextUrl.searchParams.get('limit') ?? '50'), 200)
    const features = await getFeatures(limit, user?.id)
    return NextResponse.json({ features })
  } catch (err) {
    console.error('[community/features GET]', err)
    return NextResponse.json({ error: 'Failed to load feature requests.' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Sign in to submit a feature request.' }, { status: 401 })
    }

    const body = await req.json().catch(() => null)
    const title = String(body?.title ?? '').trim()
    const description = String(body?.description ?? '').trim()
    const category = String(body?.category ?? 'General').trim() || 'General'

    if (!title || !description) {
      return NextResponse.json({ error: 'Title and description are required.' }, { status: 400 })
    }
    if (title.length > 140) {
      return NextResponse.json({ error: 'Title must be 140 characters or fewer.' }, { status: 400 })
    }
    if (description.length > 1000) {
      return NextResponse.json({ error: 'Description must be 1000 characters or fewer.' }, { status: 400 })
    }

    const authorName = user.name ?? user.email.split('@')[0]
    const feature = await submitFeature(user.id, authorName, title, description, category)
    return NextResponse.json({ feature }, { status: 201 })
  } catch (err) {
    console.error('[community/features POST]', err)
    return NextResponse.json({ error: 'Failed to submit feature request.' }, { status: 500 })
  }
}
