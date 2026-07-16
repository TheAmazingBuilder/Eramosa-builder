'use client'

/**
 * AiBioGenerator — generates 3 polished README bios from keywords + role + tone.
 *
 * UI exposes 10 tone presets (each with an emoji). The Generate button calls
 * POST /api/generate-bio three times in parallel (same tone, LLM stochasticity
 * produces variety) and shows the results. The user picks one and it's applied
 * to the builder's `bio` field via `set('bio', selected)`.
 */
import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, Loader2, Wand2, Check, RefreshCw } from 'lucide-react'
import {
  Dialog, DialogContent, DialogDescription, DialogHeader,
  DialogTitle, DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useBuilder } from '@/lib/builder/builder-store'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import {
  Tooltip, TooltipTrigger, TooltipContent, TooltipProvider,
} from '@/components/ui/tooltip'

/** The 10 tone presets shown in the UI, each with an emoji. */
const TONES: { name: Tone; emoji: string }[] = [
  { name: 'Professional', emoji: '💼' },
  { name: 'Casual', emoji: '☕' },
  { name: 'Funny', emoji: '😄' },
  { name: 'Inspirational', emoji: '✨' },
  { name: 'Concise', emoji: '⚡' },
  { name: 'Storytelling', emoji: '📖' },
  { name: 'Technical', emoji: '🔧' },
  { name: 'Humble', emoji: '🙏' },
  { name: 'Bold', emoji: '🔥' },
  { name: 'Minimalist', emoji: '⚪' },
]

type Tone =
  | 'Professional' | 'Casual' | 'Funny' | 'Inspirational' | 'Concise'
  | 'Storytelling' | 'Technical' | 'Humble' | 'Bold' | 'Minimalist'

/** Map UI tone names → the API's snake_case values (see /api/generate-bio). */
function toneToApi(t: Tone): string {
  const map: Record<Tone, string> = {
    Professional: 'professional',
    Casual: 'casual',
    Funny: 'humorous',
    Inspirational: 'inspirational',
    Concise: 'minimalist',
    Storytelling: 'friendly',
    Technical: 'technical',
    Humble: 'minimalist',
    Bold: 'confident',
    Minimalist: 'minimalist',
  }
  return map[t]
}

export function AiBioGenerator() {
  const [open, setOpen] = React.useState(false)
  const [keywords, setKeywords] = React.useState('')
  const [role, setRole] = React.useState('')
  const [tone, setTone] = React.useState<Tone>('Professional')
  const [loading, setLoading] = React.useState(false)
  const [bios, setBios] = React.useState<string[]>([])
  const [error, setError] = React.useState('')

  const setBio = useBuilder((s) => s.set)
  const currentBio = useBuilder((s) => s.bio)

  const generate = async () => {
    setLoading(true)
    setError('')
    setBios([])

    try {
      // Three parallel requests with the same tone — LLM stochasticity
      // (temperature 0.7 on the server) produces three variations.
      const apiTone = toneToApi(tone)
      const results = await Promise.all(
        [0, 1, 2].map(() =>
          fetch('/api/generate-bio', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              keywords: keywords.trim(),
              role: role.trim(),
              tone: apiTone,
              language: 'English',
            }),
          }),
        ),
      )

      const out: string[] = []
      for (const res of results) {
        const data = await res.json().catch(() => null)
        if (!res.ok) {
          throw new Error(data?.error || `Request failed (${res.status})`)
        }
        if (typeof data?.bio === 'string' && data.bio.trim()) {
          out.push(data.bio.trim())
        }
      }
      if (out.length === 0) throw new Error('No bios generated — try again')
      // De-duplicate identical bios so the user always sees distinct choices.
      const unique = Array.from(new Set(out))
      setBios(unique)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Generation failed')
    } finally {
      setLoading(false)
    }
  }

  const apply = (b: string) => {
    setBio('bio', b)
    toast.success('Bio applied to your README')
    setOpen(false)
  }

  return (
    <TooltipProvider>
      <Dialog open={open} onOpenChange={setOpen}>
        <Tooltip>
          <DialogTrigger asChild>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="AI Bio Generator">
                <Wand2 className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
          </DialogTrigger>
          <TooltipContent>AI Bio Generator</TooltipContent>
        </Tooltip>

        <DialogContent className="max-w-lg overflow-hidden p-0 shadow-2xl">
          <DialogHeader className="border-b border-border bg-gradient-to-br from-primary/5 to-transparent p-6 pb-4">
            <DialogTitle className="flex items-center gap-2 text-lg">
              <div className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary">
                <Sparkles className="h-4 w-4" />
              </div>
              AI Bio Generator
            </DialogTitle>
            <DialogDescription>
              Generate three polished bio variations from a few keywords. Pick your favourite.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 p-6">
            <div className="space-y-2">
              <Label htmlFor="bio-role" className="text-xs font-medium">Role / title</Label>
              <Input
                id="bio-role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="backend engineer, designer who codes, dev advocate…"
                className="rounded-lg"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="bio-keywords" className="text-xs font-medium">
                Keywords &amp; interests
              </Label>
              <Textarea
                id="bio-keywords"
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
                placeholder="distributed systems, clean APIs, open source, coffee, Rust…"
                rows={3}
                className="resize-none rounded-lg"
              />
              <p className="text-[11px] text-muted-foreground">
                Comma-separated — these get woven into the bio.
              </p>
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-medium">Tone</Label>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-5">
                {TONES.map((t) => (
                  <button
                    key={t.name}
                    type="button"
                    onClick={() => setTone(t.name)}
                    className={cn(
                      'flex items-center justify-center gap-1 rounded-md border px-2 py-1.5 text-[11px] font-medium transition',
                      tone === t.name
                        ? 'border-primary/40 bg-primary/10 text-primary'
                        : 'border-border bg-background hover:bg-muted/40',
                    )}
                  >
                    <span aria-hidden>{t.emoji}</span>
                    {t.name}
                  </button>
                ))}
              </div>
            </div>

            <Button
              type="button"
              onClick={generate}
              disabled={loading}
              className="w-full gap-2"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              {loading ? 'Generating…' : 'Generate 3 bios'}
            </Button>

            <AnimatePresence mode="wait">
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-xs text-destructive"
                >
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            {bios.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-medium">
                    Suggestions ({bios.length})
                  </Label>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={generate}
                    disabled={loading}
                    className="h-7 gap-1.5 px-2 text-[11px]"
                  >
                    <RefreshCw className="h-3 w-3" />
                    Regenerate
                  </Button>
                </div>
                <div className="space-y-2">
                  {bios.map((b, i) => (
                    <motion.button
                      key={`${b}-${i}`}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.06 }}
                      type="button"
                      onClick={() => apply(b)}
                      className={cn(
                        'group flex w-full items-start gap-3 rounded-lg border p-3 text-left transition',
                        b === currentBio
                          ? 'border-primary/40 bg-primary/5'
                          : 'border-border bg-card hover:border-primary/30 hover:bg-muted/30',
                      )}
                    >
                      <p className="flex-1 text-xs leading-relaxed text-foreground">{b}</p>
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary opacity-0 transition group-hover:opacity-100" />
                    </motion.button>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-lg border border-border/60 bg-muted/30 p-3 text-[11px] text-muted-foreground">
              <span className="font-medium text-foreground">Tip:</span>{' '}
              Generated bios are short (1–3 sentences). Edit them further in the About step.
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </TooltipProvider>
  )
}

export default AiBioGenerator
