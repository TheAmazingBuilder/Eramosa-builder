'use client'

/**
 * SocialPreviewDialog — mock previews of how the README link looks when shared
 * on Twitter/X, LinkedIn, Discord, and Slack.
 *
 * Each preview is styled to match the platform's actual link unfurl. The title
 * comes from the username (prefixed by the greeting when set) and the
 * description from the bio. When the banner add-on is enabled, the generated
 * banner SVG is used as the preview image; otherwise a gradient placeholder
 * with the user's initial is shown. The Discord embed renders the bio as
 * markdown (Discord supports a subset of markdown in embeds).
 */
import * as React from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Share2, Twitter, Linkedin, MessageCircle, Slack, ExternalLink, ImageIcon } from 'lucide-react'
import {
  Dialog, DialogContent, DialogDescription, DialogHeader,
  DialogTitle, DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useBuilder } from '@/lib/builder/builder-store'
import { generateBannerSvg } from '@/lib/builder/banner-generator'
import { cn } from '@/lib/utils'
import {
  Tooltip, TooltipTrigger, TooltipContent, TooltipProvider,
} from '@/components/ui/tooltip'

type Platform = 'twitter' | 'linkedin' | 'discord' | 'slack'

const PLATFORMS: { id: Platform; label: string; icon: React.ReactNode }[] = [
  { id: 'twitter', label: 'X / Twitter', icon: <Twitter className="h-4 w-4" /> },
  { id: 'linkedin', label: 'LinkedIn', icon: <Linkedin className="h-4 w-4" /> },
  { id: 'discord', label: 'Discord', icon: <MessageCircle className="h-4 w-4" /> },
  { id: 'slack', label: 'Slack', icon: <Slack className="h-4 w-4" /> },
]

/* ── Shared helpers ──────────────────────────────────────────────── */

function truncate(text: string, max: number): string {
  const clean = text.trim().replace(/\s+/g, ' ')
  return clean.length > max ? clean.slice(0, max - 1).trimEnd() + '…' : clean
}

