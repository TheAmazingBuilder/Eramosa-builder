/**
import { checkFeature } from "@/lib/builder/rate-limiter"
 * POST /api/ai/suggest-taglines
 *
 * STUB — placeholder implementation. Returns a canned list of tagline
 * suggestions so the client can wire up the UI before the real LLM
 * integration lands.
 *
 * Request body: { bio?: string, role?: string } (ignored for now).
 * Response body: { taglines: string[] }
 *
 * Error handling: every failure path logs to console.error and returns a
 * generic "Internal server error" message — never `err.message`.
 */
import { NextRequest, NextResponse } from 'next/server'

export async function POST(_req: NextRequest) {
  try {
    // Real implementation will brainstorm taglines from the bio/role.
    // For now we return a deterministic placeholder list.
    const payload = {
      taglines: [
        'Turning coffee into clean, tested code.',
        'Building delightful developer tools.',
        'I make the web a little calmer, one API at a time.',
        'Open source by day, side-projects by night.',
        'Software engineer, lifelong learner, occasional blogger.',
      ],
    }
    return NextResponse.json(payload)
  } catch (err) {
    console.error('[ai/suggest-taglines] failed:', err)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    )
  }
}
