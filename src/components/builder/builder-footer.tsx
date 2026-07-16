'use client'

/**
 * BuilderFooter — minimalist, elegant footer.
 *
 *   Row 1 (main):
 *     • LEFT   — Eramosa brand mark + wordmark
 *     • CENTER — "Open for collaborations" pill (heart icon)
 *     • RIGHT  — GitHub link → @TheAmazingBuilder
 *
 *   Row 2 (tools, separated by a hairline border-top):
 *     Custom CSS · Embed Code · AI Settings · Custom Domain ·
 *     Shortcuts · Start over
 *
 * The whole footer sits on `bg-card/30 backdrop-blur-md` with a single
 * top border, so it reads as a quiet, epuré baseboard under the builder.
 *
 * Note: the tool "links" in row 2 are the dialog components themselves —
 * each renders its own icon button + tooltip. We add a small text label
 * beside each so the row reads as a labelled legend rather than a row of
 * mystery icons.
 */
import * as React from 'react'
import {
  Github, Heart, RotateCcw,
} from 'lucide-react'
import { EramosaLogo } from './eramosa-logo'
import { useBuilder } from '@/lib/builder/builder-store'
import { CustomCssDialog } from './custom-css-dialog'
import { EmbedCodeDialog } from './embed-code-dialog'
import { ShortcutsDialog } from './shortcuts-dialog'
import { AiSettingsDialog } from './ai-settings-dialog'
import { CustomDomainDialog } from './custom-domain-dialog'
import { toast } from 'sonner'

export function BuilderFooter() {
  const accentColor = useBuilder((s) => s.accentColor)
  const reset = useBuilder((s) => s.reset)

  const handleReset = () => {
    if (confirm('Reset all fields to defaults? This cannot be undone.')) {
      reset()
      toast.success('Builder reset to defaults')
    }
  }

  return (
    <footer className="mt-auto border-t border-border bg-card/30 backdrop-blur-md">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        {/* ── Row 1 — main ───────────────────────────────────────────── */}
        <div className="relative flex h-12 items-center justify-between gap-4">
          {/* LEFT — brand */}
          <div className="flex items-center gap-2">
            <div
              className="grid h-6 w-6 place-items-center rounded-md text-white shadow-sm"
              style={{
                background: `linear-gradient(135deg, ${accentColor}, ${accentColor}cc)`,
              }}
              aria-hidden
            >
              <EramosaLogo size={14} className="text-white" />
            </div>
            <span className="text-sm font-semibold tracking-tight">Eramosa</span>
          </div>

          {/* CENTER — collaborations pill (perfectly centered via absolute) */}
          <div className="pointer-events-none absolute left-1/2 hidden -translate-x-1/2 items-center gap-1.5 rounded-full border border-border bg-muted/40 px-3 py-1 text-[11px] text-muted-foreground md:flex">
            <Heart className="h-3 w-3 text-rose-500" fill="currentColor" />
            <span>Open for collaborations</span>
          </div>

          {/* RIGHT — GitHub */}
          <a
            href="https://github.com/TheAmazingBuilder"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition hover:text-foreground"
          >
            <Github className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">@TheAmazingBuilder</span>
            <span className="sm:hidden">GitHub</span>
          </a>
        </div>

        {/* ── Separator ─────────────────────────────────────────────── */}
        <div className="border-t border-border/50" />

        {/* ── Row 2 — tool links ────────────────────────────────────── */}
        <div className="flex h-10 flex-wrap items-center justify-center gap-x-1 gap-y-1 text-[11px] text-muted-foreground">
          <FooterTool label="Custom CSS">
            <CustomCssDialog />
          </FooterTool>
          <Divider />
          <FooterTool label="Embed Code">
            <EmbedCodeDialog />
          </FooterTool>
          <Divider />
          <FooterTool label="AI Settings">
            <AiSettingsDialog />
          </FooterTool>
          <Divider />
          <FooterTool label="Custom Domain">
            <CustomDomainDialog />
          </FooterTool>
          <Divider />
          <FooterTool label="Shortcuts">
            <ShortcutsDialog />
          </FooterTool>
          <Divider />
          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-1.5 rounded px-1.5 py-0.5 transition hover:text-destructive"
          >
            <RotateCcw className="h-3 w-3" />
            Start over
          </button>
        </div>
      </div>
    </footer>
  )
}

/**
 * FooterTool — renders a dialog trigger (children) next to a small text
 * label. The dialog component owns its own button + icon + tooltip; we
 * just provide the visible label so the footer reads as a labelled row
 * rather than a strip of mystery buttons.
 */
function FooterTool({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <span className="flex items-center gap-1.5 rounded px-1 py-0.5 transition hover:text-foreground">
      {children}
      <span className="hidden sm:inline">{label}</span>
    </span>
  )
}

function Divider() {
  return <span className="hidden h-3 w-px bg-border/60 sm:inline-block" aria-hidden />
}

export default BuilderFooter
