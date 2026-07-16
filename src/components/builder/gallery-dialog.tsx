'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { Users, Heart, Eye, ExternalLink, Sparkles, Star } from 'lucide-react'
import {
  Dialog, DialogContent, DialogDescription, DialogHeader,
  DialogTitle, DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

interface GalleryItem {
  username: string
  likes: number
  accent: string
  tagline: string
}

const GALLERY: GalleryItem[] = [
  { username: 'octocat', likes: 1248, accent: 'from-violet-500/30 to-fuchsia-500/20', tagline: 'Building the open web' },
  { username: 'torvalds', likes: 2104, accent: 'from-emerald-500/30 to-teal-500/20', tagline: 'Talk is cheap. Show me the code.' },
  { username: 'gaearon', likes: 1873, accent: 'from-sky-500/30 to-cyan-500/20', tagline: 'Working on React' },
  { username: 'tj', likes: 1490, accent: 'from-amber-500/30 to-orange-500/20', tagline: 'Founder, maker, tinkerer' },
  { username: 'sindresorhus', likes: 1922, accent: 'from-rose-500/30 to-pink-500/20', tagline: 'Open-source maintainer' },
  { username: 'addyosmani', likes: 1611, accent: 'from-indigo-500/30 to-blue-500/20', tagline: 'Engineering lead, Chrome' },
]

export function GalleryDialog() {
  const [open, setOpen] = React.useState(false)
  const [liked, setLiked] = React.useState<Set<string>>(new Set())

  const toggleLike = (username: string) => {
    setLiked((prev) => {
      const next = new Set(prev)
      if (next.has(username)) next.delete(username)
      else next.add(username)
      return next
    })
  }

  const handleSubmit = () => {
    toast.info('Submit your README — Coming soon', {
      description: 'Community submissions open shortly. Stay tuned!',
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          title="Community gallery"
          data-action="gallery"
        >
          <Users className="h-3.5 w-3.5" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl p-0 overflow-hidden shadow-2xl">
        <DialogHeader className="p-6 pb-4 border-b border-border bg-gradient-to-br from-primary/5 to-transparent">
          <DialogTitle className="flex items-center gap-2 text-lg">
            <div className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary">
              <Users className="h-4 w-4" />
            </div>
            Community Gallery
          </DialogTitle>
          <DialogDescription>
            Browse standout README profiles from the community. Like the ones you love — submit yours to be featured.
          </DialogDescription>
        </DialogHeader>

        <div className="p-6 max-h-[70vh] overflow-y-auto">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {GALLERY.map((item, idx) => {
              const isLiked = liked.has(item.username)
              return (
                <motion.div
                  key={item.username}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.04 }}
                  className="group overflow-hidden rounded-xl border border-border bg-card p-0 shadow-sm transition hover:border-primary/40 hover:shadow-md"
                >
                  {/* Banner */}
                  <div className={cn('relative h-16 w-full bg-gradient-to-br', item.accent)}>
                    <img
                      src={`https://github.com/${item.username}.png`}
                      alt={`${item.username}'s avatar`}
                      className="absolute -bottom-5 left-3 h-11 w-11 rounded-full border-2 border-card bg-muted shadow-sm"
                      loading="lazy"
                      onError={(e) => {
                        ;(e.currentTarget as HTMLImageElement).style.visibility = 'hidden'
                      }}
                    />
                  </div>
                  {/* Body */}
                  <div className="p-3 pt-7">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-semibold truncate">@{item.username}</span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-muted-foreground line-clamp-1">
                      {item.tagline}
                    </p>

                    <div className="mt-2.5 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => toggleLike(item.username)}
                        className={cn(
                          'flex items-center gap-1 rounded-md px-1.5 py-1 text-xs font-medium transition',
                          isLiked
                            ? 'text-rose-500 hover:bg-rose-500/10'
                            : 'text-muted-foreground hover:bg-muted',
                        )}
                        aria-pressed={isLiked}
                        aria-label={`Like @${item.username}'s README`}
                      >
                        <Heart className={cn('h-3.5 w-3.5', isLiked && 'fill-current')} />
                        {(item.likes + (isLiked ? 1 : 0)).toLocaleString()}
                      </button>
                      <a
                        href={`https://github.com/${item.username}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 rounded-md border border-border bg-background px-2 py-1 text-[11px] font-medium transition hover:bg-muted"
                      >
                        <Eye className="h-3 w-3" />
                        View
                      </a>
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </div>

          {/* Submit CTA */}
          <motion.button
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            onClick={handleSubmit}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-primary/40 bg-primary/5 py-3 text-sm font-medium text-primary transition hover:bg-primary/10"
          >
            <Sparkles className="h-4 w-4" />
            Submit your README
            <ExternalLink className="h-3 w-3" />
          </motion.button>

          <div className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
            <Star className="h-3 w-3" />
            Featured weekly · {GALLERY.reduce((sum, g) => sum + g.likes, 0).toLocaleString()} total likes
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
