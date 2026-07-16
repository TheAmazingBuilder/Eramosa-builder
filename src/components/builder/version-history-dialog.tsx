'use client'

/**
 * VersionHistoryDialog — save named snapshots of the builder state, restore
 * them, or delete them.
 *
 * Uses the store's `saveVersion`, `restoreVersion`, and `deleteVersion`
 * actions. Each snapshot stores shareable state (no AI secrets).
 */
import * as React from 'react'
import { History, Save, RotateCcw, Trash2, Clock } from 'lucide-react'
import {
  Dialog, DialogContent, DialogDescription, DialogHeader,
  DialogTitle, DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useBuilder, type VersionSnapshot } from '@/lib/builder/builder-store'
import { toast } from 'sonner'
import {
  Tooltip, TooltipTrigger, TooltipContent, TooltipProvider,
} from '@/components/ui/tooltip'

export function VersionHistoryDialog() {
  const [open, setOpen] = React.useState(false)
  const [label, setLabel] = React.useState('')

  const versionHistory = useBuilder((s) => s.versionHistory)
  const saveVersion = useBuilder((s) => s.saveVersion)
  const restoreVersion = useBuilder((s) => s.restoreVersion)
  const deleteVersion = useBuilder((s) => s.deleteVersion)

  const handleSave = () => {
    saveVersion(label.trim())
    toast.success(label.trim() ? `Saved "${label.trim()}"` : 'Version saved')
    setLabel('')
  }

  const handleRestore = (v: VersionSnapshot) => {
    if (!confirm(`Restore "${v.label}"? Current state will be replaced.`)) return
    restoreVersion(v.id)
    toast.success(`Restored "${v.label}"`)
    setOpen(false)
  }

  const handleDelete = (v: VersionSnapshot) => {
    deleteVersion(v.id)
    toast.info(`Deleted "${v.label}"`)
  }

  return (
    <TooltipProvider>
      <Dialog open={open} onOpenChange={setOpen}>
        <Tooltip>
          <DialogTrigger asChild>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Version history">
                <History className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
          </DialogTrigger>
          <TooltipContent>Version history</TooltipContent>
        </Tooltip>

        <DialogContent className="max-w-lg overflow-hidden p-0 shadow-2xl">
          <DialogHeader className="border-b border-border bg-gradient-to-br from-primary/5 to-transparent p-6 pb-4">
            <DialogTitle className="flex items-center gap-2 text-lg">
              <div className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary">
                <History className="h-4 w-4" />
              </div>
              Version history
            </DialogTitle>
            <DialogDescription>
              Save named snapshots and restore them anytime.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 p-6">
            {/* Save current */}
            <div className="space-y-2 rounded-lg border border-border bg-card p-3">
              <Label className="text-xs font-medium">Save current state</Label>
              <div className="flex gap-2">
                <Input
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSave()}
                  placeholder="e.g. Before banner redesign"
                  className="h-9 rounded-lg text-sm"
                />
                <Button type="button" onClick={handleSave} size="sm" className="h-9 gap-1.5">
                  <Save className="h-3.5 w-3.5" />
                  Save
                </Button>
              </div>
            </div>

            {/* List */}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Snapshots ({versionHistory.length})
              </Label>
              {versionHistory.length === 0 ? (
                <div className="rounded-lg border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
                  No snapshots yet. Save one above.
                </div>
              ) : (
                <div className="max-h-96 space-y-1.5 overflow-y-auto">
                  {[...versionHistory].reverse().map((v) => (
                    <div
                      key={v.id}
                      className="flex items-center gap-2 rounded-lg border border-border bg-card p-2.5"
                    >
                      <Clock className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-medium">{v.label}</div>
                        <div className="text-[10px] text-muted-foreground">
                          {new Date(v.timestamp).toLocaleString()}
                        </div>
                      </div>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => handleRestore(v)}
                            aria-label="Restore"
                          >
                            <RotateCcw className="h-3 w-3" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>Restore</TooltipContent>
                      </Tooltip>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-destructive hover:bg-destructive/10 hover:text-destructive"
                            onClick={() => handleDelete(v)}
                            aria-label="Delete"
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>Delete</TooltipContent>
                      </Tooltip>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </TooltipProvider>
  )
}

export default VersionHistoryDialog
