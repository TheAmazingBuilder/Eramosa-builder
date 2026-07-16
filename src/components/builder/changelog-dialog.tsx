'use client'

/**
 * ChangelogDialog — manage a changelog section for your README.
 *
 *   • Form: version string + multi-line changes (one per line)
 *   • List of existing entries with delete buttons
 *
 * Uses `addChangelogEntry` and `removeChangelogEntry` from the builder store.
 */
import * as React from 'react'
import { History, Plus, Trash2, Calendar, Tag, ListChecks } from 'lucide-react'
import {
  Dialog, DialogContent, DialogDescription, DialogHeader,
  DialogTitle, DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { useBuilder, uid, type ChangelogEntry } from '@/lib/builder/builder-store'
import { toast } from 'sonner'
import {
  Tooltip, TooltipTrigger, TooltipContent, TooltipProvider,
} from '@/components/ui/tooltip'

export function ChangelogDialog() {
  const [open, setOpen] = React.useState(false)
  const [version, setVersion] = React.useState('')
  const [date, setDate] = React.useState(() => new Date().toISOString().slice(0, 10))
  const [changes, setChanges] = React.useState('')

  const changelog = useBuilder((s) => s.changelog)
  const addChangelogEntry = useBuilder((s) => s.addChangelogEntry)
  const removeChangelogEntry = useBuilder((s) => s.removeChangelogEntry)

  const handleAdd = () => {
    const v = version.trim()
    if (!v) {
      toast.error('Version is required (e.g. 1.0.0)')
      return
    }
    const changeList = changes
      .split('\n')
      .map((c) => c.trim())
      .filter(Boolean)
    if (changeList.length === 0) {
      toast.error('Add at least one change')
      return
    }
    const entry: ChangelogEntry = {
      id: uid('cl'),
      version: v,
      date: date || new Date().toISOString().slice(0, 10),
      changes: changeList,
    }
    addChangelogEntry(entry)
    toast.success(`Added v${v} to changelog`)
    setVersion('')
    setChanges('')
    setDate(new Date().toISOString().slice(0, 10))
  }

  const handleRemove = (entry: ChangelogEntry) => {
    removeChangelogEntry(entry.id)
    toast.info(`Removed v${entry.version}`)
  }

  return (
    <TooltipProvider>
      <Dialog open={open} onOpenChange={setOpen}>
        <Tooltip>
          <DialogTrigger asChild>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Changelog">
                <History className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
          </DialogTrigger>
          <TooltipContent>Changelog</TooltipContent>
        </Tooltip>

        <DialogContent className="max-w-2xl overflow-hidden p-0 shadow-2xl">
          <DialogHeader className="border-b border-border bg-gradient-to-br from-primary/5 to-transparent p-6 pb-4">
            <DialogTitle className="flex items-center gap-2 text-lg">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary">
                <History className="h-4 w-4" />
              </span>
              Changelog
              {changelog.length > 0 && (
                <Badge variant="secondary" className="ml-1 font-mono text-[10px]">
                  {changelog.length} {changelog.length === 1 ? 'entry' : 'entries'}
                </Badge>
              )}
            </DialogTitle>
            <DialogDescription>
              Track README versions and what changed. Renders as a collapsible &lt;details&gt; block.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5 p-6">
            {/* Add form */}
            <div className="space-y-3 rounded-xl border border-border bg-card p-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">
                    <Tag className="mr-1 inline h-3 w-3" />
                    Version
                  </Label>
                  <Input
                    value={version}
                    onChange={(e) => setVersion(e.target.value)}
                    placeholder="1.0.0"
                    className="h-9 font-mono text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">
                    <Calendar className="mr-1 inline h-3 w-3" />
                    Date
                  </Label>
                  <Input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="h-9"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-medium">
                  <ListChecks className="mr-1 inline h-3 w-3" />
                  Changes (one per line)
                </Label>
                <Textarea
                  value={changes}
                  onChange={(e) => setChanges(e.target.value)}
                  placeholder={'Added banner generator\nFixed stats card layout\nUpdated tech stack'}
                  rows={4}
                  className="resize-none text-sm"
                />
                <p className="text-[10px] text-muted-foreground">
                  Each non-empty line becomes a bullet point in the changelog.
                </p>
              </div>

              <Button
                type="button"
                onClick={handleAdd}
                size="sm"
                className="w-full gap-1.5"
              >
                <Plus className="h-3.5 w-3.5" />
                Add entry
              </Button>
            </div>

            {/* Existing entries */}
            <div className="space-y-2">
              <Label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Entries
              </Label>
              {changelog.length === 0 ? (
                <div className="rounded-lg border border-dashed border-border bg-muted/20 p-6 text-center text-sm text-muted-foreground">
                  No changelog entries yet. Add your first version above.
                </div>
              ) : (
                <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
                  {[...changelog].reverse().map((entry) => (
                    <div
                      key={entry.id}
                      className="group rounded-lg border border-border bg-card p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary" className="font-mono text-[11px]">
                            v{entry.version}
                          </Badge>
                          <span className="font-mono text-[10px] text-muted-foreground">
                            {entry.date}
                          </span>
                        </div>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-muted-foreground hover:text-rose-500"
                              onClick={() => handleRemove(entry)}
                              aria-label={`Delete v${entry.version}`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>Delete entry</TooltipContent>
                        </Tooltip>
                      </div>
                      <ul className="mt-2 space-y-1">
                        {entry.changes.map((c, i) => (
                          <li key={i} className="flex gap-1.5 text-xs text-muted-foreground">
                            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-primary" />
                            {c}
                          </li>
                        ))}
                      </ul>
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

export default ChangelogDialog
