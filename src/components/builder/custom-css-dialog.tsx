'use client'

/**
 * CustomCssDialog — edit custom CSS that gets injected into the standalone
 * HTML export (and the live preview).
 *
 * IMPORTANT: GitHub README does NOT render custom <style> tags — GitHub
 * strips them. Custom CSS only affects:
 *   • the standalone index.html export (Download HTML)
 *   • the live preview inside Eramosa
 *
 * A warning banner explains this limitation so users don't expect custom
 * styles to show up on github.com.
 */
import * as React from 'react'
import { Code2, AlertTriangle, Check, RotateCcw } from 'lucide-react'
import {
  Dialog, DialogContent, DialogDescription, DialogHeader,
  DialogTitle, DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useBuilder } from '@/lib/builder/builder-store'
import { toast } from 'sonner'
import {
  Tooltip, TooltipTrigger, TooltipContent, TooltipProvider,
} from '@/components/ui/tooltip'

const PLACEHOLDER_CSS = `/* Custom CSS — injected into the HTML export and live preview */
/* Note: GitHub strips <style> tags from README.md, so these styles
   only show up in your standalone HTML export. */

body {
  font-family: 'Inter', system-ui, sans-serif;
}

h1, h2, h3 {
  letter-spacing: -0.02em;
}

a {
  text-decoration: underline wavy;
}`

export function CustomCssDialog() {
  const [open, setOpen] = React.useState(false)
  const customCss = useBuilder((s) => s.customCss)
  const set = useBuilder((s) => s.set)

  const [draft, setDraft] = React.useState(customCss)

  React.useEffect(() => {
    if (open) setDraft(customCss)
  }, [open, customCss])

  const handleApply = () => {
    set('customCss', draft)
    toast.success('Custom CSS applied to preview & HTML export')
    setOpen(false)
  }

  const handleClear = () => {
    setDraft('')
    set('customCss', '')
    toast.info('Custom CSS cleared')
  }

  return (
    <TooltipProvider>
      <Dialog open={open} onOpenChange={setOpen}>
        <Tooltip>
          <DialogTrigger asChild>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Custom CSS">
                <Code2 className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
          </DialogTrigger>
          <TooltipContent>Custom CSS</TooltipContent>
        </Tooltip>

        <DialogContent className="max-w-2xl overflow-hidden p-0 shadow-2xl">
          <DialogHeader className="border-b border-border bg-gradient-to-br from-primary/5 to-transparent p-6 pb-4">
            <DialogTitle className="flex items-center gap-2 text-lg">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary">
                <Code2 className="h-4 w-4" />
              </span>
              Custom CSS
            </DialogTitle>
            <DialogDescription>
              Inject custom styles into the live preview and standalone HTML export.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 p-6">
            {/* Warning */}
            <div className="flex items-start gap-2.5 rounded-lg border border-amber-500/30 bg-amber-500/5 p-3">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <div className="text-xs">
                <div className="font-medium text-amber-700 dark:text-amber-300">
                  GitHub README limitation
                </div>
                <p className="mt-0.5 text-amber-700/80 dark:text-amber-300/80">
                  GitHub strips <code className="rounded bg-amber-500/10 px-1 font-mono">&lt;style&gt;</code> tags from README.md.
                  These styles only apply to your standalone HTML export and the Eramosa preview — not to github.com.
                </p>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-medium">CSS editor</Label>
                <span className="font-mono text-[10px] text-muted-foreground">
                  {draft.length} chars · {draft.split('\n').length} lines
                </span>
              </div>
              <Textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={PLACEHOLDER_CSS}
                rows={12}
                spellCheck={false}
                className="resize-none rounded-lg border-border bg-[#0d1117] font-mono text-[12px] leading-relaxed text-emerald-200"
                style={{ tabSize: 2 }}
              />
            </div>

            <div className="flex items-center justify-between gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleClear}
                className="gap-1.5 text-xs text-muted-foreground"
              >
                <RotateCcw className="h-3 w-3" />
                Clear
              </Button>
              <Button type="button" size="sm" onClick={handleApply} className="gap-1.5">
                <Check className="h-3.5 w-3.5" />
                Apply CSS
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </TooltipProvider>
  )
}

export default CustomCssDialog
