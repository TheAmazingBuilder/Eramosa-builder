/**
import { checkFeature } from "@/lib/builder/rate-limiter"
 * POST /api/ai/rewrite-bio
 *
 * STUB — placeholder implementation. Returns a canned rewritten bio so the
 * client can wire up the UI before the real LLM integration lands.
 *
 * Request body: { bio?: string } (ignored for now).
 * Response body: { bio: string, alternatives: string[] }
 *
 * Error handling: every failure path logs to console.error and returns a
 * generic "Internal server error" message — never `err.message`.
 */
import { NextRequest, NextResponse } from 'next/server'

export async function POST(_req: NextRequest) {
  try {
    // Real implementation will pass the original bio to the LLM with a
    // rewrite prompt. For now we return a deterministic placeholder.
    const payload = {
      bio: 'Engineer who loves clean APIs and fast feedback loops. I build things for the open web and write about what I learn.',
      alternatives: [
        'Software engineer focused on developer experience and the open web.',
        'I design calm, well-tested systems — and write about the journey.',
      ],
    }
    return NextResponse.json(payload)
  } catch (err) {
    console.error('[ai/rewrite-bio] failed:', err)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    )
  }
}
