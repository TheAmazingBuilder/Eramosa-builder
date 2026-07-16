'use client'

/**
 * Main page — the Eramosa README builder.
 *
 * Composition:
 *   <BuilderHeader />
 *   <AccentSync />              — applies accent color to CSS vars
 *   <AchievementWatcher />      — fires toasts on achievement unlocks
 *   <CommandPalette />          — ⌘K palette (mounts global keydown listener)
 *   <TutorialOverlay />         — 5-step onboarding overlay (auto on first visit)
 *   <MainLayout />              — sidebar + form pane + preview pane + mobile Sheet
 *   <BuilderFooter />
 *
 * MainLayout renders the wizard step (0–10) inside an AnimatePresence block so
 * each step transition is animated. URL config (share links) is consumed on
 * mount. A Konami code listener is wired via useEasterEggs.
 */
import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Eye, ChevronLeft, ChevronRight } from 'lucide-react'
import { BuilderHeader, useAccentSync } from '@/components/builder/builder-header'
import { SidebarNav, MobileStepper, STEPS } from '@/components/builder/wizard-stepper'
import { BuilderFooter } from '@/components/builder/builder-footer'
import { StepIdentity } from '@/components/builder/steps/step-identity'
import { StepAbout } from '@/components/builder/steps/step-about'
import { StepStack } from '@/components/builder/steps/step-stack'
import { StepAiMl } from '@/components/builder/steps/step-aiml'
import { StepEducation } from '@/components/builder/steps/step-education'
import { StepExperience } from '@/components/builder/steps/step-experience'
import { StepPersonal } from '@/components/builder/steps/step-personal'
import { StepCareer } from '@/components/builder/steps/step-career'
import { StepSocials } from '@/components/builder/steps/step-socials'
import { StepProjects } from '@/components/builder/steps/step-projects'
import { StepAddons } from '@/components/builder/steps/step-addons'
import { PreviewPane } from '@/components/builder/preview-pane'
import { DeployBar } from '@/components/builder/deploy-bar'
import { TutorialOverlay } from '@/components/builder/tutorial-overlay'
import { AchievementWatcher } from '@/components/builder/achievement-tracker'
import { CommandPalette } from '@/components/builder/command-palette'
import { useEasterEggs } from '@/components/builder/easter-eggs'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { useBuilder } from '@/lib/builder/builder-store'
import { readConfigFromUrl, clearConfigFromUrl } from '@/lib/builder/share-manager'
import { toast } from 'sonner'

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <BuilderHeader />
      <AccentSync />
      <AchievementWatcher />
      <CommandPalette />
      <TutorialOverlay />
      <KonamiListener />
      <UrlConfigLoader />
      <MainLayout />
      <BuilderFooter />
    </div>
  )
}

/* ── Hooks-as-components (mount-once effects) ───────────────────── */

function AccentSync() {
  useAccentSync()
  return null
}

function KonamiListener() {
  // The Konami code listener — fires the Matrix overlay via the header's
  // own useEasterEggs subscription. We just need to mount it once so the
  // global keydown handler is attached.
  useEasterEggs({
    onKonami: () => {
      toast.success('🟢 The Matrix has you — check the header')
    },
  })
  return null
}

function UrlConfigLoader() {
  const loadPreset = useBuilder((s) => s.loadPreset)
  React.useEffect(() => {
    const config = readConfigFromUrl()
    if (config && Object.keys(config).length > 0) {
      loadPreset(config)
      clearConfigFromUrl()
      toast.success('Loaded shared config from URL')
    }
  }, [loadPreset])
  return null
}

/* ── Main layout: sidebar + form pane + preview pane ────────────── */

function MainLayout() {
  const step = useBuilder((s) => s.step)
  const next = useBuilder((s) => s.next)
  const prev = useBuilder((s) => s.prev)
  const [mobilePreview, setMobilePreview] = React.useState(false)

  const renderStep = () => {
    switch (step) {
      case 0: return <StepIdentity />
      case 1: return <StepAbout />
      case 2: return <StepStack />
      case 3: return <StepAiMl />
      case 4: return <StepEducation />
      case 5: return <StepExperience />
      case 6: return <StepPersonal />
      case 7: return <StepCareer />
      case 8: return <StepSocials />
      case 9: return <StepProjects />
      case 10: return <StepAddons />
      default: return <StepIdentity />
    }
  }

  return (
    <main className="flex flex-1 flex-col overflow-hidden lg:flex-row">
      {/* Sidebar nav (desktop) */}
      <aside className="hidden w-64 shrink-0 border-r border-border bg-sidebar/50 lg:flex lg:flex-col">
        <SidebarNav />
      </aside>

      {/* Form pane */}
      <section className="flex min-h-0 flex-1 flex-col overflow-hidden lg:max-w-[600px]">
        {/* Mobile stepper */}
        <MobileStepper />

        {/* Wizard content */}
        <div className="scroll-studio flex-1 overflow-y-auto">
          <div className="mx-auto max-w-2xl px-4 py-6 sm:px-6 sm:py-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
              >
                {renderStep()}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Footer with nav + deploy */}
        <div className="border-t border-border bg-background/80 backdrop-blur-md">
          <div className="mx-auto flex max-w-2xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={prev}
                disabled={step === 0}
                className="gap-1.5 shadow-sm"
              >
                <ChevronLeft className="h-4 w-4" />
                <span className="hidden sm:inline">Back</span>
              </Button>
              <span className="font-mono text-xs text-muted-foreground">
                {String(step + 1).padStart(2, '0')} /{' '}
                {String(STEPS.length).padStart(2, '0')}
              </span>
              <Button
                type="button"
                size="sm"
                onClick={next}
                disabled={step === STEPS.length - 1}
                className="gap-1.5 shadow-sm"
              >
                <span className="hidden sm:inline">Next</span>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex items-center gap-2">
              {/* Mobile preview button */}
              <Sheet open={mobilePreview} onOpenChange={setMobilePreview}>
                <SheetTrigger asChild>
                  <Button
                    size="sm"
                    variant="outline"
                    className="gap-1.5 shadow-sm lg:hidden"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Preview
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-full p-0 sm:max-w-md">
                  <SheetHeader className="border-b border-border p-3">
                    <SheetTitle className="text-sm">Live preview</SheetTitle>
                  </SheetHeader>
                  <div className="h-[calc(100vh-3.5rem)]">
                    <PreviewPane />
                  </div>
                </SheetContent>
              </Sheet>

              <DeployBar />
            </div>
          </div>
        </div>
      </section>

      {/* Preview pane (desktop) */}
      <section className="hidden min-h-0 flex-1 overflow-hidden p-4 lg:block">
        <PreviewPane />
      </section>
    </main>
  )
}
