/**
import { checkFeature } from "@/lib/builder/rate-limiter"
 * POST /api/ai/suggest-tech
 *
 * STUB — placeholder implementation. Returns a canned list of technology
 * suggestions so the client can wire up the UI before the real LLM
 * integration lands.
 *
 * Request body: { bio?: string, role?: string } (ignored for now).
 * Response body: { technologies: string[], categories: string[] }
 *
 * Error handling: every failure path logs to console.error and returns a
 * generic "Internal server error" message — never `err.message`.
 */
import { NextRequest, NextResponse } from 'next/server'

export async function POST(_req: NextRequest) {
  try {
    // Real implementation will inspect the bio/role and recommend relevant
    // technologies from the catalog. For now we return a placeholder list.
    const payload = {
      technologies: [
        'TypeScript',
        'React',
        'Next.js',
        'Node.js',
        'Tailwind CSS',
        'PostgreSQL',
        'Docker',
        'GitHub Actions',
      ],
      categories: ['Frontend', 'Backend', 'DevOps & Cloud'],
    }
    return NextResponse.json(payload)
  } catch (err) {
    console.error('[ai/suggest-tech] failed:', err)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    )
  }
}
