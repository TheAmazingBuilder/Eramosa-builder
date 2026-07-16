import { NextRequest, NextResponse } from 'next/server'
import { toggleFeatureVote } from '@/lib/server/community-service'
import { getCurrentUser } from '@/lib/server/auth'

export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Sign in to vote.' }, { status: 401 })
    }
    const { id } = await ctx.params
    const result = await toggleFeatureVote(user.id, id)
    return NextResponse.json(result)
  } catch (err) {
    console.error('[community/features/[id]/vote POST]', err)
    return NextResponse.json({ error: 'Failed to toggle vote.' }, { status: 500 })
  }
}
