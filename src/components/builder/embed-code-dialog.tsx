'use client'

/**
 * EmbedCodeDialog — generates an `<iframe>` snippet that embeds your live
 * README (or the standalone HTML export) on any website.
 *
 * The embed URL defaults to the shareable URL (URL-encoded builder state in
 * the fragment). The iframe snippet is read-only with a Copy button.
 */
import * as React from 'react'
import { Code2, Copy, Check, ExternalLink, Monitor } from 'lucide-react'
import {
  Dialog, DialogContent, DialogDescription, DialogHeader,
  DialogTitle, DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { useBuilder } from '@/lib/builder/builder-store'
import { buildShareUrl } from '@/lib/builder/share-manager'
import { toast } from 'sonner'
import {
  Tooltip, TooltipTrigger, TooltipContent, TooltipProvider,
} from '@/components/ui/tooltip'

export function EmbedCodeDialog() {
  const [open, setOpen] = React.useState(false)
  const [copied, setCopied] = React.useState(false)
  const [height, setHeight] = React.useState(600)
  const [width, setWidth] = React.useState<'100%' | '800px'>('100%')

  const [url, setUrl] = React.useState('')

  React.useEffect(() => {
    if (!open) return
    try {
      setUrl(buildShareUrl(useBuilder.getState()))
    } catch {
      setUrl(window.location.origin)
    }
  }, [open])

  const iframeCode = React.useMemo(() => {
    const w = width === '100%' ? '100%' : width
    return `<iframe
  src="${url}"
  width="${w}"
  height="${height}"
  style="border:0; border-radius:12px; overflow:hidden;"
  title="README preview"
  loading="lazy"
></iframe>`
  }, [url, height, width])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(iframeCode)
      setCopied(true)
      toast.success('Embed code copied')
      setTimeout(() => setCopied(false), 1800)
    } catch {
      toast.error('Could not copy — please select and copy manually')
    }
  }

  return (
    <TooltipProvider>
      <Dialog open={open} onOpenChange={setOpen}>
        <Tooltip>
          <DialogTrigger asChild>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Embed code">
                <Code2 className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
          </DialogTrigger>
          <TooltipContent>Embed code</TooltipContent>
        </Tooltip>

        <DialogContent className="max-w-xl overflow-hidden p-0 shadow-2xl">
          <DialogHeader className="border-b border-border bg-gradient-to-br from-primary/5 to-transparent p-6 pb-4">
            <DialogTitle className="flex items-center gap-2 text-lg">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary">
                <Code2 className="h-4 w-4" />
              </span>
              Embed code
            </DialogTitle>
            <DialogDescription>
              Drop this iframe into any HTML page or Markdown file that supports raw HTML.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 p-6">
            {/* Source URL */}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">Source URL</Label>
              <Input
                readOnly
                value={url}
                onFocus={(e) => e.currentTarget.select()}
                className="h-9 truncate font-mono text-[11px]"
              />
              <p className="text-[10px] text-muted-foreground">
                Encodes your entire config in the URL fragment — no server needed.
              </p>
            </div>

            {/* Width + height controls */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Width</Label>
                <div className="flex gap-1.5">
                  {(['100%', '800px'] as const).map((w) => (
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
              </div>
            </div>

            {/* Embed preview */}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">Embed snippet</Label>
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
                <pre className="max-h-64 overflow-auto p-3 text-[12px] leading-relaxed text-sky-200">
                  <code>{iframeCode}</code>
                </pre>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => window.open(url, '_blank', 'noopener,noreferrer')}
                className="gap-1.5"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Preview URL
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={handleCopy}
                className="ml-auto gap-1.5"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy embed code'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </TooltipProvider>
  )
}

export default EmbedCodeDialog
