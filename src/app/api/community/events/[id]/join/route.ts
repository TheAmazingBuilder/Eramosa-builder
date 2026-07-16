import { NextRequest, NextResponse } from 'next/server'
import { toggleEventJoin } from '@/lib/server/community-service'
import { getCurrentUser } from '@/lib/server/auth'

export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Sign in to join events.' }, { status: 401 })
    }
    const { id } = await ctx.params
    const result = await toggleEventJoin(user.id, id)
    return NextResponse.json(result)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to toggle RSVP.'
    const status = message === 'This event is full.' ? 409 : 500
    console.error('[community/events/[id]/join POST]', err)
    return NextResponse.json({ error: message }, { status })
  }
}
