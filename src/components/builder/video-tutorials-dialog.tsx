'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { PlayCircle, Play, Clock } from 'lucide-react'
import {
  Dialog, DialogContent, DialogDescription, DialogHeader,
  DialogTitle, DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'

interface Tutorial {
  id: string
  title: string
  duration: string
  gradient: string
  emoji: string
}

const TUTORIALS: Tutorial[] = [
  { id: 'getting-started', title: 'Getting Started', duration: '2:30', gradient: 'from-rose-500/30 to-orange-500/20', emoji: '🚀' },
  { id: 'tech-stack', title: 'Tech Stack Setup', duration: '1:45', gradient: 'from-emerald-500/30 to-teal-500/20', emoji: '🧱' },
  { id: 'aiml-tools', title: 'AI/ML Tools', duration: '3:00', gradient: 'from-violet-500/30 to-fuchsia-500/20', emoji: '🤖' },
  { id: 'banner-generator', title: 'Banner Generator', duration: '1:20', gradient: 'from-amber-500/30 to-yellow-500/20', emoji: '🖼️' },
  { id: 'deploy-vercel', title: 'Deploy to Vercel', duration: '2:00', gradient: 'from-sky-500/30 to-cyan-500/20', emoji: '⚡' },
  { id: 'share-config', title: 'Share Your Config', duration: '1:10', gradient: 'from-pink-500/30 to-rose-500/20', emoji: '🔗' },
]

export function VideoTutorialsDialog() {
  const [open, setOpen] = React.useState(false)

  const handleClick = (title: string) => {
    toast.info(`"${title}" — Coming soon`, {
      description: 'Video tutorials are being recorded. Check back shortly!',
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          title="Video tutorials"
          data-action="video-tutorials"
        >
          <PlayCircle className="h-3.5 w-3.5" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl p-0 overflow-hidden shadow-2xl">
        <DialogHeader className="p-6 pb-4 border-b border-border bg-gradient-to-br from-primary/5 to-transparent">
          <DialogTitle className="flex items-center gap-2 text-lg">
            <div className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary">
              <PlayCircle className="h-4 w-4" />
            </div>
            Video Tutorials
          </DialogTitle>
          <DialogDescription>
            Short, focused walkthroughs to get the most out of Eramosa. Tap a card to play.
          </DialogDescription>
        </DialogHeader>

        <div className="p-6 max-h-[70vh] overflow-y-auto">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {TUTORIALS.map((t, idx) => (
              <motion.button
                key={t.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04 }}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleClick(t.title)}
                className="group overflow-hidden rounded-xl border border-border bg-card p-0 text-left shadow-sm transition hover:border-primary/40 hover:shadow-md"
              >
                {/* Thumbnail */}
                <div className={`relative aspect-video w-full overflow-hidden bg-gradient-to-br ${t.gradient}`}>
                  <div className="absolute inset-0 grid place-items-center">
                    <span className="text-4xl drop-shadow-sm">{t.emoji}</span>
                  </div>
                  <div className="absolute inset-0 grid place-items-center bg-black/0 transition group-hover:bg-black/20">
                    <div className="grid h-11 w-11 place-items-center rounded-full bg-white/90 text-foreground shadow-lg transition group-hover:scale-110">
                      <Play className="h-4 w-4 translate-x-0.5 fill-current" />
                    </div>
                  </div>
                  <div className="absolute bottom-1.5 right-1.5 flex items-center gap-1 rounded-md bg-black/70 px-1.5 py-0.5 text-[10px] font-medium text-white backdrop-blur">
                    <Clock className="h-2.5 w-2.5" />
                    {t.duration}
                  </div>
                </div>
                {/* Body */}
                <div className="flex items-center justify-between gap-2 p-3">
                  <div className="text-sm font-semibold leading-tight">{t.title}</div>
                  <PlayCircle className="h-4 w-4 shrink-0 text-muted-foreground transition group-hover:text-primary" />
                </div>
              </motion.button>
            ))}
          </div>

          <div className="mt-4 rounded-lg border border-dashed border-border bg-muted/30 p-3 text-center text-xs text-muted-foreground">
            More tutorials added every week — follow along to learn every feature.
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