export function SocialPreviewDialog() {
  const [open, setOpen] = React.useState(false)
  const [platform, setPlatform] = React.useState<Platform>('twitter')

  const username = useBuilder((s) => s.username)
  const greeting = useBuilder((s) => s.greeting)
  const bio = useBuilder((s) => s.bio)
  const tagline = useBuilder((s) => s.tagline)
  const accentColor = useBuilder((s) => s.accentColor)
  const headlineColor = useBuilder((s) => s.headlineColor)
  const banner = useBuilder((s) => s.banner)
  const bannerEnabled = useBuilder((s) => s.addons.enabled.banner)

  const profileUrl = `https://github.com/${username || 'yourusername'}`

  // Title: "Hi 👋, I'm octocat" style, or just the username.
  const title = React.useMemo(() => {
    const g = greeting.trim()
    const u = username.trim() || 'yourusername'
    return g ? `${g} ${u}` : u
  }, [greeting, username])

  // Description: bio (falls back to tagline).
  const description = React.useMemo(() => {
    const b = bio.trim()
    return b || tagline.trim() || 'GitHub profile README'
  }, [bio, tagline])

  // Preview image: the generated banner SVG (when enabled) or a gradient
  // placeholder with the user's initial.
  const bannerSvg = React.useMemo(() => {
    if (!bannerEnabled) return ''
    if (!banner.title.trim() && !banner.subtitle.trim()) return ''
    return generateBannerSvg({
      ...banner,
      username,
      accentColor,
      headlineColor,
    })
  }, [bannerEnabled, banner, username, accentColor, headlineColor])

  const initial = (username.trim() || '?')[0].toUpperCase()

  return (
    <TooltipProvider>
      <Dialog open={open} onOpenChange={setOpen}>
        <Tooltip>
          <DialogTrigger asChild>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Social media previews">
                <Share2 className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
          </DialogTrigger>
          <TooltipContent>Social media previews</TooltipContent>
        </Tooltip>

        <DialogContent className="flex max-h-[92vh] max-w-2xl flex-col overflow-hidden p-0 shadow-2xl">
          {/* Header */}
          <DialogHeader className="border-b border-border bg-gradient-to-br from-primary/5 to-transparent p-5 pb-4">
            <DialogTitle className="flex items-center gap-2 text-lg">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary">
                <Share2 className="h-4 w-4" />
              </span>
              Social media previews
            </DialogTitle>
            <DialogDescription>
              How your README link looks when shared on social platforms. Uses your username &amp; bio.
            </DialogDescription>
          </DialogHeader>

          <Tabs value={platform} onValueChange={(v) => setPlatform(v as Platform)} className="flex flex-1 flex-col overflow-hidden">
            <div className="border-b border-border px-4 pt-3">
              <TabsList className="grid w-full grid-cols-4">
                {PLATFORMS.map((p) => (
                  <TabsTrigger key={p.id} value={p.id} className="gap-1.5 text-xs">
                    {p.icon}
                    <span className="hidden sm:inline">{p.label.split(' / ')[0]}</span>
                  </TabsTrigger>
                ))}
              </TabsList>
            </div>

            <div className="scroll-studio flex-1 overflow-y-auto bg-muted/30 p-6">
              {/* Shared context strip */}
              <div className="mx-auto mb-5 max-w-lg rounded-lg border border-border bg-card p-3 text-xs">
                <div className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
                  <span className="text-muted-foreground">Title</span>
                  <span className="truncate font-medium">{title}</span>
                  <span className="text-muted-foreground">Description</span>
                  <span className="line-clamp-2 text-muted-foreground">{description}</span>
                  <span className="text-muted-foreground">Image</span>
                  <span className="flex items-center gap-1.5">
                    {bannerSvg ? (
                      <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                        <ImageIcon className="h-3 w-3" /> Banner SVG
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-muted-foreground">
                        <ImageIcon className="h-3 w-3" /> Gradient placeholder
                      </span>
                    )}
                  </span>
                  <span className="text-muted-foreground">URL</span>
                  <span className="truncate font-mono text-[10px]">{profileUrl}</span>
                </div>
              </div>

              <TabsContent value="twitter" className="mt-0">
                <TwitterPreview
                  title={title}
                  description={description}
                  url={profileUrl}
                  bannerSvg={bannerSvg}
                  initial={initial}
                />
              </TabsContent>
              <TabsContent value="linkedin" className="mt-0">
                <LinkedInPreview
                  title={title}
                  description={description}
                  url={profileUrl}
                  bannerSvg={bannerSvg}
                  initial={initial}
                />
              </TabsContent>
              <TabsContent value="discord" className="mt-0">
                <DiscordPreview
                  title={title}
                  description={description}
                  url={profileUrl}
                  bannerSvg={bannerSvg}
                  initial={initial}
                  accentColor={accentColor}
                />
              </TabsContent>
              <TabsContent value="slack" className="mt-0">
                <SlackPreview
                  title={title}
                  description={description}
                  url={profileUrl}
                  bannerSvg={bannerSvg}
                  initial={initial}
                />
              </TabsContent>
            </div>
          </Tabs>

          {/* Footer */}
          <div className="flex items-center justify-between border-t border-border bg-muted/30 px-4 py-2">
            <span className="text-[10px] text-muted-foreground">
              Mock previews · actual rendering varies per platform crawler
            </span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 gap-1.5 text-xs"
              onClick={() => window.open(profileUrl, '_blank', 'noopener,noreferrer')}
            >
              <ExternalLink className="h-3 w-3" />
              Open profile
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </TooltipProvider>
  )
}

/* ── Preview image ───────────────────────────────────────────────── */

