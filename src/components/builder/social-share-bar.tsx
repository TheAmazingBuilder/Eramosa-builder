'use client'

/**
 * SocialShareBar — a compact, embeddable row of one-tap sharing buttons.
 *
 * Buttons:
 *   • Twitter / X   → opens the tweet intent with a pre-filled message
 *   • LinkedIn      → opens the offsite share dialog
 *   • Discord       → copies a formatted embed message to the clipboard
 *   • Reddit        → opens the submit form
 *   • Copy Link     → copies the share URL to the clipboard
 *   • QR Code       → opens a generated QR code for the share URL
 *
 * The share URL defaults to the builder's GitHub profile URL
 * (`https://github.com/<username>`) pulled from `useBuilder`, but an embedder
 * can override it with the `url` prop to drop this bar anywhere.
 *
 * Each platform button shows its brand color on hover; "Copy Link" and
 * "QR Code" use the neutral foreground color (they're utilities, not brands).
 */
import * as React from 'react'
import { Copy, Check, QrCode } from 'lucide-react'
import { toast } from 'sonner'
import { useBuilder } from '@/lib/builder/builder-store'
import { cn } from '@/lib/utils'
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from '@/components/ui/tooltip'

/* ── Brand SVG icons ──────────────────────────────────────────────────────
 * lucide-react dropped its brand icons, so the four social marks are drawn
 * as filled `currentColor` SVGs (paths sourced from simple-icons). They
 * follow the button's text color and therefore the hover brand color. */

function XIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  )
}

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.063 2.063 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.225 0z" />
    </svg>
  )
}

function DiscordIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z" />
    </svg>
  )
}

/**
 * Reddit alien — a filled head with an antenna and two "knockout" eyes.
 *
 * The eyes use `fillRule="evenodd"` so they're cut out of the head and show
 * whatever sits behind the SVG (works on light AND dark backgrounds).
 */
function RedditIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      {/* antenna tip */}
      <circle cx="12" cy="3.3" r="1.5" />
      {/* antenna stem */}
      <path d="M11.3 4.6h1.4v2.8h-1.4z" />
      {/* head + eye knockouts */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M4.8 13a7.2 5.6 0 1 0 14.4 0 7.2 5.6 0 1 0 -14.4 0Z
          M8.65 12.4a1.15 1.15 0 1 0 2.3 0 1.15 1.15 0 1 0 -2.3 0Z
          M13.05 12.4a1.15 1.15 0 1 0 2.3 0 1.15 1.15 0 1 0 -2.3 0Z"
      />
    </svg>
  )
}

/* ── Helpers ────────────────────────────────────────────────────────────── */

/** Pre-filled tweet text (per spec). */
const TWEET_TEXT = 'Check out my GitHub profile README built with @eramosa 🚀'

/** Headline used by the Reddit submit form. */
const SHARE_TITLE = 'Check out my GitHub profile README 🚀'

/**
 * Copy text to the clipboard with a legacy `execCommand` fallback for older
 * browsers / insecure contexts. Returns true on success.
 */
async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    /* fall through to legacy path */
  }
  try {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(ta)
    return ok
  } catch {
    return false
  }
}

/** Build the Discord-friendly embed message. */
function discordEmbed(url: string): string {
  return `**Check out my GitHub profile README built with Eramosa** 🚀\n🔗 ${url}`
}

/** Open a URL in a new tab (no referrer) — safe no-op when window is absent. */
function openShare(url: string) {
  if (typeof window === 'undefined') return
  window.open(url, '_blank', 'noopener,noreferrer')
}

/* ── Types ──────────────────────────────────────────────────────────────── */

export interface SocialShareBarProps {
  /** Override the share URL (defaults to the builder's GitHub profile URL). */
  url?: string
  /** Extra classes for the outer row. */
  className?: string
  /** Icon size — matches other builder buttons at 16px. */
  iconSize?: 'sm' | 'md'
}

/* ── Component ──────────────────────────────────────────────────────────── */

