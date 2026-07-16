'use client'

import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MessageCircle, Send, Heart, CornerDownLeft } from 'lucide-react'
import {
  Dialog, DialogContent, DialogDescription, DialogHeader,
  DialogTitle, DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

interface Comment {
  id: string
  username: string
  text: string
  timestamp: string
  likes: number
  accent: string
}

const INITIAL_COMMENTS: Comment[] = [
  {
    id: 'c1',
    username: 'octocat',
    text: 'This is the cleanest README builder I have used. The live preview alone is worth it!',
    timestamp: '2h ago',
    likes: 24,
    accent: 'from-violet-500/30 to-fuchsia-500/20',
  },
  {
    id: 'c2',
    username: 'sindresorhus',
    text: 'Love the add-on system. The typing animation + snake graph combo looks fantastic.',
    timestamp: '5h ago',
    likes: 17,
    accent: 'from-rose-500/30 to-pink-500/20',
  },
  {
    id: 'c3',
    username: 'gaearon',
    text: 'Being able to share a config URL with my team is genuinely useful. Great work.',
    timestamp: '1d ago',
    likes: 31,
    accent: 'from-sky-500/30 to-cyan-500/20',
  },
]

export function CommentsDialog() {
  const [open, setOpen] = React.useState(false)
  const [comments, setComments] = React.useState<Comment[]>(INITIAL_COMMENTS)
  const [draft, setDraft] = React.useState('')
  const [liked, setLiked] = React.useState<Set<string>>(new Set())

  const handleSubmit = () => {
    if (!draft.trim()) {
      toast.error('Write something first')
      return
    }
    const newComment: Comment = {
      id: `c-${Date.now()}`,
      username: 'you',
      text: draft.trim(),
      timestamp: 'just now',
      likes: 0,
      accent: 'from-primary/30 to-primary/10',
    }
    setComments((prev) => [newComment, ...prev])
    setDraft('')
    toast.success('Comment posted (demo)', {
      description: 'In production this would persist to the community feed.',
    })
  }

  const toggleLike = (id: string) => {
    setLiked((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          title="Feedback & comments"
          data-action="comments"
        >
          <MessageCircle className="h-3.5 w-3.5" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg p-0 overflow-hidden shadow-2xl">
        <DialogHeader className="p-6 pb-4 border-b border-border bg-gradient-to-br from-primary/5 to-transparent">
          <DialogTitle className="flex items-center gap-2 text-lg">
            <div className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary">
              <MessageCircle className="h-4 w-4" />
            </div>
            Feedback &amp; Comments
          </DialogTitle>
          <DialogDescription>
            Share your thoughts, request features, or just say hi. Comments are demo-only — they reset on refresh.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 p-6 max-h-[70vh] overflow-y-auto">
          {/* Compose */}
          <div className="rounded-xl border border-border bg-card p-3 space-y-2 shadow-sm">
            <Label htmlFor="comment-input" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Post a comment
            </Label>
            <Textarea
              id="comment-input"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="What do you think of Eramosa?"
              className="min-h-16 text-sm"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleSubmit()
              }}
            />
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                <CornerDownLeft className="h-2.5 w-2.5" />
                ⌘ + Enter to post
              </span>
              <Button onClick={handleSubmit} size="sm" className="gap-1.5">
                <Send className="h-3.5 w-3.5" />
                Post
              </Button>
            </div>
          </div>

          {/* List */}
          <div className="space-y-2">
            <AnimatePresence initial={false}>
              {comments.map((c) => {
                const isLiked = liked.has(c.id)
                return (
                  <motion.div
                    key={c.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="flex gap-3 rounded-xl border border-border bg-card p-3 shadow-sm"
                  >
                    <img
                      src={`https://github.com/${c.username}.png`}
                      alt={`${c.username} avatar`}
                      className="h-8 w-8 shrink-0 rounded-full border border-border bg-muted"
                      loading="lazy"
                      onError={(e) => {
                        const t = e.currentTarget
                        t.style.visibility = 'hidden'
                      }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold">@{c.username}</span>
                        <span className="text-[10px] text-muted-foreground">{c.timestamp}</span>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                        {c.text}
                      </p>
                      <button
                        type="button"
                        onClick={() => toggleLike(c.id)}
                        className={cn(
                          'mt-1.5 flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium transition',
                          isLiked
                            ? 'text-rose-500 hover:bg-rose-500/10'
                            : 'text-muted-foreground hover:bg-muted',
                        )}
                        aria-pressed={isLiked}
                        aria-label="Like comment"
                      >
                        <Heart className={cn('h-3 w-3', isLiked && 'fill-current')} />
                        {c.likes + (isLiked ? 1 : 0)}
                      </button>
                    </div>
                  </motion.div>
                )
              })}
            </AnimatePresence>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
