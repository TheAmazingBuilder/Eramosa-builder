'use client'

/**
 * LanguageSwitcher — multi-language README support for EN / FR / ES.
 *
 *   • Three toggle buttons enable/disable each language.
 *   • When a language is enabled, a tab editor appears with a bio textarea
 *     and quick-fact inputs (greeting, tagline, tagline2) for that language.
 *
 * Uses `toggleLanguage` to enable/disable and `updateLanguageContent` to edit
 * the per-language strings.
 */
import * as React from 'react'
import { Languages, Plus, Check, X } from 'lucide-react'
import {
  Dialog, DialogContent, DialogDescription, DialogHeader,
  DialogTitle, DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  useBuilder, type LanguageCode, type LanguageContentEntry,
} from '@/lib/builder/builder-store'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import {
  Tooltip, TooltipTrigger, TooltipContent, TooltipProvider,
} from '@/components/ui/tooltip'

const LANGUAGES: { code: LanguageCode; label: string; flag: string; native: string }[] = [
  { code: 'en', label: 'English', flag: '🇬🇧', native: 'English' },
  { code: 'fr', label: 'French', flag: '🇫🇷', native: 'Français' },
  { code: 'es', label: 'Spanish', flag: '🇪🇸', native: 'Español' },
]

export function LanguageSwitcher() {
  const [open, setOpen] = React.useState(false)
  const languages = useBuilder((s) => s.languages)
  const languageContent = useBuilder((s) => s.languageContent)
  const toggleLanguage = useBuilder((s) => s.toggleLanguage)
  const updateLanguageContent = useBuilder((s) => s.updateLanguageContent)

  const [activeTab, setActiveTab] = React.useState<LanguageCode>(
    languages[0] ?? 'en',
  )

  // Keep the active tab on an enabled language.
  React.useEffect(() => {
    if (!languages.includes(activeTab) && languages.length > 0) {
      setActiveTab(languages[0])
    }
  }, [languages, activeTab])

  const handleToggle = (code: LanguageCode) => {
    const enabling = !languages.includes(code)
    toggleLanguage(code)
    if (enabling) {
      toast.success(`${LANGUAGES.find((l) => l.code === code)?.label} enabled`)
      setActiveTab(code)
    } else {
      toast.info(`${LANGUAGES.find((l) => l.code === code)?.label} disabled`)
    }
  }

  const activeContent: LanguageContentEntry = languageContent[activeTab] ?? {
    greeting: '', tagline: '', tagline2: '', bio: '',
  }

  return (
    <TooltipProvider>
      <Dialog open={open} onOpenChange={setOpen}>
        <Tooltip>
          <DialogTrigger asChild>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Languages">
                <Languages className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
          </DialogTrigger>
          <TooltipContent>Languages</TooltipContent>
        </Tooltip>

        <DialogContent className="max-w-2xl overflow-hidden p-0 shadow-2xl">
          <DialogHeader className="border-b border-border bg-gradient-to-br from-primary/5 to-transparent p-6 pb-4">
            <DialogTitle className="flex items-center gap-2 text-lg">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary">
                <Languages className="h-4 w-4" />
              </span>
              Languages
              <span className="rounded-full bg-muted px-2 py-0.5 font-mono text-[10px] font-medium text-muted-foreground">
                {languages.length} active
              </span>
            </DialogTitle>
            <DialogDescription>
              Add translated versions of your bio and quick facts. Readers can switch languages on your README.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 p-6">
            {/* Language toggles */}
            <div className="grid grid-cols-3 gap-2">
              {LANGUAGES.map((l) => {
                const enabled = languages.includes(l.code)
                return (
                  <button
                    key={l.code}
                    type="button"
                    onClick={() => handleToggle(l.code)}
                    className={cn(
                      'group flex items-center gap-2 rounded-xl border-2 p-3 text-left transition-all',
                      enabled
                        ? 'border-primary bg-primary/5 ring-1 ring-primary/20'
                        : 'border-border hover:border-primary/40',
                    )}
                  >
                    <span className="text-2xl">{l.flag}</span>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-semibold">{l.label}</div>
                      <div className="truncate text-[10px] text-muted-foreground">{l.native}</div>
                    </div>
                    <span
                      className={cn(
                        'grid h-5 w-5 place-items-center rounded-full border transition-all',
                        enabled
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-border text-transparent group-hover:border-primary/40',
                      )}
                    >
                      {enabled ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3 text-muted-foreground" />}
                    </span>
                  </button>
                )
              })}
            </div>

            {/* Editor for enabled languages */}
            {languages.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border bg-muted/20 p-8 text-center text-sm text-muted-foreground">
                Enable a language above to start translating.
              </div>
            ) : (
              <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as LanguageCode)}>
                <TabsList className="w-full justify-start">
                  {languages.map((code) => {
                    const l = LANGUAGES.find((x) => x.code === code)!
                    return (
                      <TabsTrigger key={code} value={code} className="gap-1.5 text-xs">
                        <span>{l.flag}</span>
                        {l.label}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            handleToggle(code)
                          }}
                          className="ml-1 grid h-4 w-4 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
                          aria-label={`Disable ${l.label}`}
                        >
                          <X className="h-2.5 w-2.5" />
                        </button>
                      </TabsTrigger>
                    )
                  })}
                </TabsList>

                {languages.map((code) => (
                  <TabsContent key={code} value={code} className="space-y-3 pt-2">
                    <LanguageEditor
                      code={code}
                      content={languageContent[code] ?? { greeting: '', tagline: '', tagline2: '', bio: '' }}
                      onChange={(patch) => updateLanguageContent(code, patch)}
                    />
                  </TabsContent>
                ))}
              </Tabs>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </TooltipProvider>
  )
}

