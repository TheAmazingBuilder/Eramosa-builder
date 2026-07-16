import { NextResponse } from 'next/server'
import { getStats } from '@/lib/server/community-service'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const data = await getStats()
    return NextResponse.json(data)
  } catch (err) {
    console.error('[community/stats GET]', err)
    return NextResponse.json({ error: 'Failed to load stats.' }, { status: 500 })
  }
}
