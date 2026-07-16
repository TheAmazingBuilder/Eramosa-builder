'use client'

/**
 * MoodPicker — 20 visual moods split into Solid (15) and Gradient (5) sections.
 *
 * Each mood card has:
 *   • a gradient/solid swatch (with the mood emoji on top)
 *   • the mood name
 *   • a short description
 *   • color dots showing the underlying palette
 *
 * Selecting a mood calls `setMood` in the builder store.
 */
import * as React from 'react'
import { Palette, Check } from 'lucide-react'
import {
  Dialog, DialogContent, DialogDescription, DialogHeader,
  DialogTitle, DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { useBuilder, MOODS, type Mood, type MoodId } from '@/lib/builder/builder-store'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import {
  Tooltip, TooltipTrigger, TooltipContent, TooltipProvider,
} from '@/components/ui/tooltip'

/** Short human descriptions — the `Mood` type has no description field. */
const MOOD_DESCRIPTIONS: Record<MoodId, string> = {
  studio: 'Cinematic dark workspace',
  cozy: 'Warm, inviting browns',
  cyberpunk: 'Neon-on-black futurism',
  ocean: 'Deep blue sea calm',
  sunset: 'Romantic dusk hues',
  forest: 'Earth greens and growth',
  candy: 'Playful pastel pinks',
  lavender: 'Soft purple twilight',
  midnight: 'Pure black minimalism',
  'rose-gold': 'Warm metallic accents',
  mint: 'Fresh botanical greens',
  coral: 'Soft sunset corals',
  arctic: 'Cool icy whites',
  volcano: 'Molten red heat',
  grape: 'Juicy purple tones',
  'neon-lime': 'Acidic electric green',
  'gradient-aurora': 'Northern lights sweep',
  'gradient-sunset': 'Warm day-to-night blend',
  'gradient-ocean': 'Cyan-to-blue depth',
  'gradient-fire': 'Red-to-gold blaze',
  'gradient-cotton-candy': 'Pink cotton dream',
}

export function MoodPicker() {
  const [open, setOpen] = React.useState(false)
  const mood = useBuilder((s) => s.mood)
  const setMood = useBuilder((s) => s.setMood)

  const solids = MOODS.filter((m) => !m.isGradient)
  const gradients = MOODS.filter((m) => m.isGradient)

  const handlePick = (id: MoodId, name: string) => {
    setMood(id)
    toast.success(`Mood set: ${name}`)
    setOpen(false)
  }

  return (
    <TooltipProvider>
      <Dialog open={open} onOpenChange={setOpen}>
        <Tooltip>
          <DialogTrigger asChild>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Mood picker">
                <Palette className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
          </DialogTrigger>
          <TooltipContent>Mood picker</TooltipContent>
        </Tooltip>

        <DialogContent className="max-w-2xl overflow-hidden p-0 shadow-2xl">
          <DialogHeader className="border-b border-border bg-gradient-to-br from-primary/5 to-transparent p-6 pb-4">
            <DialogTitle className="flex items-center gap-2 text-lg">
              <div className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary">
                <Palette className="h-4 w-4" />
              </div>
              Pick a mood
            </DialogTitle>
            <DialogDescription>
              Visual themes that recolour your README&apos;s accent and surfaces.
            </DialogDescription>
          </DialogHeader>

          <div className="max-h-[60vh] space-y-6 overflow-y-auto p-6">
            {/* Solid moods */}
            <section>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Solid Moods · {solids.length}
              </h3>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {solids.map((m) => (
                  <MoodCard
                    key={m.id}
                    mood={m}
                    description={MOOD_DESCRIPTIONS[m.id]}
                    selected={mood === m.id}
                    onClick={() => handlePick(m.id, m.name)}
                  />
                ))}
              </div>
            </section>

            {/* Gradient moods */}
            <section>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Gradient Moods · {gradients.length}
              </h3>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {gradients.map((m) => (
                  <MoodCard
                    key={m.id}
                    mood={m}
                    description={MOOD_DESCRIPTIONS[m.id]}
                    selected={mood === m.id}
                    onClick={() => handlePick(m.id, m.name)}
                  />
                ))}
              </div>
            </section>
          </div>
        </DialogContent>
      </Dialog>
    </TooltipProvider>
  )
}

function MoodCard({
  mood, description, selected, onClick,
}: {
  mood: Mood
  description: string
  selected: boolean
  onClick: () => void
}) {
  // Build the swatch background — solid uses bg, gradient uses from→to.
  const swatchStyle: React.CSSProperties = mood.isGradient
    ? { backgroundImage: `linear-gradient(135deg, ${mood.gradientFrom}, ${mood.gradientTo})` }
    : { backgroundColor: mood.bg }

  // Color dots — solid shows bg/surface/accent; gradient shows from/to.
  const dots = mood.isGradient
    ? [mood.gradientFrom, mood.gradientTo].filter(Boolean) as string[]
    : [mood.bg, mood.surface, mood.accent].filter(Boolean) as string[]

  return (
    <button
      type="button"
      onClick={onClick}
      title={mood.name}
      className={cn(
        'group flex flex-col overflow-hidden rounded-lg border-2 text-left transition-all',
        selected
          ? 'border-primary ring-2 ring-primary/40'
          : 'border-border hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md',
      )}
    >
      {/* Swatch */}
      <div
        className="relative flex aspect-video items-center justify-center"
        style={swatchStyle}
      >
        <span className="text-2xl drop-shadow-md">{mood.emoji}</span>
        {selected && (
          <span className="absolute right-1.5 top-1.5 grid h-5 w-5 place-items-center rounded-full bg-primary text-primary-foreground shadow">
            <Check className="h-3 w-3" />
          </span>
        )}
      </div>

      {/* Name + description + dots */}
      <div className="flex flex-1 flex-col gap-1 bg-card p-2.5">
        <div className="flex items-center justify-between gap-1">
          <span className="truncate text-xs font-semibold">{mood.name}</span>
        </div>
        <p className="line-clamp-1 text-[10px] text-muted-foreground">{description}</p>
        <div className="mt-0.5 flex items-center gap-1">
          {dots.map((c, i) => (
            <span
              key={`${c}-${i}`}
              title={c}
              className="h-2.5 w-2.5 rounded-full border border-border/60 shadow-sm"
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
      </div>
    </button>
  )
}

export default MoodPicker
