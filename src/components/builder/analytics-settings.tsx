'use client'

import * as React from 'react'
import { BarChart3, Check } from 'lucide-react'
import {
  Dialog, DialogContent, DialogDescription, DialogHeader,
  DialogTitle, DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useBuilder, AnalyticsConfig } from '@/lib/builder/builder-store'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

const PROVIDERS: { value: AnalyticsConfig['provider']; label: string; desc: string }[] = [
  { value: 'none', label: 'None', desc: 'No analytics' },
  { value: 'plausible', label: 'Plausible', desc: 'Privacy-friendly, simple' },
  { value: 'umami', label: 'Umami', desc: 'Open-source, self-hosted' },
]

export function AnalyticsSettings() {
  const [open, setOpen] = React.useState(false)
  const analytics = useBuilder((s) => s.analytics)
  const setAnalytics = useBuilder((s) => s.setAnalytics)
  const [local, setLocal] = React.useState(analytics)

  React.useEffect(() => setLocal(analytics), [analytics, open])

  const handleSave = () => {
    setAnalytics(local)
    toast.success('Analytics settings saved')
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          title="README analytics"
          data-action="analytics"
        >
          <BarChart3 className="h-3.5 w-3.5" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md p-0 overflow-hidden shadow-2xl">
        <DialogHeader className="p-6 pb-4 border-b border-border bg-gradient-to-br from-primary/5 to-transparent">
          <DialogTitle className="flex items-center gap-2 text-lg">
            <div className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary">
              <BarChart3 className="h-4 w-4" />
            </div>
            README analytics
          </DialogTitle>
          <DialogDescription>
            Track visits to your standalone HTML README. The analytics script is injected into the exported HTML file.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 p-6">
          {/* Provider selector */}
          <div className="space-y-2">
            <Label className="text-xs font-medium">Provider</Label>
            <div className="grid grid-cols-3 gap-2">
              {PROVIDERS.map((p) => (
                <button
                  key={p.value}
                  type="button"
                  onClick={() => setLocal({ ...local, provider: p.value })}
                  className={cn(
                    'rounded-lg border p-2 text-center transition',
                    local.provider === p.value
                      ? 'border-primary bg-primary/10'
                      : 'border-border bg-background hover:bg-muted/40',
                  )}
                >
                  <div className="text-xs font-medium">{p.label}</div>
                  <div className="text-[10px] text-muted-foreground">{p.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {local.provider !== 'none' && (
            <>
              <div className="space-y-2">
                <Label htmlFor="analytics-domain" className="text-xs font-medium">
                  {local.provider === 'plausible' ? 'Plausible domain' : 'Umami website ID'}
                </Label>
                <Input
                  id="analytics-domain"
                  value={local.domain}
                  onChange={(e) => setLocal({ ...local, domain: e.target.value })}
                  placeholder={local.provider === 'plausible' ? 'yourdomain.com' : 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx'}
                  className="text-sm"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="analytics-script" className="text-xs font-medium">
                  Script source URL (optional)
                </Label>
                <Input
                  id="analytics-script"
                  value={local.scriptSrc}
                  onChange={(e) => setLocal({ ...local, scriptSrc: e.target.value })}
                  placeholder={
                    local.provider === 'plausible'
                      ? 'https://plausible.io/js/script.js'
                      : 'https://your-umami-instance.com/script.js'
                  }
                  className="text-sm font-mono text-xs"
                />
                <p className="text-[10px] text-muted-foreground">
                  Leave empty to use the default script URL for {local.provider}.
                </p>
              </div>
            </>
          )}

          {local.provider === 'none' && (
            <div className="rounded-lg border border-dashed border-border py-8 text-center">
              <BarChart3 className="mx-auto mb-2 h-8 w-8 text-muted-foreground/50" />
              <p className="text-sm text-muted-foreground">
                No analytics will be added to your exported HTML.
              </p>
            </div>
          )}

          <Button onClick={handleSave} className="w-full gap-2" size="sm">
            <Check className="h-4 w-4" />
            Save settings
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
