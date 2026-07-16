import { NextRequest, NextResponse } from 'next/server'
import { getRecentActivity } from '@/lib/server/community-service'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  try {
    const limit = Math.min(Number(req.nextUrl.searchParams.get('limit') ?? '30'), 100)
    const activity = await getRecentActivity(limit)
    return NextResponse.json({ activity })
  } catch (err) {
    console.error('[community/activity GET]', err)
    return NextResponse.json({ error: 'Failed to load activity.' }, { status: 500 })
  }
}
