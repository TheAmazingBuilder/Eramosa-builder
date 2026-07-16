import { NextRequest, NextResponse } from 'next/server'
import { getComments, submitComment } from '@/lib/server/community-service'
import { getCurrentUser } from '@/lib/server/auth'

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser()
    const limit = Math.min(Number(req.nextUrl.searchParams.get('limit') ?? '50'), 200)
    const comments = await getComments(limit, user?.id)
    return NextResponse.json({ comments })
  } catch (err) {
    console.error('[community/comments GET]', err)
    return NextResponse.json({ error: 'Failed to load comments.' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Sign in to post a comment.' }, { status: 401 })
    }

    const body = await req.json().catch(() => null)
    const text = String(body?.text ?? '').trim()
    if (!text) {
      return NextResponse.json({ error: 'Comment cannot be empty.' }, { status: 400 })
    }
    if (text.length > 1000) {
      return NextResponse.json({ error: 'Comment must be 1000 characters or fewer.' }, { status: 400 })
    }

    const comment = await submitComment(
      user.id,
      text,
      user.name ?? user.email.split('@')[0],
      user.avatarUrl
    )
    return NextResponse.json({ comment }, { status: 201 })
  } catch (err) {
    console.error('[community/comments POST]', err)
    return NextResponse.json({ error: 'Failed to post comment.' }, { status: 500 })
  }
}
