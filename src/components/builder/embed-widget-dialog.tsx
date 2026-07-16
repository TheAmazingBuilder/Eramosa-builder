'use client'

/**
 * EmbedWidgetDialog — generate a drop-in `<script>` tag that injects an iframe
 * showing the user's README on any website.
 *
 * Three source modes:
 *   • Live shareable link — encodes the full builder state in the URL fragment
 *     (no server needed; rendered by this app when visited).
 *   • GitHub profile — points the iframe at `https://github.com/{username}`.
 *     GitHub sends `X-Frame-Options: DENY`, so this only works on hosts that
 *     proxy the page — included with a visible warning.
 *   • Custom URL — paste any URL (e.g. where you host the downloaded
 *     standalone HTML) and the script will iframe it.
 *
 * The generated IIFE reads `document.currentScript` to find its insertion
 * point, builds an `<iframe>` with the chosen width/height, and appends it.
 * This is more robust than a raw `<iframe>` snippet because it self-locates
 * and works in environments that strip raw iframes from pasted HTML.
 *
 * Includes a live preview that renders the current README at the chosen size
 * so users can see how the embed will look before copying.
 */
import * as React from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeRaw from 'rehype-raw'
import { Braces, Copy, Check, ExternalLink, AlertTriangle, Monitor } from 'lucide-react'
import {
  Dialog, DialogContent, DialogDescription, DialogHeader,
  DialogTitle, DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { useBuilder } from '@/lib/builder/builder-store'
import { generateReadme } from '@/lib/builder/markdown-generator'
import { buildShareUrl } from '@/lib/builder/share-manager'
import { toast } from 'sonner'
import {
  Tooltip, TooltipTrigger, TooltipContent, TooltipProvider,
} from '@/components/ui/tooltip'

type SourceMode = 'shareable' | 'github' | 'custom'

const WIDTH_PRESETS = ['100%', '800px', '600px', '480px'] as const

export function EmbedWidgetDialog() {
  const [open, setOpen] = React.useState(false)
  const [copied, setCopied] = React.useState(false)
  const [mode, setMode] = React.useState<SourceMode>('shareable')
  const [customUrl, setCustomUrl] = React.useState('')
  const [width, setWidth] = React.useState<string>('100%')
  const [height, setHeight] = React.useState<number>(600)

  const username = useBuilder((s) => s.username)

  // Resolve the embed source URL for the selected mode.
  const sourceUrl = React.useMemo(() => {
    if (mode === 'github') return `https://github.com/${username || 'yourusername'}`
    if (mode === 'custom') return customUrl.trim() || 'https://example.com/your-readme.html'
    try {
      return buildShareUrl(useBuilder.getState())
    } catch {
      return typeof window !== 'undefined' ? window.location.origin : 'https://example.com'
    }
  }, [mode, customUrl, username])

  // The full <script> snippet users paste into their site.
  const scriptCode = React.useMemo(() => {
    const safeUrl = sourceUrl.replace(/"/g, '&quot;')
    const safeTitle = `${username || 'yourusername'} — GitHub README`.replace(/"/g, '&quot;')
    // Height as a bare number, width as-is (string preserves units).
    const widthAttr = width
    return `<script>
(function () {
  var s = document.currentScript || (document.scripts && document.scripts[document.scripts.length - 1]);
  var parent = s ? s.parentElement : document.body;
  var f = document.createElement('iframe');
  f.src = "${safeUrl}";
  f.width = "${widthAttr}";
  f.height = "${height}";
  f.title = "${safeTitle}";
  f.loading = "lazy";
  f.style.cssText = "border:0;border-radius:12px;overflow:hidden;max-width:100%;display:block;";
  parent.appendChild(f);
})();
</script>`
  }, [sourceUrl, width, height, username])

  const markdown = React.useMemo(() => (open ? generateReadme() : ''), [open])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(scriptCode)
      setCopied(true)
      toast.success('Embed script copied')
      setTimeout(() => setCopied(false), 1800)
    } catch {
      toast.error('Could not copy — please select and copy manually')
    }
  }

  // Resolve an effective pixel width for the live-preview container.
  const previewWidth = React.useMemo(() => {
    if (width.endsWith('%')) return '100%'
    if (width.endsWith('px')) return width
    const n = parseInt(width, 10)
    return Number.isFinite(n) ? `${n}px` : '100%'
  }, [width])

  return (
    <TooltipProvider>
      <Dialog open={open} onOpenChange={setOpen}>
        <Tooltip>
          <DialogTrigger asChild>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Embed widget">
                <Braces className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
          </DialogTrigger>
          <TooltipContent>Embed widget</TooltipContent>
        </Tooltip>

        <DialogContent className="flex max-h-[92vh] max-w-3xl flex-col overflow-hidden p-0 shadow-2xl">
          {/* Header */}
          <DialogHeader className="border-b border-border bg-gradient-to-br from-primary/5 to-transparent p-5 pb-4">
            <DialogTitle className="flex items-center gap-2 text-lg">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary">
                <Braces className="h-4 w-4" />
              </span>
              Embed widget
            </DialogTitle>
            <DialogDescription>
              Generate a <code className="rounded bg-muted px-1 font-mono text-[10px]">&lt;script&gt;</code> tag that drops your README onto any website.
            </DialogDescription>
          </DialogHeader>

          {/* Body */}
          <div className="scroll-studio flex-1 space-y-5 overflow-y-auto p-5">
            {/* Source mode */}
            <section className="space-y-2">
              <Label className="text-xs font-medium">Embed source</Label>
              <Select value={mode} onValueChange={(v) => setMode(v as SourceMode)}>
                <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="shareable">Live shareable link (encodes config in URL)</SelectItem>
                  <SelectItem value="github">GitHub profile page</SelectItem>
                  <SelectItem value="custom">Custom URL (hosted standalone HTML)</SelectItem>
                </SelectContent>
              </Select>
              {mode === 'custom' && (
                <Input
                  value={customUrl}
                  onChange={(e) => setCustomUrl(e.target.value)}
                  placeholder="https://your-site.com/readme.html"
                  className="h-9 font-mono text-xs"
                />
              )}
              {mode === 'github' && (
                <div className="flex items-start gap-2 rounded-lg border border-amber-300/60 bg-amber-50 p-2.5 text-[11px] text-amber-800 dark:border-amber-500/30 dark:bg-amber-950/30 dark:text-amber-300">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>
                    GitHub sends <code className="font-mono">X-Frame-Options: DENY</code>, so browsers
                    refuse to render <code className="font-mono">github.com</code> inside an iframe.
                    Use this only behind a proxy, or switch to the shareable link / a hosted HTML URL.
                  </span>
                </div>
              )}
              <div className="flex items-center gap-1.5 rounded-md border border-border bg-muted/30 px-2.5 py-1.5">
                <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">URL</span>
                <span className="flex-1 truncate font-mono text-[11px] text-foreground/80">{sourceUrl}</span>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={() => window.open(sourceUrl, '_blank', 'noopener,noreferrer')}
                      aria-label="Open source URL"
                    >
                      <ExternalLink className="h-3 w-3" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Open in new tab</TooltipContent>
                </Tooltip>
              </div>
            </section>

            {/* Dimensions */}
            <section className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Width</Label>
                <div className="flex gap-1.5">
                  {WIDTH_PRESETS.map((w) => (
                    <Button
                      key={w}
                      type="button"
                      variant={width === w ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setWidth(w)}
                      className="h-8 flex-1 text-xs"
                    >
                      {w}
                    </Button>
                  ))}
                </div>
                <Input
                  value={width}
                  onChange={(e) => setWidth(e.target.value)}
                  className="h-8 font-mono text-xs"
                  aria-label="Custom width"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Height · {height}px</Label>
                <Slider
                  value={[height]}
                  min={300}
                  max={1200}
                  step={50}
                  onValueChange={([v]) => setHeight(v)}
                />
                <Input
                  type="number"
                  value={height}
                  min={200}
                  max={2000}
                  onChange={(e) => setHeight(parseInt(e.target.value, 10) || height)}
                  className="h-8 font-mono text-xs"
                  aria-label="Custom height in pixels"
                />
              </div>
            </section>

            {/* Live preview */}
            <section className="space-y-2">
              <Label className="text-xs font-medium">Live preview</Label>
              <p className="text-[10px] text-muted-foreground">
                Renders the current README at the chosen size — a faithful preview of what the embed shows.
              </p>
              <div className="overflow-auto rounded-lg border border-border bg-muted/30 p-4">
                <div
                  className="mx-auto overflow-hidden rounded-xl border border-border bg-[#0d1117] shadow-lg"
                  style={{ width: previewWidth, maxWidth: '100%', height: `${height}px` }}
                >
                  <div className="h-full overflow-y-auto px-5 py-4">
                    <article className="md-preview" data-md-theme="dark">
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        rehypePlugins={[rehypeRaw]}
                        components={{
                          a: ({ node, ...props }) => (
                            <a {...props} target="_blank" rel="noopener noreferrer" />
                          ),
                        }}
                      >
                        {markdown}
                      </ReactMarkdown>
                    </article>
                  </div>
                </div>
              </div>
            </section>

            {/* Generated script */}
            <section className="space-y-2">
              <Label className="text-xs font-medium">Embed script</Label>
              <div className="relative overflow-hidden rounded-lg border border-border bg-[#0d1117]">
                <div className="flex items-center justify-between border-b border-white/5 px-3 py-1.5">
                  <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-white/40">
                    <Monitor className="h-3 w-3" />
                    html
                  </span>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] text-white/60 transition hover:bg-white/10 hover:text-white"
                  >
                    {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <pre className="scroll-studio max-h-56 overflow-auto p-3 text-[12px] leading-relaxed text-sky-200">
                  <code>{scriptCode}</code>
                </pre>
              </div>
            </section>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between gap-2 border-t border-border bg-card/60 p-4 backdrop-blur-sm">
            <p className="text-[11px] text-muted-foreground">
              Paste the script where you want the README to appear.
            </p>
            <Button type="button" onClick={handleCopy} className="gap-1.5">
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy script'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </TooltipProvider>
  )
}

export default EmbedWidgetDialog
