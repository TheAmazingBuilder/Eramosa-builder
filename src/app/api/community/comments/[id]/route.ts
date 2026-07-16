import { NextRequest, NextResponse } from 'next/server'
import { getCommentById, deleteComment } from '@/lib/server/community-service'
import { getCurrentUser } from '@/lib/server/auth'

export async function GET(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser()
    const { id } = await ctx.params
    const comment = await getCommentById(id, user?.id)
    if (!comment) {
      return NextResponse.json({ error: 'Comment not found.' }, { status: 404 })
    }
    return NextResponse.json({ comment })
  } catch (err) {
    console.error('[community/comments/[id] GET]', err)
    return NextResponse.json({ error: 'Failed to load comment.' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Sign in to delete comments.' }, { status: 401 })
    }
    const { id } = await ctx.params
    await deleteComment(user.id, id)
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('[community/comments/[id] DELETE]', err)
    return NextResponse.json({ error: 'Failed to delete comment.' }, { status: 500 })
  }
}