function LanguageEditor({
  code,
  content,
  onChange,
}: {
  code: LanguageCode
  content: LanguageContentEntry
  onChange: (patch: Partial<LanguageContentEntry>) => void
}) {
  return (
    <div className="grid gap-3">
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label className="text-[11px] font-medium text-muted-foreground">Greeting</Label>
          <Input
            value={content.greeting}
            onChange={(e) => onChange({ greeting: e.target.value })}
            placeholder={code === 'fr' ? "Salut 👋, je suis" : code === 'es' ? 'Hola 👋, soy' : 'Hi 👋, I am'}
            className="h-9"
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-[11px] font-medium text-muted-foreground">Tagline</Label>
          <Input
            value={content.tagline}
            onChange={(e) => onChange({ tagline: e.target.value })}
            placeholder={code === 'fr' ? 'Je code pour le web' : code === 'es' ? 'Construyo para la web' : 'I build things for the web'}
            className="h-9"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label className="text-[11px] font-medium text-muted-foreground">Secondary tagline</Label>
        <Input
          value={content.tagline2}
          onChange={(e) => onChange({ tagline2: e.target.value })}
          placeholder={code === 'fr' ? 'Du café au code propre' : code === 'es' ? 'Café en código limpio' : 'Turning coffee into clean code'}
          className="h-9"
        />
      </div>

      <div className="space-y-1.5">
        <Label className="text-[11px] font-medium text-muted-foreground">Bio</Label>
        <Textarea
          value={content.bio}
          onChange={(e) => onChange({ bio: e.target.value })}
          rows={5}
          placeholder={
            code === 'fr'
              ? 'Ingénieur logiciel passionné par les API propres…'
              : code === 'es'
                ? 'Ingeniero de software que ama las APIs limpias…'
                : 'Software engineer who loves clean APIs, fast feedback loops, and good coffee.'
          }
          className="resize-none text-sm"
        />
        <div className="flex items-center justify-between text-[10px] text-muted-foreground">
          <span>{content.bio.length} characters</span>
          <span>Translates your main bio into {code.toUpperCase()}</span>
        </div>
      </div>
    </div>
  )
}

export default LanguageSwitcher