export function SocialShareBar({
  url,
  className,
  iconSize = 'md',
}: SocialShareBarProps) {
  // Pull the username from the builder store so the bar always shares the
  // live profile URL. `url` prop wins if provided.
  const username = useBuilder((s) => s.username)
  const shareUrl =
    url ?? `https://github.com/${username.trim() ? username.trim() : 'yourusername'}`

  const [copied, setCopied] = React.useState(false)
  const iconCls = iconSize === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4'

  /* ── Share handlers ──────────────────────────────────────────────────── */
  const handleTwitter = () => {
    const u = new URL('https://twitter.com/intent/tweet')
    u.searchParams.set('text', TWEET_TEXT)
    u.searchParams.set('url', shareUrl)
    openShare(u.toString())
  }

  const handleLinkedIn = () => {
    const u = new URL('https://www.linkedin.com/sharing/share-offsite/')
    u.searchParams.set('url', shareUrl)
    openShare(u.toString())
  }

  const handleDiscord = async () => {
    const ok = await copyText(discordEmbed(shareUrl))
    if (ok) toast.success('Copied for Discord')
    else toast.error('Could not copy — please copy manually')
  }

  const handleReddit = () => {
    const u = new URL('https://reddit.com/submit')
    u.searchParams.set('url', shareUrl)
    u.searchParams.set('title', SHARE_TITLE)
    openShare(u.toString())
  }

  const handleCopyLink = async () => {
    const ok = await copyText(shareUrl)
    if (ok) {
      setCopied(true)
      toast.success('Link copied to clipboard')
      setTimeout(() => setCopied(false), 1500)
    } else {
      toast.error('Could not copy — please copy manually')
    }
  }

  const handleQrCode = () => {
    // Public QR generator — encodes the share URL into a scannable code.
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(
      shareUrl,
    )}`
    openShare(qrUrl)
    toast.success('QR code opened in new tab')
  }

  /* ── Button definitions ──────────────────────────────────────────────── */
  const buttons: Array<{
    key: string
    label: string
    hover: string
    onClick: () => void
    icon: React.ReactNode
  }> = [
    {
      key: 'twitter',
      label: 'Share on X / Twitter',
      hover: 'hover:text-[#1DA1F2]',
      onClick: handleTwitter,
      icon: <XIcon className={iconCls} />,
    },
    {
      key: 'linkedin',
      label: 'Share on LinkedIn',
      hover: 'hover:text-[#0A66C2]',
      onClick: handleLinkedIn,
      icon: <LinkedInIcon className={iconCls} />,
    },
    {
      key: 'discord',
      label: 'Copy Discord embed',
      hover: 'hover:text-[#5865F2]',
      onClick: handleDiscord,
      icon: <DiscordIcon className={iconCls} />,
    },
    {
      key: 'reddit',
      label: 'Share on Reddit',
      hover: 'hover:text-[#FF4500]',
      onClick: handleReddit,
      icon: <RedditIcon className={iconCls} />,
    },
    {
      key: 'copy',
      label: copied ? 'Link copied!' : 'Copy link',
      hover: copied ? 'text-emerald-500' : 'hover:text-foreground',
      onClick: handleCopyLink,
      icon: copied ? (
        <Check className={cn(iconCls, 'text-emerald-500')} />
      ) : (
        <Copy className={iconCls} />
      ),
    },
    {
      key: 'qr',
      label: 'Generate QR code',
      hover: 'hover:text-foreground',
      onClick: handleQrCode,
      icon: <QrCode className={iconCls} />,
    },
  ]

  return (
    <div
      role="group"
      aria-label="Share this profile"
      className={cn(
        'inline-flex items-center gap-0.5 rounded-xl border border-border bg-card/60 p-1 shadow-sm backdrop-blur',
        className,
      )}
    >
      {buttons.map((b, i) => (
        <React.Fragment key={b.key}>
          {/* thin divider between the social brands and the utility actions */}
          {i === 4 && (
            <span
              aria-hidden
              className="mx-0.5 h-5 w-px shrink-0 bg-border"
            />
          )}
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={b.onClick}
                aria-label={b.label}
                className={cn(
                  'inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors',
                  'hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1',
                  'disabled:pointer-events-none disabled:opacity-50',
                  b.hover,
                )}
              >
                {b.icon}
              </button>
            </TooltipTrigger>
            <TooltipContent side="bottom">{b.label}</TooltipContent>
          </Tooltip>
        </React.Fragment>
      ))}
    </div>
  )
}

export default SocialShareBar
