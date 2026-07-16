'use client'

import { motion } from 'framer-motion'
import { Plus, X, ExternalLink, Share2 } from 'lucide-react'
import { SOCIAL_CATALOG, getSocial, buildSocialUrl, socialBadgeUrl } from '@/lib/builder/social-catalog'
import { useBuilder } from '@/lib/builder/builder-store'
import { Button } from '@/components/ui/button'
import {
  Popover, PopoverContent, PopoverTrigger,
} from '@/components/ui/popover'
import { ScrollArea } from '@/components/ui/scroll-area'

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.04, delayChildren: 0.05 } },
}
const item = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3 } },
}

export function StepSocials() {
  const socials = useBuilder((s) => s.socials)
  const setSocial = useBuilder((s) => s.setSocial)
  const addSocial = useBuilder((s) => s.addSocial)
  const removeSocial = useBuilder((s) => s.removeSocial)

  const available = SOCIAL_CATALOG.filter(
    (p) => !socials.some((x) => x.id === p.id),
  )

  const filledCount = socials.filter((s) => s.value.trim()).length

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
            <Share2 className="h-3.5 w-3.5" />
          </div>
          <h2 className="text-xl font-semibold tracking-tight">Social links</h2>
          {filledCount > 0 && (
            <span className="rounded-full bg-primary/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-primary">
              {filledCount} live
            </span>
          )}
        </div>
        <p className="text-sm text-muted-foreground">
          Add your handles across the web. Each becomes a branded badge that links to your profile.
        </p>
      </motion.div>

      {socials.length === 0 && (
        <motion.div variants={item} className="rounded-xl border border-dashed border-border py-12 text-center">
          <Share2 className="mx-auto mb-3 h-8 w-8 text-muted-foreground/50" />
          <p className="text-sm text-muted-foreground">
            No social links yet — add your first one below.
          </p>
        </motion.div>
      )}

      <div className="space-y-3">
        {socials.map((link) => {
          const p = getSocial(link.id)
          if (!p) return null
          const url = buildSocialUrl(p, link.value.trim())
          return (
            <motion.div
              key={link.id}
              variants={item}
              className="group flex items-start gap-3 rounded-xl border border-border bg-card p-3 shadow-sm transition hover:border-primary/30 hover:shadow"
            >
              <div
                className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-white shadow-sm"
                style={{ background: `#${p.color}` }}
              >
                <BadgeLogo id={p.id} />
              </div>
              <div className="flex-1 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    {p.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeSocial(link.id)}
                    className="rounded p-1 text-muted-foreground opacity-0 transition hover:bg-destructive/10 hover:text-destructive group-hover:opacity-100"
                    aria-label={`Remove ${p.name}`}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="flex items-stretch overflow-hidden rounded-lg border border-border bg-background shadow-sm transition focus-within:border-primary/50 focus-within:ring-4 focus-within:ring-primary/10">
                  {!p.isUrl && (
                    <span className="grid place-items-center border-r border-border bg-muted/40 px-2.5 font-mono text-[10px] text-muted-foreground">
                      {p.urlPrefix.replace('https://', '').replace('mailto:', '')}
                    </span>
                  )}
                  <input
                    value={link.value}
                    onChange={(e) => setSocial(link.id, e.target.value)}
                    placeholder={p.placeholder}
                    className="h-9 flex-1 border-0 bg-transparent px-3 text-sm shadow-none focus:outline-none focus:ring-0"
                    spellCheck={false}
                    autoComplete="off"
                  />
                  {url && (
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="grid place-items-center border-l border-border bg-muted/30 px-2.5 text-muted-foreground transition hover:bg-muted hover:text-foreground"
                      title="Open profile"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
                <div className="flex items-center gap-2 rounded-md bg-muted/30 px-2.5 py-1.5">
                  <img
                    src={socialBadgeUrl(p)}
                    alt={p.name}
                    className="h-5"
                  />
                  <span className="text-[10px] text-muted-foreground">badge preview</span>
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>

      {available.length > 0 && (
        <motion.div variants={item}>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="w-full gap-2 border-dashed rounded-xl py-6 shadow-sm">
                <Plus className="h-4 w-4" />
                Add a platform
                <span className="ml-1 rounded-full bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                  {available.length} available
                </span>
              </Button>
            </PopoverTrigger>
            <PopoverContent align="center" className="w-80 p-3 shadow-2xl">
              <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Add a platform
              </div>
              <ScrollArea className="h-80 pr-2">
                <div className="grid grid-cols-2 gap-1.5">
                  {available.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => addSocial(p.id)}
                      className="flex items-center gap-2 rounded-lg border border-border bg-background px-2.5 py-2 text-left text-xs font-medium shadow-sm transition hover:border-primary/40 hover:bg-muted/40 hover:shadow"
                    >
                      <span
                        className="grid h-6 w-6 place-items-center rounded text-white"
                        style={{ background: `#${p.color}` }}
                      >
                        <BadgeLogo id={p.id} small />
                      </span>
                      <span className="truncate">{p.name}</span>
                    </button>
                  ))}
                </div>
              </ScrollArea>
            </PopoverContent>
          </Popover>
        </motion.div>
      )}
    </motion.div>
  )
}

function BadgeLogo({ id, small }: { id: string; small?: boolean }) {
  const size = small ? 12 : 16
  const glyph = (() => {
    switch (id) {
      case 'github': return 'GH'
      case 'twitter': return 'X'
      case 'linkedin': return 'in'
      case 'youtube': return 'YT'
      case 'instagram': return 'IG'
      case 'twitch': return 'TW'
      case 'discord': return 'DC'
      case 'devto': return 'DEV'
      case 'hashnode': return '#'
      case 'medium': return 'M'
      case 'stackoverflow': return 'SO'
      case 'reddit': return 'R'
      case 'telegram': return 'TG'
      case 'mastodon': return 'M'
      case 'behance': return 'Be'
      case 'dribbble': return 'Dr'
      case 'codepen': return 'CP'
      case 'codesandbox': return 'CS'
      case 'gitlab': return 'GL'
      case 'bitbucket': return 'BB'
      case 'huggingface': return 'HF'
      case 'email': return '@'
      case 'website': return '🌐'
      default: return id.charAt(0).toUpperCase()
    }
  })()
  return <span style={{ fontSize: size, fontWeight: 700, lineHeight: 1 }}>{glyph}</span>
}
