/**
import { checkFeature } from "@/lib/builder/rate-limiter"
 * POST /api/ai/analyze
 *
 * STUB — placeholder implementation. Returns a canned analysis payload so the
 * client can wire up the UI before the real LLM integration lands.
 *
 * Request body: arbitrary JSON (ignored for now).
 * Response body: { analysis: string, score: number, suggestions: string[] }
 *
 * Error handling: every failure path logs to console.error and returns a
 * generic "Internal server error" message — never `err.message` — to avoid
 * leaking internals to the client.
 */
import { NextRequest, NextResponse } from 'next/server'

export async function POST(_req: NextRequest) {
  try {
    // Real implementation will parse the body, call the LLM, and return a
    // structured analysis. For now we return a deterministic placeholder.
    const payload = {
      analysis:
        'Profile looks good. Consider adding a banner, a typing SVG, and a few pinned repositories to make the README more engaging.',
      score: 78,
      suggestions: [
        'Add a 1–2 sentence bio at the top.',
        'Enable the GitHub stats card.',
        'Pin your three most-starred repositories.',
        'Add a “Currently learning” about-fact.',
      ],
    }
    return NextResponse.json(payload)
  } catch (err) {
    console.error('[ai/analyze] failed:', err)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    )
  }
}
