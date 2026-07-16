import { NextRequest, NextResponse } from 'next/server'
import { getContributors } from '@/lib/server/community-service'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  try {
    const limit = Math.min(Number(req.nextUrl.searchParams.get('limit') ?? '5'), 50)
    const contributors = await getContributors(limit)
    return NextResponse.json({ contributors })
  } catch (err) {
    console.error('[community/contributors GET]', err)
    return NextResponse.json({ error: 'Failed to load contributors.' }, { status: 500 })
  }
}
