import { NextResponse } from 'next/server'
import { getReadmeOfWeek } from '@/lib/server/community-service'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const data = await getReadmeOfWeek()
    return NextResponse.json(data)
  } catch (err) {
    console.error('[community/readme-of-week GET]', err)
    return NextResponse.json({ error: 'Failed to load README of the week.' }, { status: 500 })
  }
}
