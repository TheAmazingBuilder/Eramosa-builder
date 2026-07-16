'use client'

/**
 * StepProjects — featured projects manager.
 *
 * Add / remove repos that get rendered as cards in the README. An enable
 * toggle controls the projects add-on. The add form takes owner/repo and
 * auto-builds the GitHub URL; existing projects show with delete and external
 * links.
 */
import * as React from 'react'
import { motion } from 'framer-motion'
import {
  FolderGit2, Plus, Star, ExternalLink, Trash2, Github,
} from 'lucide-react'
import { useBuilder, type FeaturedProject, uid } from '@/lib/builder/builder-store'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import {
  Tooltip, TooltipTrigger, TooltipContent, TooltipProvider,
} from '@/components/ui/tooltip'
import { container, item, SubSection, SubSectionEmpty } from './_subsection'

export function StepProjects() {
  const projects = useBuilder((s) => s.projects)
  const addProject = useBuilder((s) => s.addProject)
  const removeProject = useBuilder((s) => s.removeProject)
  const set = useBuilder((s) => s.set)
  const addons = useBuilder((s) => s.addons)
  const toggleAddon = useBuilder((s) => s.toggleAddon)

  const [owner, setOwner] = React.useState('')
  const [repo, setRepo] = React.useState('')
  const [desc, setDesc] = React.useState('')

  const handleAdd = () => {
    if (!owner.trim() || !repo.trim()) return
    const p: FeaturedProject = {
      id: uid('proj'),
      name: `${owner.trim()}/${repo.trim()}`,
      description: desc.trim(),
      url: `https://github.com/${owner.trim()}/${repo.trim()}`,
      language: '',
      stars: 0,
    }
    addProject(p)
    setOwner('')
    setRepo('')
    setDesc('')
  }

  const handleRemove = (id: string) => removeProject(id)

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item} className="space-y-2">
        <div className="flex items-center gap-2">
          <div className="grid h-7 w-7 place-items-center rounded-lg bg-primary/10 text-primary">
            <FolderGit2 className="h-3.5 w-3.5" />
          </div>
          <h2 className="text-xl font-semibold tracking-tight">Projects</h2>
          <span className="rounded-full bg-primary/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-primary">
            {projects.length} pinned
          </span>
        </div>
        <p className="text-sm text-muted-foreground">
          Showcase up to six featured repos. They render as cards in the README.
        </p>
      </motion.div>

      {/* Enable toggle */}
      <motion.div
        variants={item}
        className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card p-3 shadow-sm"
      >
        <div>
          <div className="text-sm font-semibold">Show projects section</div>
          <div className="text-[11px] text-muted-foreground">
            Renders a &ldquo;Featured projects&rdquo; block with repo cards.
          </div>
        </div>
        <Switch
          checked={addons.enabled.projects}
          onCheckedChange={() => toggleAddon('projects')}
          aria-label="Toggle projects section"
        />
      </motion.div>

      <SubSection
        title="Featured projects"
        description="repos you want to highlight"
        icon={FolderGit2}
        enabled={addons.enabled.projects}
        onToggle={() => toggleAddon('projects')}
        count={projects.length}
      >
        {/* Add form: owner / repo / description */}
        <div className="grid grid-cols-1 gap-2 rounded-lg border border-dashed border-border bg-background p-3 sm:grid-cols-[1fr_1fr_auto]">
          <Field label="Owner">
            <Input
              value={owner}
              onChange={(e) => setOwner(e.target.value)}
              placeholder="octocat"
              className="h-8 text-sm"
            />
          </Field>
          <Field label="Repo">
            <Input
              value={repo}
              onChange={(e) => setRepo(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && owner.trim() && repo.trim()) {
                  e.preventDefault()
                  handleAdd()
                }
              }}
              placeholder="hello-world"
              className="h-8 text-sm"
            />
          </Field>
          <div className="flex items-end">
            <Button
              type="button"
              size="sm"
              onClick={handleAdd}
              disabled={!owner.trim() || !repo.trim()}
              className="h-8 gap-1.5"
            >
              <Plus className="h-3.5 w-3.5" />
              Pin
            </Button>
          </div>
          <div className="sm:col-span-3">
            <Field label="Description (optional)">
              <Textarea
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                rows={2}
                placeholder="One sentence about what it does."
                className="resize-none text-sm"
              />
            </Field>
          </div>
        </div>

        {/* Project list */}
        {projects.length === 0 ? (
          <SubSectionEmpty
            icon="📦"
            message="No projects yet. Add an owner/repo above to pin one."
          />
        ) : (
          <div className="space-y-2">
            {projects.map((p) => (
              <motion.div
                key={p.id}
                variants={item}
                className="group flex items-start gap-3 rounded-lg border border-border bg-background p-3 transition hover:border-primary/30"
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-primary/10 text-primary">
                  <Github className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-sm font-semibold">{p.name}</span>
                    {p.language && (
                      <span className="rounded-full bg-muted px-1.5 py-0.5 font-mono text-[9px] text-muted-foreground">
                        {p.language}
                      </span>
                    )}
                    {p.stars > 0 && (
                      <span className="flex items-center gap-0.5 text-[10px] text-muted-foreground">
                        <Star className="h-2.5 w-2.5 text-amber-500" />
                        {p.stars}
                      </span>
                    )}
                  </div>
                  {p.description && (
                    <div className="truncate text-[11px] text-muted-foreground">
                      {p.description}
                    </div>
                  )}
                  {p.url && (
                    <a
                      href={p.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-0.5 inline-flex items-center gap-0.5 text-[11px] text-primary hover:underline"
                    >
                      <ExternalLink className="h-2.5 w-2.5" />
                      {p.url.replace('https://', '')}
                    </a>
                  )}
                </div>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 shrink-0 text-muted-foreground hover:text-destructive"
                        onClick={() => handleRemove(p.id)}
                        aria-label={`Remove ${p.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Remove project</TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </motion.div>
            ))}
          </div>
        )}
      </SubSection>
    </motion.div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <Label className="text-[11px] text-muted-foreground">{label}</Label>
      {children}
    </div>
  )
}

export default StepProjects
