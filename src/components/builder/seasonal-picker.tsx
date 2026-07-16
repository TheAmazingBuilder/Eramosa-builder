'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { Calendar, Check } from 'lucide-react'
import {
  Dialog, DialogContent, DialogDescription, DialogHeader,
  DialogTitle, DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { useBuilder, SEASONAL_THEMES } from '@/lib/builder/builder-store'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

export function SeasonalPicker() {
  const [open, setOpen] = React.useState(false)
  const seasonal = useBuilder((s) => s.seasonal.theme)
  const setSeasonal = useBuilder((s) => s.setSeasonal)

  const current = SEASONAL_THEMES.find((t) => t.id === seasonal)

  const handleSelect = (id: typeof seasonal) => {
    setSeasonal({ theme: id, enabled: id !== 'none' })
    const theme = SEASONAL_THEMES.find((t) => t.id === id)
    toast.success(`${theme?.emoji} Applied "${theme?.name}" seasonal theme`)
    setOpen(false)
  }

  // Auto-detect current season for display
  const month = new Date().getMonth()
  let detectedSeason = 'None'
  if (month === 9) detectedSeason = 'Halloween 🎃'
  else if (month === 11) detectedSeason = 'Christmas 🎄'
  else if (month >= 5 && month <= 7) detectedSeason = 'Summer ☀️'
  else if (month >= 2 && month <= 4) detectedSeason = 'Spring 🌸'

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          title="Seasonal themes"
          data-action="seasonal"
        >
          <span className="text-base leading-none">{current?.emoji || '🗓️'}</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg p-0 overflow-hidden shadow-2xl">
        <DialogHeader className="p-6 pb-4 border-b border-border bg-gradient-to-br from-primary/5 to-transparent">
          <DialogTitle className="flex items-center gap-2 text-lg">
            <div className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary">
              <Calendar className="h-4 w-4" />
            </div>
            Seasonal themes
          </DialogTitle>
          <DialogDescription>
            Pick a seasonal accent palette or let Eramosa auto-detect based on the current month. Currently detected: <strong>{detectedSeason}</strong>
          </DialogDescription>
        </DialogHeader>

        <div className="grid max-h-[60vh] gap-2 overflow-y-auto p-6 sm:grid-cols-2">
          {SEASONAL_THEMES.map((t, idx) => (
            <motion.button
              key={t.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.03 }}
              type="button"
              onClick={() => handleSelect(t.id)}
              className={cn(
                'group relative flex items-start gap-3 rounded-xl border bg-card p-3 text-left shadow-sm transition-all hover:shadow-md',
                seasonal === t.id ? 'border-primary ring-2 ring-primary/20' : 'border-border hover:border-primary/40',
              )}
            >
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-muted text-lg">
                {t.emoji}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-medium">{t.name}</span>
                  {seasonal === t.id && <Check className="h-3.5 w-3.5 text-primary" />}
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground line-clamp-1">{t.description}</p>
                {t.accentColor && (
                  <div className="mt-1.5 flex items-center gap-1">
                    <span className="h-3 w-3 rounded-full border border-border" style={{ background: t.accentColor }} />
                    <span className="h-3 w-3 rounded-full border border-border" style={{ background: t.headlineColor }} />
                  </div>
                )}
              </div>
            </motion.button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  )
}