function PreviewImage({
  bannerSvg,
  initial,
  className,
  rounded = 'rounded-none',
}: {
  bannerSvg: string
  initial: string
  className?: string
  rounded?: string
}) {
  if (bannerSvg) {
    return (
      <div
        className={cn('flex items-center justify-center overflow-hidden bg-black', rounded, className)}
        dangerouslySetInnerHTML={{ __html: bannerSvg }}
      />
    )
  }
  return (
    <div
      className={cn(
        'flex items-center justify-center bg-gradient-to-br from-violet-500/80 via-fuchsia-500/70 to-orange-400/70 text-white',
        rounded,
        className,
      )}
    >
      <span className="text-4xl font-bold drop-shadow-sm">{initial}</span>
    </div>
  )
}

/* ── Twitter / X ─────────────────────────────────────────────────── */

function TwitterPreview({
  title, description, url, bannerSvg, initial,
}: {
  title: string
  description: string
  url: string
  bannerSvg: string
  initial: string
}) {
  const domain = url.replace(/^https?:\/\//, '').split('/')[0]
  return (
    <div className="mx-auto max-w-lg">
      <p className="mb-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
        X / Twitter — summary card with large image
      </p>
      <div className="overflow-hidden rounded-2xl border border-[#2f3336] bg-black text-[#e7e9ea]">
        <PreviewImage
          bannerSvg={bannerSvg}
          initial={initial}
          className="aspect-video w-full"
        />
        <div className="px-3 pb-2 pt-2.5">
          <div className="text-[13px] leading-tight text-[#71767b]">{domain}</div>
          <div className="mt-0.5 line-clamp-1 text-[15px] font-medium leading-snug text-[#e7e9ea]">
            {title}
          </div>
          <div className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-[#71767b]">
            {truncate(description, 120)}
          </div>
        </div>
      </div>
      <p className="mt-2 text-[10px] text-muted-foreground">
        X renders the OG image at full width, with the title and description below.
      </p>
    </div>
  )
}

/* ── LinkedIn ────────────────────────────────────────────────────── */

function LinkedInPreview({
  title, description, url, bannerSvg, initial,
}: {
  title: string
  description: string
  url: string
  bannerSvg: string
  initial: string
}) {
  const domain = url.replace(/^https?:\/\//, '').split('/')[0]
  return (
    <div className="mx-auto max-w-lg">
      <p className="mb-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
        LinkedIn — link preview
      </p>
      <div className="overflow-hidden rounded-lg border border-[#e6e9ec] bg-white">
        <PreviewImage
          bannerSvg={bannerSvg}
          initial={initial}
          className="aspect-video w-full"
        />
        <div className="border-t border-[#e6e9ec] px-3 py-2.5">
          <div className="line-clamp-2 text-[14px] font-semibold leading-snug text-[rgba(0,0,0,0.85)]">
            {title}
          </div>
          <div className="mt-1 line-clamp-2 text-[12px] leading-snug text-[rgba(0,0,0,0.6)]">
            {truncate(description, 140)}
          </div>
          <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-[rgba(0,0,0,0.6)]">
            <span className="grid h-3 w-3 place-items-center rounded-sm bg-[#0a66c2] text-[6px] font-bold text-white">
              in
            </span>
            {domain}
          </div>
        </div>
      </div>
      <p className="mt-2 text-[10px] text-muted-foreground">
        LinkedIn shows the title, a 2-line description, and the source domain.
      </p>
    </div>
  )
}

/* ── Discord ─────────────────────────────────────────────────────── */

function DiscordPreview({
  title, description, url, bannerSvg, initial, accentColor,
}: {
  title: string
  description: string
  url: string
  bannerSvg: string
  initial: string
  accentColor: string
}) {
  const domain = url.replace(/^https?:\/\//, '').split('/')[0]
  // Discord renders markdown in embed descriptions.
  return (
    <div className="mx-auto max-w-lg">
      <p className="mb-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
        Discord — rich embed
      </p>
      <div className="rounded-[4px] bg-[#313338] p-3 font-sans">
        <div className="flex gap-3">
          {/* Left accent bar */}
          <div
            className="w-1 shrink-0 self-stretch rounded-full"
            style={{ backgroundColor: accentColor || '#5865f2' }}
          />
          <div className="min-w-0 flex-1">
            {/* Provider name */}
            <div className="text-[11px] font-medium leading-tight text-[#b5bac1]">
              {domain}
            </div>
            {/* Title (link) */}
            <div className="mt-0.5 text-[16px] font-semibold leading-tight text-[#00a8fc] hover:underline">
              {title}
            </div>
            {/* Description with markdown */}
            <div className="mt-1 text-[14px] leading-snug text-[#dbdee1]">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  a: ({ node, ...props }) => (
                    <a {...props} target="_blank" rel="noopener noreferrer" className="text-[#00a8fc] hover:underline" />
                  ),
                  p: ({ children }) => <p className="mb-1 last:mb-0">{children}</p>,
                  code: ({ children }) => (
                    <code className="rounded bg-[#1e1f22] px-1 py-0.5 font-mono text-[12px]">{children}</code>
                  ),
                  strong: ({ children }) => <strong className="font-bold">{children}</strong>,
                  em: ({ children }) => <em className="italic">{children}</em>,
                  ul: ({ children }) => <ul className="my-1 list-disc pl-4">{children}</ul>,
                  ol: ({ children }) => <ol className="my-1 list-decimal pl-4">{children}</ol>,
                  li: ({ children }) => <li className="my-0.5">{children}</li>,
                }}
              >
                {truncate(description, 280)}
              </ReactMarkdown>
            </div>
            {/* Image */}
            <div className="mt-2 overflow-hidden rounded-[4px]">
              <PreviewImage
                bannerSvg={bannerSvg}
                initial={initial}
                className="aspect-video w-full"
                rounded="rounded-[4px]"
              />
            </div>
            {/* Footer */}
            <div className="mt-1.5 text-[11px] text-[#949ba4]">
              {new Date().toLocaleString()}
            </div>
          </div>
        </div>
      </div>
      <p className="mt-2 text-[10px] text-muted-foreground">
        Discord renders the bio as markdown inside the embed description.
      </p>
    </div>
  )
}

/* ── Slack ───────────────────────────────────────────────────────── */

function SlackPreview({
  title, description, url, bannerSvg, initial,
}: {
  title: string
  description: string
  url: string
  bannerSvg: string
  initial: string
}) {
  const domain = url.replace(/^https?:\/\//, '').split('/')[0]
  return (
    <div className="mx-auto max-w-lg">
      <p className="mb-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
        Slack — unfurled link
      </p>
      <div className="rounded-lg border border-[#e6e9ec] bg-white p-3">
        <div className="overflow-hidden rounded-md">
          <PreviewImage
            bannerSvg={bannerSvg}
            initial={initial}
            className="aspect-video w-full"
            rounded="rounded-md"
          />
        </div>
        <div className="mt-2">
          <div className="line-clamp-1 text-[15px] font-semibold leading-snug text-[#1d9bd1] hover:underline">
            {title}
          </div>
          <div className="mt-0.5 line-clamp-2 text-[14px] leading-snug text-[#1d1c1d]">
            {truncate(description, 140)}
          </div>
          <div className="mt-1.5 flex items-center gap-1.5 text-[12px] text-[#616061]">
            <span className="grid h-3.5 w-3.5 place-items-center rounded-sm bg-[#4a154b] text-[7px] font-bold text-white">
              S
            </span>
            {domain}
          </div>
        </div>
      </div>
      <p className="mt-2 text-[10px] text-muted-foreground">
        Slack unfurls the image above a blue title and a gray domain row.
      </p>
    </div>
  )
}

export default SocialPreviewDialog
