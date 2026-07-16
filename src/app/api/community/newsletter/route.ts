import { NextRequest, NextResponse } from 'next/server'
import { subscribeNewsletter } from '@/lib/server/community-service'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null)
    const email = String(body?.email ?? '').trim().toLowerCase()

    if (!EMAIL_RE.test(email)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 })
    }

    const result = await subscribeNewsletter(email)
    const status = result.alreadySubscribed ? 200 : 201
    return NextResponse.json(result, { status })
  } catch (err) {
    console.error('[community/newsletter POST]', err)
    return NextResponse.json({ error: 'Subscription failed.' }, { status: 500 })
  }
}
