import { NextRequest, NextResponse } from 'next/server'
import { toggleCommentLike } from '@/lib/server/community-service'
import { getCurrentUser } from '@/lib/server/auth'

export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Sign in to like comments.' }, { status: 401 })
    }
    const { id } = await ctx.params
    const result = await toggleCommentLike(user.id, id)
    return NextResponse.json(result)
  } catch (err) {
    console.error('[community/comments/[id]/like POST]', err)
    return NextResponse.json({ error: 'Failed to toggle like.' }, { status: 500 })
  }
}
