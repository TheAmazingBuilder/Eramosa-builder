/**
 * AI service — client-side helpers for invoking AI features exposed by the
 * builder's API routes.
 *
 * The actual LLM calls happen server-side (see `src/app/api/ai/route.ts`)
 * because the `z-ai-web-dev-sdk` must run on the server. This module only
 * exposes typed request helpers and a catalog of available features.
 */

export interface AiFeature {
  /** Unique identifier — matches the `feature` query param on the API route. */
  id: 'bio' | 'stubs' | 'headline' | 'summary' | 'translate'
  /** Human-readable label shown in the UI. */
  name: string
  /** Short description of what the feature does. */
  description: string
  /** Emoji or icon glyph used in buttons. */
  icon: string
  /** Longer help text shown in tooltips. */
  hint: string
}

export const AI_FEATURES: AiFeature[] = [
  {
    id: 'bio',
    name: 'Generate bio',
    description: 'Write a polished README bio from a few keywords.',
    icon: '✍️',
    hint: 'Provide your role and interests — we draft a 1–2 sentence bio.',
  },
  {
    id: 'headline',
    name: 'Suggest headline',
    description: 'Brainstorm taglines that match your tone.',
    icon: '🎯',
    hint: 'Get three punchy headline variants based on your bio.',
  },
  {
    id: 'stubs',
    name: 'Fill empty sections',
    description: 'Auto-populate sparse sections with sensible defaults.',
    icon: '🪄',
    hint: 'Generates placeholder content for empty about-facts and projects.',
  },
  {
    id: 'summary',
    name: 'Summarize profile',
    description: 'Condense your profile into a single sentence.',
    icon: '📝',
    hint: 'Produces a one-line elevator pitch for the top of your README.',
  },
  {
    id: 'translate',
    name: 'Translate content',
    description: 'Translate your bio & headlines into another language.',
    icon: '🌍',
    hint: 'Translates greeting, tagline and bio into the selected language.',
  },
]

export interface AiRequestPayload {
  feature: AiFeature['id']
  /** Free-form context — bio text, keywords, target language, etc. */
  context: Record<string, unknown>
}

export interface AiResponseOk {
  ok: true
  result: string
  /** Optional structured data (e.g. multiple headline options). */
  alternatives?: string[]
}

export interface AiResponseErr {
  ok: false
  error: string
  /** Retryable indicates a transient failure (rate limit, network). */
  retryable?: boolean
}

export type AiResponse = AiResponseOk | AiResponseErr

/**
 * Call an AI feature on the server.
 *
 * Always uses a relative path so the gateway can route it correctly.
 * Throws on network errors; returns a typed `AiResponse` for API errors.
 */
export async function callAI(
  feature: AiFeature['id'],
  context: Record<string, unknown> = {},
): Promise<AiResponse> {
  try {
    const res = await fetch('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ feature, context } satisfies AiRequestPayload),
    })

    if (!res.ok) {
      let error = `Request failed (${res.status})`
      let retryable = false
      try {
        const body = (await res.json()) as AiResponseErr
        if (body?.error) error = body.error
        retryable = body?.retryable ?? res.status === 429
      } catch {
        /* ignore parse errors */
      }
      return { ok: false, error, retryable }
    }

    const body = (await res.json()) as AiResponse
    return body
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Network error',
      retryable: true,
    }
  }
}

/** Look up a feature by id. */
export function getAiFeature(id: AiFeature['id']): AiFeature | undefined {
  return AI_FEATURES.find((f) => f.id === id)
}
