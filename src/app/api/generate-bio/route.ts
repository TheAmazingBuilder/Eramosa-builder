/**
 * POST /api/generate-bio
 *
 * Generates a polished README bio from a few keywords using the ZAI LLM.
 *
 * Request body (JSON):
 *   - keywords: string  (max 2000 chars — the raw material to weave in)
 *   - role:     string  (max 100 chars — e.g. "backend engineer")
 *   - tone:     enum    (one of 10 tone presets, see below)
 *   - language: string  (max 50 chars — target language for the bio)
 *
 * Defenses:
 *   - Zod validation on every field before any work happens.
 *   - Rate limited to 5 requests/minute per IP (rate-limiter.ts `aiBio`).
 *   - ZAI is instantiated lazily and only after validation passes.
 *   - Errors return a generic message — never `err.message` — to avoid
 *     leaking SDK internals to the client.
 */
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import ZAI from 'z-ai-web-dev-sdk'
import { checkFeature } from '@/lib/builder/rate-limiter'

/** The 10 supported tone presets — kept in sync with the client picker. */
const TONES = [
  'professional',
  'casual',
  'friendly',
  'witty',
  'inspirational',
  'technical',
  'humorous',
  'minimalist',
  'enthusiastic',
  'confident',
] as const

const BodySchema = z.object({
  keywords: z.string().trim().max(2000).optional().default(''),
  role: z.string().trim().max(100).optional().default(''),
  tone: z.enum(TONES).optional().default('professional'),
  language: z.string().trim().max(50).optional().default('English'),
})

/** Extract the client IP from the request, falling back to "unknown". */
function getClientIp(req: NextRequest): string {
  const xff = req.headers.get('x-forwarded-for')
  if (xff) {
    const first = xff.split(',')[0]?.trim()
    if (first) return first
  }
  return req.headers.get('x-real-ip') ?? 'unknown'
}

export async function POST(req: NextRequest) {
  // 1. Rate-limit check — keyed by IP. 5 requests/minute per the `aiBio` preset.
  const ip = getClientIp(req)
  const rl = checkFeature('aiBio', ip)
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Too many requests. Please try again shortly.' },
      {
        status: 429,
        headers: {
          'Retry-After': String(Math.max(1, Math.ceil((rl.resetAt - Date.now()) / 1000))),
          'X-RateLimit-Remaining': String(rl.remaining),
          'X-RateLimit-Reset': String(rl.resetAt),
        },
      },
    )
  }

  // 2. Parse + validate the body.
  let parsed: z.infer<typeof BodySchema>
  try {
    const raw = await req.json()
    parsed = BodySchema.parse(raw)
  } catch {
    return NextResponse.json(
      { error: 'Invalid request body.' },
      { status: 400 },
    )
  }

  const { keywords, role, tone, language } = parsed

  // 3. Build the LLM prompt.
  const systemPrompt =
    'You are a concise, talented copywriter who writes GitHub profile bios. ' +
    'You output ONLY the bio text — no quotes, no headings, no markdown. ' +
    'Keep it to 1–3 sentences (under 60 words).'

  const userParts: string[] = []
  if (role) userParts.push(`Role/title: ${role}`)
  if (keywords) userParts.push(`Key interests/skills to weave in: ${keywords}`)
  userParts.push(`Tone: ${tone}`)
  userParts.push(`Output language: ${language}`)
  userParts.push('Write the bio now. Output only the bio, nothing else.')

  // 4. Call the LLM. Any failure → generic 500 (no message leakage).
  try {
    const zai = await ZAI.create()
    const completion = await zai.chat.completions.create({
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userParts.join('\n') },
      ],
      // Lower temperature keeps bios on-topic; the SDK may ignore the field.
      temperature: 0.7,
    })

    const text: string =
      completion?.choices?.[0]?.message?.content ??
      completion?.choices?.[0]?.text ??
      (typeof completion === 'string' ? completion : '')

    const bio = (text || '').trim()
    if (!bio) {
      return NextResponse.json(
        { error: 'The model returned an empty response. Please try again.' },
        { status: 502 },
      )
    }

    return NextResponse.json({ bio })
  } catch (err) {
    // Log full detail server-side; surface only a generic message to clients.
    console.error('[generate-bio] LLM call failed:', err)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    )
  }
}
