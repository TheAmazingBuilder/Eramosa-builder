'use client'

import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeRaw from 'rehype-raw'
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize'
import { useBuilder } from '@/lib/builder/builder-store'
import { generateReadme } from '@/lib/builder/markdown-generator'
import { generateStandaloneHtml } from '@/lib/builder/html-exporter'
import { Button } from '@/components/ui/button'
import {
  Eye, Code2, Copy, Download, Check, Monitor, Smartphone,
  RotateCw, FileCode, QrCode, Sun, Moon,
} from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

type Mode = 'preview' | 'raw'
type Device = 'desktop' | 'mobile'
type PreviewTheme = 'dark' | 'light'

export function PreviewPane() {
  const [, force] = React.useReducer((x) => x + 1, 0)
  const [mode, setMode] = React.useState<Mode>('preview')
  const [device, setDevice] = React.useState<Device>('desktop')
  const [copied, setCopied] = React.useState(false)
  const [reloadKey, setReloadKey] = React.useState(0)
  // README preview theme — independent of the app theme. Simulates how GitHub
  // renders the same README differently for light/dark users. Defaults to dark.
  const [previewTheme, setPreviewTheme] = React.useState<PreviewTheme>('dark')

  const togglePreviewTheme = () =>
    setPreviewTheme((t) => (t === 'dark' ? 'light' : 'dark'))

  React.useEffect(() => useBuilder.subscribe(force), [])

  const markdown = React.useMemo(() => generateReadme(), [force, reloadKey])
  const username = useBuilder((s) => s.username)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(markdown)
      setCopied(true)
      toast.success('Markdown copied to clipboard')
      setTimeout(() => setCopied(false), 1500)
    } catch {
      toast.error('Could not copy — please copy manually')
    }
  }

  const handleDownloadMd = () => {
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'README.md'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    toast.success('README.md downloaded')
  }

  const handleDownloadHtml = () => {
    const html = generateStandaloneHtml()
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'index.html'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    toast.success('Standalone HTML downloaded')
  }

  const handleQrCode = () => {
    const profileUrl = `https://github.com/${username || 'yourusername'}`
    // Use a public QR code API
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(profileUrl)}&bgcolor=1e3a8a&color=ffffff`
    window.open(qrUrl, '_blank')
    toast.success('QR code opened in new tab')
  }

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xl">
      {/* Browser chrome header */}
      <div className="border-b border-border bg-muted/40">
        {/* Top row: traffic lights + URL bar */}
        <div className="flex items-center gap-3 px-4 py-2.5">
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-red-400/80" />
            <span className="h-3 w-3 rounded-full bg-yellow-400/80" />
            <span className="h-3 w-3 rounded-full bg-green-400/80" />
          </div>
          <div className="flex flex-1 items-center gap-2 rounded-md border border-border bg-background/60 px-3 py-1.5">
            <svg className="h-3 w-3 text-muted-foreground" viewBox="0 0 16 16" fill="currentColor">
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z" />
            </svg>
            <span className="font-mono text-[11px] text-muted-foreground truncate">
              github.com/{username || 'yourusername'}
            </span>
            <button
              type="button"
              onClick={() => setReloadKey((k) => k + 1)}
              className="ml-auto rounded p-0.5 text-muted-foreground transition hover:text-foreground"
              title="Reload preview"
            >
              <RotateCw className="h-3 w-3" />
            </button>
          </div>
        </div>

        {/* Bottom row: tabs + actions */}
        <div className="flex items-center justify-between gap-2 px-3 pb-2">
          <div className="flex items-center gap-1.5">
            <div className="flex items-center gap-0.5 rounded-lg bg-background/60 p-0.5 border border-border/60">
              <button
                type="button"
                onClick={() => setMode('preview')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition',
                  mode === 'preview'
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <Eye className="h-3 w-3" />
                Preview
              </button>
              <button
                type="button"
                onClick={() => setMode('raw')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition',
                  mode === 'raw'
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <Code2 className="h-3 w-3" />
                Markdown
              </button>
            </div>

            {mode === 'preview' && (
              <div className="flex items-center gap-1.5">
                <div className="hidden items-center gap-0.5 rounded-lg bg-background/60 p-0.5 border border-border/60 sm:flex">
                  <button
                    type="button"
                    onClick={() => setDevice('desktop')}
                    className={cn(
                      'grid h-6 w-6 place-items-center rounded-md transition',
                      device === 'desktop'
                        ? 'bg-primary text-primary-foreground shadow-sm'
                        : 'text-muted-foreground hover:text-foreground',
                    )}
                    title="Desktop"
                  >
                    <Monitor className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDevice('mobile')}
                    className={cn(
                      'grid h-6 w-6 place-items-center rounded-md transition',
                      device === 'mobile'
                        ? 'bg-primary text-primary-foreground shadow-sm'
                        : 'text-muted-foreground hover:text-foreground',
                    )}
                    title="Mobile"
                  >
                    <Smartphone className="h-3 w-3" />
                  </button>
                </div>
                {/* README preview theme toggle — light/dark, independent of app theme */}
                <button
                  type="button"
                  onClick={togglePreviewTheme}
                  className={cn(
                    'grid h-6 w-6 place-items-center rounded-md border border-border/60 bg-background/60 transition',
                    'text-muted-foreground hover:text-foreground',
                  )}
                  title={previewTheme === 'dark' ? 'Switch README to light mode' : 'Switch README to dark mode'}
                  aria-label={`README preview theme: ${previewTheme}`}
                  aria-pressed={previewTheme === 'dark'}
                >
                  {previewTheme === 'dark' ? <Moon className="h-3 w-3" /> : <Sun className="h-3 w-3" />}
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <span className="hidden font-mono text-[10px] text-muted-foreground sm:inline">
              {markdown.length.toLocaleString()} chars
            </span>
            <Button size="sm" variant="outline" className="h-7 gap-1.5 px-2.5 text-xs shadow-sm" onClick={handleCopy}>
              {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
              Copy
            </Button>
            <Button size="sm" variant="outline" className="h-7 gap-1.5 px-2.5 text-xs shadow-sm" onClick={handleQrCode} title="Generate QR code of your profile URL">
              <QrCode className="h-3 w-3" />
              <span className="hidden sm:inline">QR</span>
            </Button>
            <Button size="sm" variant="default" className="h-7 gap-1.5 px-2.5 text-xs shadow-sm" onClick={handleDownloadMd} title="Download README.md">
              <Download className="h-3 w-3" />
              <span className="hidden sm:inline">.md</span>
            </Button>
            <Button size="sm" variant="default" className="h-7 gap-1.5 px-2.5 text-xs shadow-sm" onClick={handleDownloadHtml} title="Download standalone index.html">
              <FileCode className="h-3 w-3" />
              <span className="hidden sm:inline">.html</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="scroll-studio flex-1 overflow-y-auto bg-muted/20">
        <AnimatePresence mode="wait">
          {mode === 'preview' ? (
            <motion.div
              key={`preview-${device}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="min-h-full"
            >
              <div className={cn(
                'mx-auto transition-all duration-300',
                device === 'mobile' ? 'max-w-sm px-3 py-4' : 'max-w-3xl px-6 py-8',
              )}>
                <div
                  className={cn(
                    'rounded-lg shadow-sm transition-colors duration-300',
                    previewTheme === 'dark'
                      ? 'bg-[#0d1117] text-[#e6edf3]'
                      : 'bg-white text-[#1f2328]',
                  )}
                  data-preview-theme={previewTheme}
                >
                  <div className={cn(
                    'mx-auto',
                    device === 'mobile' ? 'max-w-full px-4 py-5' : 'max-w-2xl px-6 py-8',
                  )}>
                    <article className="md-preview" data-md-theme={previewTheme}>
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        rehypePlugins={[rehypeRaw, [rehypeSanitize, { ...defaultSchema, attributes: { ...defaultSchema.attributes, "*": [...(defaultSchema.attributes?.["*"] || []), "align", "style", "width", "height", "target", "rel"], img: [...(defaultSchema.attributes?.img || []), "width", "height", "srcset", "media"], a: [...(defaultSchema.attributes?.a || []), "target", "rel"], source: ["src", "srcset", "media", "type"], picture: [] }, tagNames: [...(defaultSchema.tagNames || []), "picture", "source"] }]]}
                        components={{
                          a: ({ node, ...props }) => (
                            <a {...props} target="_blank" rel="noopener noreferrer" />
                          ),
                        }}
                      >
                        {markdown}
                      </ReactMarkdown>
                    </article>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="raw"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              <pre className="m-0 h-full bg-[#0d1117] p-4 text-[12px] leading-relaxed text-[#e6edf3]">
                <code>{markdown}</code>
              </pre>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-border bg-muted/30 px-3 py-2">
        <span className="text-[10px] text-muted-foreground">
          {mode === 'preview'
            ? `Live render · ${previewTheme} theme`
            : 'Raw markdown'}{' '}
          · auto-synced
        </span>
        <span className="font-mono text-[10px] text-muted-foreground">
          README.md
        </span>
      </div>
    </div>
  )
}
