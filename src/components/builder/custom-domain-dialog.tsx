'use client'

/**
 * CustomDomainDialog — connect a custom domain to your hosted README.
 *
 * Six tabs, one per host: Cloudflare, Vercel, Netlify, Render, Railway, Fly.io.
 * Each tab shows numbered steps with copyable bash/DNS code blocks.
 */
import * as React from 'react'
import { Globe, Copy, Check, Cloud, Rocket, Layout, Server, Train, Plane } from 'lucide-react'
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
  lang?: 'bash' | 'dns' | 'text'
}

interface HostGuide {
  id: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  steps: Step[]
}

const HOSTS: HostGuide[] = [
  {
    id: 'cloudflare',
    label: 'Cloudflare',
    icon: Cloud,
    steps: [
      {
        title: 'Add your domain to Cloudflare',
        body: 'Sign in to Cloudflare and add your domain. Cloudflare will scan your existing DNS records.',
        code: '# In Cloudflare dashboard:\n# "Add a Site" → enter yourdomain.com → select Free plan',
      },
      {
        title: 'Point a CNAME at your README host',
        body: 'Add a CNAME record for the subdomain (e.g. readme) pointing to your Pages or Vercel URL.',
        lang: 'dns',
        code: 'Type   Name     Target                    Proxy\nCNAME  readme   your-readme.pages.dev     Proxied',
      },
      {
        title: 'Set the custom domain in Pages',
        body: 'In Cloudflare Pages → your project → Custom domains → "Set up a custom domain". Enter readme.yourdomain.com.',
        code: '# Pages → Project → Custom domains → Set up a custom domain\n# → readme.yourdomain.com → Activate domain',
      },
      {
        title: 'Wait for SSL to provision',
        body: 'Cloudflare provisions edge certificates automatically. Your README is live at https://readme.yourdomain.com in a few minutes.',
      },
    ],
  },
  {
    id: 'vercel',
    label: 'Vercel',
    icon: Rocket,
    steps: [
      {
        title: 'Deploy your README project',
        body: 'Push your README/HTML project to Vercel (see the Deploy dialog for setup).',
        code: 'vercel --prod',
      },
      {
        title: 'Add a custom domain',
        body: 'In your Vercel project → Settings → Domains → enter your domain (e.g. readme.yourdomain.com).',
        code: '# Or via CLI:\nvercel domains add readme.yourdomain.com',
      },
      {
        title: 'Configure DNS',
        body: 'Vercel shows you the DNS records to add. For a subdomain, add a CNAME; for an apex domain, use an A record or ALIAS.',
        lang: 'dns',
        code: '# Subdomain (CNAME):\nCNAME  readme   cname.vercel-dns.com\n\n# Apex (A):\nA      @       76.76.21.21',
      },
      {
        title: 'Verify & enjoy HTTPS',
        body: 'Click "Verify" in Vercel once DNS propagates. SSL is auto-issued via Let\'s Encrypt.',
      },
    ],
  },
  {
    id: 'netlify',
    label: 'Netlify',
    icon: Layout,
    steps: [
      {
        title: 'Deploy your site to Netlify',
        body: 'Drag-and-drop your build folder, or connect a Git repo. Netlify gives you a free subdomain.',
        code: '# CLI option:\nnpm i -g netlify-cli\nnetlify deploy --prod',
      },
      {
        title: 'Add a custom domain',
        body: 'In Site settings → Domain management → Add custom domain → enter readme.yourdomain.com.',
        code: '# CLI option:\nnetlify domains add readme.yourdomain.com',
      },
      {
        title: 'Update DNS at your registrar',
        body: 'Netlify provides a CNAME target. Point your subdomain at it.',
        lang: 'dns',
        code: 'CNAME  readme  your-site-name.netlify.app',
      },
      {
        title: 'Enable HTTPS',
        body: 'Netlify auto-provisions Let\'s Encrypt certificates. Toggle "Force HTTPS" on in the domain settings.',
      },
    ],
  },
  {
    id: 'render',
    label: 'Render',
    icon: Server,
    steps: [
      {
        title: 'Create a Static Site on Render',
        body: 'Connect your Git repo. Set build command (none) and publish directory to the folder with index.html.',
        code: '# Render dashboard → New → Static Site\n# Build Command: (leave blank)\n# Publish Directory: .',
      },
      {
        title: 'Add a custom domain',
        body: 'In your Static Site → Settings → Custom Domains → "Add Custom Domain".',
      },
      {
        title: 'Add DNS records',
        body: 'Render shows a CNAME target. Add it at your DNS provider.',
        lang: 'dns',
        code: 'CNAME  readme  your-site.onrender.com',
      },
      {
        title: 'Verify & wait for TLS',
        body: 'Render provisions TLS automatically once DNS resolves. Click "Verify" in the dashboard.',
      },
    ],
  },
  {
    id: 'railway',
    label: 'Railway',
    icon: Train,
    steps: [
      {
        title: 'Deploy on Railway',
        body: 'Connect your repo and Railway auto-detects. Expose port 3000 (or your static-server port).',
        code: '# railway up\n# → Settings → Networking → Generate Domain',
      },
      {
        title: 'Add a custom domain',
        body: 'In your service → Settings → Networking → "Custom Domain" → enter your domain.',
      },
      {
        title: 'Configure DNS',
        body: 'Railway provides a CNAME target. Add it at your DNS provider.',
        lang: 'dns',
        code: 'CNAME  readme  your-service.up.railway.app',
      },
      {
        title: 'Confirm & SSL',
        body: 'Railway issues SSL certs automatically. Click "Validate" in the dashboard after DNS propagates.',
      },
    ],
  },
  {
    id: 'fly',
    label: 'Fly.io',
    icon: Plane,
    steps: [
      {
        title: 'Install flyctl & sign in',
        body: 'Install the Fly CLI and authenticate.',
        code: 'curl -L https://fly.io/install.sh | sh\nfly auth login',
      },
      {
        title: 'Launch your app',
        body: 'Run fly launch in your project folder. Pick a region and let Fly create the app.',
        code: 'cd my-readme\nfly launch --no-deploy\nfly deploy',
      },
      {
        title: 'Add a custom domain',
        body: 'Add a certificate for your domain. Fly will show the DNS records you need.',
        code: 'fly certs add readme.yourdomain.com',
      },
      {
        title: 'Set DNS records',
        body: 'Fly shows an A record and/or CNAME. Configure them at your DNS provider.',
        lang: 'dns',
        code: '# Apex (A):\nA      @       66.241.124.<<vary>\n\n# Subdomain (CNAME):\nCNAME  readme  your-app.fly.dev',
      },
    ],
  },
]

