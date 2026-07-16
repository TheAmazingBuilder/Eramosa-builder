'use client'

/**
 * DeployBar — deploy your README to GitHub Pages or Vercel.
 *
 * Tabs:
 *   • GitHub Pages — 4 numbered steps with bash snippets + copy buttons
 *   • Vercel       — 4 numbered steps with bash snippets + copy buttons
 *
 * An architecture diagram at the top shows 3 boxes connected by arrows:
 *   Build README → Push to repo → Go live
 *
 * Each step has a success checkmark once its code block has been copied.
 */
import * as React from 'react'
import { Rocket, Copy, Check, ArrowRight, CheckCircle2, GitBranch, Globe, Terminal } from 'lucide-react'
import {
  Dialog, DialogContent, DialogDescription, DialogHeader,
  DialogTitle, DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useBuilder } from '@/lib/builder/builder-store'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import {
  Tooltip, TooltipTrigger, TooltipContent, TooltipProvider,
} from '@/components/ui/tooltip'

interface Step {
  title: string
  body: string
  code?: string
}

const GITHUB_PAGES_STEPS: Step[] = [
  {
    title: 'Generate your README',
    body: 'Customize your README in the builder, then download it as README.md.',
    code: '# Click "Download MD" in the command palette (⌘K)',
  },
  {
    title: 'Create a GitHub repository',
    body: 'Make a new public repo named <username>.github.io, or use any repo with a /docs folder.',
    code: 'git init my-readme && cd my-readme\ngit remote add origin git@github.com:USERNAME/USERNAME.github.io.git',
  },
  {
    title: 'Push your README',
    body: 'Add the README.md to your repo and push to the main branch.',
    code: 'cp ~/Downloads/README.md .\ngit add README.md\ngit commit -m "docs: add README"\ngit push -u origin main',
  },
  {
    title: 'Enable GitHub Pages',
    body: 'In your repo Settings → Pages, deploy from the main branch root. Your README is live at https://USERNAME.github.io within ~30 seconds.',
    code: '# Open in browser:\n# https://github.com/USERNAME/USERNAME.github.io/settings/pages',
  },
]

const VERCEL_STEPS: Step[] = [
  {
    title: 'Install the Vercel CLI',
    body: 'Install the Vercel CLI globally so you can deploy from your terminal.',
    code: 'npm i -g vercel',
  },
  {
    title: 'Download your README + HTML',
    body: 'Use the command palette (⌘K) to download both README.md and a standalone index.html.',
    code: '# ⌘K → "Download MD"\n# ⌘K → "Download HTML"',
  },
  {
    title: 'Initialize the project',
    body: 'Place index.html at the project root and run vercel to link the project.',
    code: 'mv ~/Downloads/index.html .\nvercel link\n# Confirm project setup when prompted',
  },
  {
    title: 'Deploy to production',
    body: 'Ship to production. Vercel gives you a free https://<project>.vercel.app URL instantly.',
    code: 'vercel --prod\n# → https://your-readme.vercel.app',
  },
]

const ARCHITECTURE = [
  { icon: GitBranch, label: 'Build README', sub: 'in Eramosa' },
  { icon: Terminal, label: 'Push to repo', sub: 'git push' },
  { icon: Globe, label: 'Go live', sub: 'public URL' },
]

