import { NextRequest, NextResponse } from 'next/server'
import { getFeatureById, deleteFeature } from '@/lib/server/community-service'
import { getCurrentUser } from '@/lib/server/auth'

export async function GET(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser()
    const { id } = await ctx.params
    const feature = await getFeatureById(id, user?.id)
    if (!feature) {
      return NextResponse.json({ error: 'Feature request not found.' }, { status: 404 })
    }
    return NextResponse.json({ feature })
  } catch (err) {
    console.error('[community/features/[id] GET]', err)
    return NextResponse.json({ error: 'Failed to load feature request.' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Sign in to delete feature requests.' }, { status: 401 })
    }
    const { id } = await ctx.params
    await deleteFeature(user.id, id)
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('[community/features/[id] DELETE]', err)
    return NextResponse.json({ error: 'Failed to delete feature request.' }, { status: 500 })
  }
}
