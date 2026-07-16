'use client'

import { motion } from 'framer-motion'
import { Check, AtSign, User, Type, Sparkles } from 'lucide-react'
import { useBuilder } from '@/lib/builder/builder-store'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const HEADLINE_COLORS = [
  '#2f81f7', '#a371f7', '#f778ba', '#3fb950', '#e3b341',
  '#ff7b72', '#56d4dd', '#ff9bce', '#79c0ff', '#d2a8ff',
]

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.05, delayChildren: 0.05 },
  },
}
const item = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3 } },
}

export function StepIdentity() {
  const username = useBuilder((s) => s.username)
  const greeting = useBuilder((s) => s.greeting)
  const tagline = useBuilder((s) => s.tagline)
  const tagline2 = useBuilder((s) => s.tagline2)
  const headlineColor = useBuilder((s) => s.headlineColor)
  const set = useBuilder((s) => s.set)

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      <motion.div variants={item} className="space-y-2">
        <div className="flex items-center gap-2">
          <div className="grid h-7 w-7 place-items-center rounded-lg bg-primary/10 text-primary">
            <User className="h-3.5 w-3.5" />
          </div>
          <h2 className="text-xl font-semibold tracking-tight">Let's start with the basics</h2>
        </div>
        <p className="text-sm text-muted-foreground">
          Your username powers the live widgets. The header is the big line at the top; the headlines are the small animated lines beneath it.
        </p>
      </motion.div>

      <motion.div variants={item} className="space-y-2">
        <Label htmlFor="f_username" className="flex items-center gap-1.5 text-xs font-medium">
          <span className="text-primary">●</span>
          GitHub username
          <span className="font-normal text-muted-foreground">— powers stats cards & widgets</span>
        </Label>
        <div className="group flex items-stretch overflow-hidden rounded-xl border border-border bg-card shadow-sm transition focus-within:border-primary/50 focus-within:shadow-md focus-within:ring-4 focus-within:ring-primary/10">
          <span className="grid place-items-center border-r border-border bg-muted/40 px-3 font-mono text-xs text-muted-foreground">
            github.com/
          </span>
          <Input
            id="f_username"
            value={username}
            onChange={(e) => set('username', e.target.value.replace(/\s+/g, ''))}
            placeholder="yourusername"
            className="border-0 bg-transparent shadow-none focus-visible:ring-0"
            autoComplete="off"
            spellCheck={false}
          />
        </div>
      </motion.div>

      <motion.div variants={item} className="space-y-2">
        <Label htmlFor="f_greeting" className="flex items-center gap-1.5 text-xs font-medium">
          <Type className="h-3 w-3 text-primary" />
          Header
          <span className="font-normal text-muted-foreground">— the big line at the top</span>
        </Label>
        <Input
          id="f_greeting"
          value={greeting}
          onChange={(e) => set('greeting', e.target.value)}
          placeholder="Hi 👋, I'm"
          autoComplete="off"
          className="rounded-xl shadow-sm"
        />
        <p className="text-xs text-muted-foreground">
          Type your name after it (e.g. &quot;Hi 👋, I&apos;m Anurag&quot;), replace it entirely, or clear it to hide the header.
        </p>
      </motion.div>

      <motion.div variants={item} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="f_tagline" className="text-xs font-medium">
            Headline 1
            <span className="font-normal text-muted-foreground"> — small line under your name</span>
          </Label>
          <Input
            id="f_tagline"
            value={tagline}
            onChange={(e) => set('tagline', e.target.value)}
            placeholder="I build things for the web"
            className="rounded-xl shadow-sm"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="f_tagline2" className="text-xs font-medium">
            Headline 2
            <span className="font-normal text-muted-foreground"> — optional, adds a second animated line</span>
          </Label>
          <Input
            id="f_tagline2"
            value={tagline2}
            onChange={(e) => set('tagline2', e.target.value)}
            placeholder="Turning coffee into clean code"
            className="rounded-xl shadow-sm"
          />
        </div>
      </motion.div>

      <motion.div variants={item} className="space-y-3">
        <Label className="flex items-center gap-1.5 text-xs font-medium">
          <Sparkles className="h-3 w-3 text-primary" />
          Headline color
          <span className="font-normal text-muted-foreground">— for the animated lines</span>
        </Label>
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card p-3 shadow-sm">
          {HEADLINE_COLORS.map((hex) => (
            <button
              key={hex}
              type="button"
              title={hex}
              onClick={() => set('headlineColor', hex)}
              className="relative h-8 w-8 rounded-lg border border-border/50 transition-all hover:scale-110 hover:border-border"
              style={{ background: hex }}
            >
              {headlineColor.toLowerCase() === hex.toLowerCase() && (
                <Check className="absolute inset-0 m-auto h-4 w-4 text-white drop-shadow-md" />
              )}
            </button>
          ))}
          <div className="mx-1 h-6 w-px bg-border" />
          <label
            className="relative grid h-8 w-8 cursor-pointer place-items-center overflow-hidden rounded-lg border border-border/50 bg-[conic-gradient(red,orange,yellow,lime,cyan,blue,magenta,red)]"
            title="Custom color"
          >
            <input
              type="color"
              value={headlineColor}
              onChange={(e) => set('headlineColor', e.target.value)}
              className="absolute inset-0 cursor-pointer opacity-0"
            />
            <AtSign className="h-3 w-3 text-white drop-shadow" />
          </label>
          <input
            type="text"
            value={headlineColor}
            onChange={(e) => {
              const v = e.target.value
              if (/^#?[0-9a-fA-F]{0,6}$/.test(v)) set('headlineColor', v.startsWith('#') ? v : `#${v}`)
            }}
            className="h-8 w-24 rounded-lg border border-border bg-background px-2.5 font-mono text-xs uppercase"
          />
        </div>
      </motion.div>
    </motion.div>
  )
}
