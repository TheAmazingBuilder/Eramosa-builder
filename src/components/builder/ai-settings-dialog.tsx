'use client'

/**
 * AiSettingsDialog — configure the AI provider used by the AI Bio generator
 * and other LLM-powered features.
 *
 * Fields:
 *   • Provider  — GLM / OpenAI / Anthropic / Custom
 *   • API key   — password input (never persisted to localStorage)
 *   • Model     — e.g. glm-4.6, gpt-4o, claude-3-5-sonnet
 *   • Endpoint  — base URL override (for Custom / proxy setups)
 *
 * Writes via `setAIConfig`. A "Coming soon" note clarifies that live AI
 * features are rolling out gradually.
 */
import * as React from 'react'
import { Sparkles, Key, Cpu, Link2, Eye, EyeOff, Check, Lock } from 'lucide-react'
import {
  Dialog, DialogContent, DialogDescription, DialogHeader,
  DialogTitle, DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { useBuilder, type AIConfig } from '@/lib/builder/builder-store'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import {
  Tooltip, TooltipTrigger, TooltipContent, TooltipProvider,
} from '@/components/ui/tooltip'

const PROVIDERS: {
  value: AIConfig['provider']
  label: string
  emoji: string
  defaultModel: string
  defaultEndpoint: string
  keyPlaceholder: string
}[] = [
  {
    value: 'glm',
    label: 'GLM (Z.ai)',
    emoji: '✨',
    defaultModel: 'glm-4.6',
    defaultEndpoint: 'https://open.bigmodel.cn/api/paas/v4',
    keyPlaceholder: 'your-glm-api-key',
  },
  {
    value: 'openai',
    label: 'OpenAI',
    emoji: '🟢',
    defaultModel: 'gpt-4o',
    defaultEndpoint: 'https://api.openai.com/v1',
    keyPlaceholder: 'sk-…',
  },
  {
    value: 'anthropic',
    label: 'Anthropic',
    emoji: '🟣',
    defaultModel: 'claude-3-5-sonnet-20241022',
    defaultEndpoint: 'https://api.anthropic.com/v1',
    keyPlaceholder: 'sk-ant-…',
  },
  {
    value: 'custom',
    label: 'Custom',
    emoji: '⚙️',
    defaultModel: '',
    defaultEndpoint: '',
    keyPlaceholder: 'your-api-key',
  },
]

export function AiSettingsDialog() {
  const [open, setOpen] = React.useState(false)
  const aiConfig = useBuilder((s) => s.aiConfig)
  const setAIConfig = useBuilder((s) => s.setAIConfig)

  const [showKey, setShowKey] = React.useState(false)
  const [draft, setDraft] = React.useState<AIConfig>(aiConfig)

  React.useEffect(() => {
    if (open) setDraft(aiConfig)
  }, [open, aiConfig])

  const handleProviderChange = (provider: AIConfig['provider']) => {
    const p = PROVIDERS.find((x) => x.value === provider)!
    setDraft((d) => ({
      ...d,
      provider,
      model: d.model || p.defaultModel,
      baseUrl: d.baseUrl || p.defaultEndpoint,
    }))
  }

  const handleSave = () => {
    setAIConfig(draft)
    toast.success('AI settings saved', {
      description: 'API key is held in memory only — never written to disk.',
    })
    setOpen(false)
  }

  const handleClear = () => {
    const cleared: AIConfig = {
      provider: 'glm', apiKey: '', model: '', baseUrl: '',
    }
    setDraft(cleared)
    setAIConfig(cleared)
    toast.info('AI settings cleared')
  }

  const currentProvider = PROVIDERS.find((p) => p.value === draft.provider)!
  const maskedKey = draft.apiKey
    ? `${draft.apiKey.slice(0, 3)}${'•'.repeat(Math.max(0, draft.apiKey.length - 6))}${draft.apiKey.slice(-3)}`
    : ''

  return (
    <TooltipProvider>
      <Dialog open={open} onOpenChange={setOpen}>
        <Tooltip>
          <DialogTrigger asChild>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="AI settings">
                <Sparkles className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
          </DialogTrigger>
          <TooltipContent>AI settings</TooltipContent>
        </Tooltip>

        <DialogContent className="max-w-lg overflow-hidden p-0 shadow-2xl">
          <DialogHeader className="border-b border-border bg-gradient-to-br from-primary/5 to-transparent p-6 pb-4">
            <DialogTitle className="flex items-center gap-2 text-lg">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary">
                <Sparkles className="h-4 w-4" />
              </span>
              AI settings
            </DialogTitle>
            <DialogDescription>
              Configure the LLM provider used by AI Bio and other smart features.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 p-6">
            {/* Coming soon note */}
            <div className="flex items-start gap-2.5 rounded-lg border border-primary/30 bg-primary/5 p-3">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <div className="text-xs">
                <div className="font-medium text-primary">Coming soon</div>
                <p className="mt-0.5 text-muted-foreground">
                  Live AI features are rolling out gradually. The default GLM backend already powers the AI Bio generator — configure a custom provider here to bring your own key.
                </p>
              </div>
            </div>

            {/* Provider selector */}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">Provider</Label>
              <div className="grid grid-cols-2 gap-2">
                {PROVIDERS.map((p) => (
                  <button
                    key={p.value}
                    type="button"
                    onClick={() => handleProviderChange(p.value)}
                    className={cn(
                      'flex items-center gap-2 rounded-lg border-2 p-2.5 text-left text-xs transition-all',
                      draft.provider === p.value
                        ? 'border-primary bg-primary/5 ring-1 ring-primary/20'
                        : 'border-border hover:border-primary/40',
                    )}
                  >
                    <span className="text-base">{p.emoji}</span>
                    <span className="font-medium">{p.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* API key */}
            <div className="space-y-1.5">
              <Label className="flex items-center gap-1 text-xs font-medium">
                <Key className="h-3 w-3" />
                API key
              </Label>
              <div className="relative">
                <Input
                  type={showKey ? 'text' : 'password'}
                  value={draft.apiKey}
                  onChange={(e) => setDraft((d) => ({ ...d, apiKey: e.target.value }))}
                  placeholder={currentProvider.keyPlaceholder}
                  className="h-9 pr-9 font-mono text-xs"
                />
                <button
                  type="button"
                  onClick={() => setShowKey((v) => !v)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label={showKey ? 'Hide key' : 'Show key'}
                >
                  {showKey ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                </button>
              </div>
              {draft.apiKey && !showKey && (
                <p className="font-mono text-[10px] text-muted-foreground">
                  Stored as: {maskedKey}
                </p>
              )}
              <p className="text-[10px] text-muted-foreground">
                🔒 Held in memory only — never persisted to localStorage or sent to a server.
              </p>
            </div>

            {/* Model */}
            <div className="space-y-1.5">
              <Label className="flex items-center gap-1 text-xs font-medium">
                <Cpu className="h-3 w-3" />
                Model
              </Label>
              <Input
                value={draft.model}
                onChange={(e) => setDraft((d) => ({ ...d, model: e.target.value }))}
                placeholder={currentProvider.defaultModel || 'model-name'}
                className="h-9 font-mono text-xs"
              />
            </div>

            {/* Endpoint */}
            <div className="space-y-1.5">
              <Label className="flex items-center gap-1 text-xs font-medium">
                <Link2 className="h-3 w-3" />
                Endpoint (base URL)
              </Label>
              <Input
                value={draft.baseUrl}
                onChange={(e) => setDraft((d) => ({ ...d, baseUrl: e.target.value }))}
                placeholder={currentProvider.defaultEndpoint || 'https://api.example.com/v1'}
                className="h-9 font-mono text-xs"
              />
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between pt-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleClear}
                className="text-xs text-muted-foreground"
              >
                Clear
              </Button>
              <Button type="button" size="sm" onClick={handleSave} className="gap-1.5">
                <Check className="h-3.5 w-3.5" />
                Save settings
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </TooltipProvider>
  )
}

export default AiSettingsDialog
