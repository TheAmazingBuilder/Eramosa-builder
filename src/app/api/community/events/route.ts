import { NextRequest, NextResponse } from 'next/server'
import { getEvents } from '@/lib/server/community-service'
import { getCurrentUser } from '@/lib/server/auth'

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser()
    const typeFilter = req.nextUrl.searchParams.get('type')
    const events = await getEvents(typeFilter, user?.id)
    return NextResponse.json({ events })
  } catch (err) {
    console.error('[community/events GET]', err)
    return NextResponse.json({ error: 'Failed to load events.' }, { status: 500 })
  }
}
