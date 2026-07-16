/**
import { checkFeature } from "@/lib/builder/rate-limiter"
 * POST /api/ai/translate
 *
 * STUB — placeholder implementation. Returns a canned translation payload so
 * the client can wire up the UI before the real LLM integration lands.
 *
 * Request body: { text?: string, targetLanguage?: string } (ignored for now).
 * Response body: { translation: string, sourceLanguage: string, targetLanguage: string }
 *
 * Error handling: every failure path logs to console.error and returns a
 * generic "Internal server error" message — never `err.message`.
 */
import { NextRequest, NextResponse } from 'next/server'

export async function POST(_req: NextRequest) {
  try {
    // Real implementation will call the LLM with a translate prompt. For now
    // we return a deterministic placeholder so the UI flow is testable.
    const payload = {
      translation: 'Ingénieur logiciel passionné par les APIs propres et les boucles de feedback rapides.',
      sourceLanguage: 'English',
      targetLanguage: 'French',
    }
    return NextResponse.json(payload)
  } catch (err) {
    console.error('[ai/translate] failed:', err)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    )
  }
}