export function DeployBar({ variant = 'ghost' }: { variant?: 'ghost' | 'default' } = {}) {
  const [open, setOpen] = React.useState(false)
  const [tab, setTab] = React.useState<'pages' | 'vercel'>('pages')
  const [copiedStep, setCopiedStep] = React.useState<string | null>(null)

  const username = useBuilder((s) => s.username)

  const handleCopy = async (code: string, key: string) => {
    try {
      await navigator.clipboard.writeText(code)
      setCopiedStep(key)
      toast.success('Copied to clipboard')
      setTimeout(() => setCopiedStep(null), 1800)
    } catch {
      toast.error('Copy failed — select and copy manually')
    }
  }

  const steps = tab === 'pages' ? GITHUB_PAGES_STEPS : VERCEL_STEPS

  return (
    <TooltipProvider>
      <Dialog open={open} onOpenChange={setOpen}>
        <Tooltip>
          <DialogTrigger asChild>
            <TooltipTrigger asChild>
              <Button variant={variant} size="icon" className="h-8 w-8" aria-label="Deploy">
                <Rocket className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
          </DialogTrigger>
          <TooltipContent>Deploy</TooltipContent>
        </Tooltip>

        <DialogContent className="flex max-h-[90vh] max-w-3xl flex-col overflow-hidden p-0 shadow-2xl">
          <DialogHeader className="border-b border-border bg-gradient-to-br from-primary/5 to-transparent p-6 pb-4">
            <DialogTitle className="flex items-center gap-2 text-lg">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary">
                <Rocket className="h-4 w-4" />
              </span>
              Deploy your README
            </DialogTitle>
            <DialogDescription>
              Ship a hosted version of your README in minutes. Two options — both free.
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto p-6">
            {/* Architecture diagram */}
            <section className="mb-6">
              <div className="flex items-center justify-between gap-2 rounded-2xl border border-border bg-muted/30 p-4">
                {ARCHITECTURE.map((node, i) => {
                  const Icon = node.icon
                  return (
                    <React.Fragment key={node.label}>
                      <div className="flex flex-1 flex-col items-center gap-1 text-center">
                        <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary">
                          <Icon className="h-5 w-5" />
                        </div>
                        <div className="text-xs font-semibold">{node.label}</div>
                        <div className="text-[10px] text-muted-foreground">{node.sub}</div>
                      </div>
                      {i < ARCHITECTURE.length - 1 && (
                        <ArrowRight className="h-5 w-5 shrink-0 text-muted-foreground" />
                      )}
                    </React.Fragment>
                  )
                })}
              </div>
            </section>

            {/* Tabs */}
            <Tabs value={tab} onValueChange={(v) => setTab(v as 'pages' | 'vercel')}>
              <TabsList className="w-full">
                <TabsTrigger value="pages" className="gap-1.5">
                  <GitBranch className="h-3.5 w-3.5" />
                  GitHub Pages
                </TabsTrigger>
                <TabsTrigger value="vercel" className="gap-1.5">
                  <Globe className="h-3.5 w-3.5" />
                  Vercel
                </TabsTrigger>
              </TabsList>

              <TabsContent value="pages" className="mt-4">
                <StepsList
                  steps={GITHUB_PAGES_STEPS}
                  copiedStep={copiedStep}
                  onCopy={handleCopy}
                  tabKey="pages"
                  username={username}
                />
              </TabsContent>

              <TabsContent value="vercel" className="mt-4">
                <StepsList
                  steps={VERCEL_STEPS}
                  copiedStep={copiedStep}
                  onCopy={handleCopy}
                  tabKey="vercel"
                  username={username}
                />
              </TabsContent>
            </Tabs>

            {/* Success banner */}
            <div className="mt-6 flex items-start gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <div className="text-sm">
                <div className="font-medium text-emerald-700 dark:text-emerald-300">
                  You&apos;re live! 🎉
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Your README is now hosted at{' '}
                  <code className="rounded bg-muted px-1 py-0.5 font-mono text-[11px]">
                    https://{username || 'USERNAME'}.github.io
                  </code>{' '}
                  (GitHub Pages) or your Vercel URL. Share it anywhere.
                </p>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </TooltipProvider>
  )
}

function StepsList({
  steps, copiedStep, onCopy, tabKey, username,
}: {
  steps: Step[]
  copiedStep: string | null
  onCopy: (code: string, key: string) => void
  tabKey: string
  username: string
}) {
  return (
    <ol className="space-y-3">
      {steps.map((step, i) => {
        const key = `${tabKey}-${i}`
        const copied = copiedStep === key
        const code = (step.code || '').replace(/USERNAME/g, username || 'USERNAME')
        return (
          <li
            key={key}
            className="relative rounded-xl border border-border bg-card p-4"
          >
            <div className="flex items-start gap-3">
              <div
                className={cn(
                  'grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 text-xs font-bold transition-all',
                  copied
                    ? 'border-emerald-500 bg-emerald-500 text-white'
                    : 'border-border bg-muted text-muted-foreground',
                )}
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : i + 1}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-semibold">{step.title}</h4>
                <p className="mt-0.5 text-xs text-muted-foreground">{step.body}</p>
                {step.code && (
                  <div className="group relative mt-2.5 overflow-hidden rounded-lg border border-border bg-[#0d1117]">
                    <div className="flex items-center justify-between border-b border-white/5 px-3 py-1.5">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-white/40">bash</span>
                      <button
                        type="button"
                        onClick={() => onCopy(code, key)}
                        className="flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] text-white/60 transition hover:bg-white/10 hover:text-white"
                      >
                        {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                        {copied ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                    <pre className="overflow-x-auto p-3 text-[12px] leading-relaxed text-emerald-300">
                      <code>{code}</code>
                    </pre>
                  </div>
                )}
              </div>
            </div>
          </li>
        )
      })}
    </ol>
  )
}

export default DeployBar
