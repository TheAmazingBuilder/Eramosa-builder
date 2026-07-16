'use client'

/**
 * JsonImportExport — export the builder config as a JSON file (with a meta
 * block describing app/version/timestamp) and import one back.
 *
 * Exports only shareable fields (no AI secrets). Imports accept either the
 * wrapped format (with `meta` + `state`) or a bare state object — both are
 * loaded via `loadPreset`.
 */
import * as React from 'react'
import { Braces, Download, Upload, AlertCircle } from 'lucide-react'
import {
  Dialog, DialogContent, DialogDescription, DialogHeader,
  DialogTitle, DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { useBuilder } from '@/lib/builder/builder-store'
import { extractShareable } from '@/lib/builder/share-manager'
import { toast } from 'sonner'
import {
  Tooltip, TooltipTrigger, TooltipContent, TooltipProvider,
} from '@/components/ui/tooltip'

/** App identifier + schema version embedded in every export. */
const APP_NAME = 'Eramosa README Builder'
const APP_VERSION = '2.0'
const SCHEMA_VERSION = 2

export function JsonImportExport() {
  const [open, setOpen] = React.useState(false)

  const handleExport = () => {
    const state = useBuilder.getState()
    const shareable = extractShareable(state)
    const payload = {
      meta: {
        app: APP_NAME,
        version: APP_VERSION,
        schemaVersion: SCHEMA_VERSION,
        exportedAt: new Date().toISOString(),
        username: state.username || '',
        builderVersion: APP_VERSION,
      },
      state: shareable,
    }
    const json = JSON.stringify(payload, null, 2)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'config.json'
    a.click()
    URL.revokeObjectURL(url)
    toast.success('config.json downloaded')
    setOpen(false)
  }

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result))
        if (typeof parsed !== 'object' || parsed === null) {
          throw new Error('Not an object')
        }
        // Accept both the wrapped format ({ meta, state }) and a bare state object.
        const state =
          parsed.state && typeof parsed.state === 'object' && !Array.isArray(parsed.state)
            ? parsed.state
            : parsed
        if (typeof state !== 'object' || state === null) {
          throw new Error('Not an object')
        }
        useBuilder.getState().loadPreset(state)
        toast.success('Config imported successfully')
        setOpen(false)
      } catch {
        toast.error('Invalid config file — please check the JSON')
      }
    }
    reader.onerror = () => toast.error('Could not read file')
    reader.readAsText(file)
    // Reset so the same file can be picked again.
    e.target.value = ''
  }

  return (
    <TooltipProvider>
      <Dialog open={open} onOpenChange={setOpen}>
        <Tooltip>
          <DialogTrigger asChild>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Import / Export JSON">
                <Braces className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
          </DialogTrigger>
          <TooltipContent>Import / Export JSON</TooltipContent>
        </Tooltip>

        <DialogContent className="max-w-md overflow-hidden p-0 shadow-2xl">
          <DialogHeader className="border-b border-border bg-gradient-to-br from-primary/5 to-transparent p-6 pb-4">
            <DialogTitle className="flex items-center gap-2 text-lg">
              <div className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary">
                <Braces className="h-4 w-4" />
              </div>
              Import / Export
            </DialogTitle>
            <DialogDescription>
              Save your config as a JSON file or load one back.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 p-6">
            {/* Export */}
            <section className="space-y-2 rounded-lg border border-border bg-card p-4">
              <div className="flex items-center gap-2">
                <Download className="h-4 w-4 text-primary" />
                <Label className="text-sm font-semibold">Export config</Label>
              </div>
              <p className="text-[11px] text-muted-foreground">
                Downloads a <code className="rounded bg-muted px-1 font-mono text-[10px]">config.json</code> with
                every shareable field plus a <code className="rounded bg-muted px-1 font-mono text-[10px]">meta</code>{' '}
                block (app, version, timestamp). AI secrets are never included.
              </p>
              <Button type="button" onClick={handleExport} size="sm" className="w-full gap-1.5">
                <Download className="h-3.5 w-3.5" />
                Download config.json
              </Button>
            </section>

            {/* Import */}
            <section className="space-y-2 rounded-lg border border-border bg-card p-4">
              <div className="flex items-center gap-2">
                <Upload className="h-4 w-4 text-primary" />
                <Label className="text-sm font-semibold">Import config</Label>
              </div>
              <p className="text-[11px] text-muted-foreground">
                Load a previously exported <code className="rounded bg-muted px-1 font-mono text-[10px]">config.json</code> —
                your current state will be replaced.
              </p>
              <label className="block">
                <input
                  type="file"
                  accept="application/json,.json"
                  onChange={handleImport}
                  className="hidden"
                />
                <span className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-md border border-dashed border-border bg-background px-3 py-2 text-xs font-medium text-muted-foreground transition hover:border-primary/40 hover:text-foreground">
                  <Upload className="h-3.5 w-3.5" />
                  Choose config.json…
                </span>
              </label>
              <div className="flex items-start gap-1.5 rounded-md bg-amber-500/5 px-2 py-1.5 text-[10px] text-amber-600 dark:text-amber-400">
                <AlertCircle className="mt-px h-3 w-3 shrink-0" />
                <span>Importing replaces your current state. Export first if you want a backup.</span>
              </div>
            </section>
          </div>
        </DialogContent>
      </Dialog>
    </TooltipProvider>
  )
}

export default JsonImportExport
