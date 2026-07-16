'use client'

/**
 * ShareDialog — builds a shareable URL that encodes the entire builder state
 * into the URL fragment, with an inline copy button and an Open button.
 *
 * Uses the share-manager helpers so secrets (aiConfig.apiKey) are never encoded.
 */
import * as React from 'react'
import { Share2, Copy, Check, ExternalLink, Link2 } from 'lucide-react'
import {
  Dialog, DialogContent, DialogDescription, DialogHeader,
  DialogTitle, DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useBuilder } from '@/lib/builder/builder-store'
import { buildShareUrl, estimateShareSize } from '@/lib/builder/share-manager'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import {
  Tooltip, TooltipTrigger, TooltipContent, TooltipProvider,
} from '@/components/ui/tooltip'

export function ShareDialog() {
  const [open, setOpen] = React.useState(false)
  const [copied, setCopied] = React.useState(false)

  // Read the store lazily when the dialog opens so the URL is always fresh.
  const getState = useBuilder.getState
  const [url, setUrl] = React.useState('')
  const [size, setSize] = React.useState(0)

  React.useEffect(() => {
    if (!open) return
    const s = getState()
    setUrl(buildShareUrl(s))
    setSize(estimateShareSize(s))
  }, [open, getState])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      toast.success('Share link copied')
      setTimeout(() => setCopied(false), 1500)
    } catch {
      toast.error('Could not copy — please copy manually')
    }
  }

  const sizeKb = (size / 1024).toFixed(1)
  const tooBig = size > 8000

  return (
    <TooltipProvider>
      <Dialog open={open} onOpenChange={setOpen}>
        <Tooltip>
          <DialogTrigger asChild>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Share">
                <Share2 className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
          </DialogTrigger>
          <TooltipContent>Share</TooltipContent>
        </Tooltip>

        <DialogContent className="max-w-lg overflow-hidden p-0 shadow-2xl">
          <DialogHeader className="border-b border-border bg-gradient-to-br from-primary/5 to-transparent p-6 pb-4">
            <DialogTitle className="flex items-center gap-2 text-lg">
              <div className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary">
                <Link2 className="h-4 w-4" />
              </div>
              Share your README config
            </DialogTitle>
            <DialogDescription>
              The whole builder state is encoded into the URL fragment — no server, no account.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 p-6">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">Shareable link</Label>
              <div className="flex items-center gap-1.5">
                <Input
                  readOnly
                  value={url}
                  onFocus={(e) => e.currentTarget.select()}
                  className="h-9 truncate rounded-lg font-mono text-xs"
                  aria-label="Shareable URL"
                />
                <Button
                  type="button"
                  size="sm"
                  onClick={handleCopy}
                  className="h-9 gap-1.5"
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Copied' : 'Copy'}
                </Button>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-lg border border-border/60 bg-muted/30 px-3 py-2 text-[11px]">
              <span className="text-muted-foreground">Encoded size</span>
              <span
                className={cn(
                  'font-mono font-medium',
                  tooBig ? 'text-amber-600 dark:text-amber-400' : 'text-foreground',
                )}
              >
                {sizeKb} KB {tooBig && '· may exceed URL limits'}
              </span>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => window.open(url, '_blank', 'noopener,noreferrer')}
              className="w-full gap-1.5"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Open in new tab
            </Button>

            <p className="text-[11px] leading-relaxed text-muted-foreground">
              The fragment (<code className="rounded bg-muted px-1 font-mono text-[10px]">#eramosa=…</code>) keeps
              your config private — it&apos;s never sent to a server.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </TooltipProvider>
  )
}

export default ShareDialog
