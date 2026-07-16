'use client'

/**
 * PresetPicker — 12 pre-built README templates in a 2-column grid.
 *
 * Each card shows the preset emoji, name, description, and up to 4 tech tags
 * (with a "+N" overflow chip when there are more). Selecting a preset calls
 * `loadPreset` with the preset's data, keeping the current username so the
 * user's GitHub handle isn't overwritten.
 */
import * as React from 'react'
import { motion } from 'framer-motion'
import { LayoutTemplate, Check } from 'lucide-react'
import {
  Dialog, DialogContent, DialogDescription, DialogHeader,
  DialogTitle, DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { PRESETS, Preset } from '@/lib/builder/presets'
import { useBuilder } from '@/lib/builder/builder-store'
import { toast } from 'sonner'
import {
  Tooltip, TooltipTrigger, TooltipContent, TooltipProvider,
} from '@/components/ui/tooltip'

export function PresetPicker() {
  const [open, setOpen] = React.useState(false)
  const loadPreset = useBuilder((s) => s.loadPreset)
  const username = useBuilder((s) => s.username)

  const handleSelect = (preset: Preset) => {
    // Preserve the user's username — presets never overwrite it.
    loadPreset({ ...preset.data, username })
    toast.success(`Loaded "${preset.name}" preset`)
    setOpen(false)
  }

  return (
    <TooltipProvider>
      <Dialog open={open} onOpenChange={setOpen}>
        <Tooltip>
          <DialogTrigger asChild>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Templates">
                <LayoutTemplate className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
          </DialogTrigger>
          <TooltipContent>Templates</TooltipContent>
        </Tooltip>

        <DialogContent className="max-w-3xl p-0 overflow-hidden shadow-2xl">
          <DialogHeader className="border-b border-border bg-gradient-to-br from-primary/5 to-transparent p-6 pb-4">
            <DialogTitle className="flex items-center gap-2 text-lg">
              <div className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary">
                <LayoutTemplate className="h-4 w-4" />
              </div>
              Choose a template
            </DialogTitle>
            <DialogDescription>
              Start from a pre-built README tailored to your role. Customize everything after.
            </DialogDescription>
          </DialogHeader>

          <div className="grid max-h-[60vh] gap-3 overflow-y-auto p-6 sm:grid-cols-2">
            {PRESETS.map((preset, idx) => (
              <motion.button
                key={preset.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04 }}
                type="button"
                onClick={() => handleSelect(preset)}
                className="group relative flex items-start gap-3 rounded-xl border border-border bg-card p-4 text-left shadow-sm transition-all hover:border-primary/40 hover:shadow-md"
              >
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-muted text-xl">
                  {preset.emoji}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold">{preset.name}</span>
                    {preset.id === 'developer' && (
                      <span className="rounded-full bg-primary/10 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-primary">
                        POPULAR
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                    {preset.description}
                  </p>
                  {preset.data.selectedTech && preset.data.selectedTech.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {preset.data.selectedTech.slice(0, 4).map((tech) => (
                        <span
                          key={tech}
                          className="rounded-full bg-muted px-1.5 py-0.5 font-mono text-[9px] text-muted-foreground"
                        >
                          {tech}
                        </span>
                      ))}
                      {preset.data.selectedTech.length > 4 && (
                        <span className="rounded-full bg-muted px-1.5 py-0.5 font-mono text-[9px] text-muted-foreground">
                          +{preset.data.selectedTech.length - 4}
                        </span>
                      )}
                    </div>
                  )}
                </div>
                <Check className="h-4 w-4 shrink-0 text-primary opacity-0 transition group-hover:opacity-100" />
              </motion.button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </TooltipProvider>
  )
}

export default PresetPicker