export function CustomDomainDialog() {
  const [open, setOpen] = React.useState(false)
  const [active, setActive] = React.useState(HOSTS[0].id)
  const [copied, setCopied] = React.useState<string | null>(null)

  const username = useBuilder((s) => s.username)

  const handleCopy = async (code: string, key: string) => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(key)
      toast.success('Copied to clipboard')
      setTimeout(() => setCopied(null), 1800)
    } catch {
      toast.error('Copy failed')
    }
  }

  const host = HOSTS.find((h) => h.id === active) ?? HOSTS[0]

  return (
    <TooltipProvider>
      <Dialog open={open} onOpenChange={setOpen}>
        <Tooltip>
          <DialogTrigger asChild>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Custom domain">
                <Globe className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
          </DialogTrigger>
          <TooltipContent>Custom domain</TooltipContent>
        </Tooltip>

        <DialogContent className="max-w-3xl overflow-hidden p-0 shadow-2xl">
          <DialogHeader className="border-b border-border bg-gradient-to-br from-primary/5 to-transparent p-6 pb-4">
            <DialogTitle className="flex items-center gap-2 text-lg">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary">
                <Globe className="h-4 w-4" />
              </span>
              Custom domain
            </DialogTitle>
            <DialogDescription>
              Connect a custom domain to your hosted README. Pick your host below for step-by-step DNS instructions.
            </DialogDescription>
          </DialogHeader>

          <div className="p-6">
            <Tabs value={active} onValueChange={setActive}>
              <TabsList className="flex w-full flex-wrap">
                {HOSTS.map((h) => {
                  const Icon = h.icon
                  return (
                    <TabsTrigger key={h.id} value={h.id} className="gap-1.5 text-xs">
                      <Icon className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">{h.label}</span>
                    </TabsTrigger>
                  )
                })}
              </TabsList>

              {HOSTS.map((h) => (
                <TabsContent key={h.id} value={h.id} className="mt-4">
                  <ol className="space-y-3">
                    {h.steps.map((step, i) => {
                      const key = `${h.id}-${i}`
                      const isCopied = copied === key
                      const code = (step.code || '').replace(/yourdomain\.com/g, `${username || 'yourdomain'}.com`)
                      return (
                        <li
                          key={key}
                          className="relative rounded-xl border border-border bg-card p-4"
                        >
                          <div className="flex items-start gap-3">
                            <div
                              className={cn(
                                'grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 text-xs font-bold transition-all',
                                isCopied
                                  ? 'border-emerald-500 bg-emerald-500 text-white'
                                  : 'border-border bg-muted text-muted-foreground',
                              )}
                            >
                              {isCopied ? <Check className="h-3.5 w-3.5" /> : i + 1}
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="text-sm font-semibold">{step.title}</h4>
                              <p className="mt-0.5 text-xs text-muted-foreground">{step.body}</p>
                              {step.code && (
                                <div className="group relative mt-2.5 overflow-hidden rounded-lg border border-border bg-[#0d1117]">
                                  <div className="flex items-center justify-between border-b border-white/5 px-3 py-1.5">
                                    <span className="font-mono text-[10px] uppercase tracking-wider text-white/40">
                                      {step.lang || 'bash'}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => handleCopy(code, key)}
                                      className="flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] text-white/60 transition hover:bg-white/10 hover:text-white"
                                    >
                                      {isCopied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                                      {isCopied ? 'Copied' : 'Copy'}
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
                </TabsContent>
              ))}
            </Tabs>

            <div className="mt-5 rounded-lg border border-border/60 bg-muted/30 px-3 py-2 text-[11px] text-muted-foreground">
              DNS propagation typically takes 5–30 minutes; apex A records can take up to 48 hours.
              SSL is auto-provisioned by all six hosts once DNS verifies.
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </TooltipProvider>
  )
}

export default CustomDomainDialog
