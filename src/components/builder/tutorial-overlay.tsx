'use client'

/**
 * TutorialOverlay — transparent, position-aware onboarding.
 *
 * The overlay is a SPOTLIGHT: a single fixed-position div whose only visible
 * paint is a 9999px box-shadow that darkens everything except its own (transparent)
 * bounds. As the user steps through the tour, the cutout morphs (animated with
 * framer-motion) to highlight the sidebar, the header, or the preview pane.
 *
 * The tutorial card floats NEAR the cutout and moves between four anchor
 * positions: center, left, top, right. Each step declares which anchor it
 * wants, and the card animates between them with a spring transition.
 *
 *   Step 0  Welcome          → center (full dark)
 *   Step 1  Identity         → left   (spotlight on sidebar)
 *   Step 2  Tech stack       → left   (spotlight on sidebar)
 *   Step 3  Banner tools     → top    (spotlight on header)
 *   Step 4  Mood picker      → top    (spotlight on header)
 *   Step 5  Preview & export → right  (spotlight on preview pane)
 *   Step 6  Community        → center (full dark)
 *
 * Reads `tutorialCompleted` from the store; sets it `true` on finish or skip.
 */
import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Sparkles, ArrowRight, ArrowLeft, X, Rocket,
  User, Layers, Image as ImageIcon,
  Palette, Download, Users,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useBuilder } from '@/lib/builder/builder-store'

type Position = 'center' | 'left' | 'top' | 'right'

interface Spotlight { x: number; y: number; w: number; h: number }
type SpotlightFn = (vp: { w: number; h: number }) => Spotlight

interface TutorialStep {
  id: number
  title: string
  description: string
  icon: React.ComponentType<{ className?: string }>
  accent: string
  position: Position
  spotlight: SpotlightFn | null
}

const CARD_W = 360
const CARD_H = 300

/* Sidebar is 256px wide; header is 64px tall; preview pane occupies the right
 * ~600px. These are layout approximations that work for the desktop tutorial. */
const SIDEBAR_W = 256
const HEADER_H = 64
const PREVIEW_W = 600

const STEPS: TutorialStep[] = [
  {
    id: 0,
    title: 'Welcome to Eramosa',
    description:
      "The most complete GitHub profile README builder. Let's take a 30-second tour of the essentials.",
    icon: Sparkles,
    accent: '#1e3a8a',
    position: 'center',
    spotlight: null,
  },
  {
    id: 1,
    title: 'Build your identity',
    description:
      'Fill in your GitHub username, greeting, and taglines. Everything you type updates the live preview instantly.',
    icon: User,
    accent: '#2f81f7',
    position: 'left',
    spotlight: (vp) => ({ x: 0, y: HEADER_H, w: SIDEBAR_W, h: Math.max(400, vp.h - HEADER_H) }),
  },
  {
    id: 2,
    title: 'Pick your tech stack',
    description:
      'Choose from 100+ technologies and 60+ AI/ML tools. Each becomes a colored badge in your README.',
    icon: Layers,
    accent: '#7c3aed',
    position: 'left',
    spotlight: (vp) => ({ x: 0, y: HEADER_H, w: SIDEBAR_W, h: Math.max(400, vp.h - HEADER_H) }),
  },
  {
    id: 3,
    title: 'Customize your banner',
    description:
      'Generate a custom SVG banner with Word-like controls — fonts, styles, colors, borders, and image overlays.',
    icon: ImageIcon,
    accent: '#a21caf',
    position: 'top',
    spotlight: (vp) => ({ x: 0, y: 0, w: vp.w, h: HEADER_H }),
  },
  {
    id: 4,
    title: 'Choose a mood',
    description:
      '20 curated moods (15 solid + 5 gradients) set your accent and headline colors in a single click.',
    icon: Palette,
    accent: '#be185d',
    position: 'top',
    spotlight: (vp) => ({ x: 0, y: 0, w: vp.w, h: HEADER_H }),
  },
  {
    id: 5,
    title: 'Preview & export',
    description:
      'Copy markdown, download .md / .html / .png, or deploy to GitHub Pages or Vercel — all from this pane.',
    icon: Download,
    accent: '#059669',
    position: 'right',
    spotlight: (vp) => ({
      x: Math.max(SIDEBAR_W + 100, vp.w - PREVIEW_W),
      y: HEADER_H,
      w: Math.min(PREVIEW_W, vp.w - SIDEBAR_W - 100),
      h: Math.max(400, vp.h - HEADER_H),
    }),
  },
  {
    id: 6,
    title: 'Join the community',
    description:
      "Browse the gallery, leave feedback, and vote for the README of the Week. You're all set — happy building!",
    icon: Users,
    accent: '#d97706',
    position: 'center',
    spotlight: null,
  },
]

export function TutorialOverlay() {
  const [current, setCurrent] = React.useState(0)
  const [visible, setVisible] = React.useState(false)
  const [viewport, setViewport] = React.useState({ w: 1440, h: 900 })

  const tutorialCompleted = useBuilder((s) => s.tutorialCompleted)
  const set = useBuilder((s) => s.set)

  /* Show after a short delay if the user hasn't completed the tour yet. */
  React.useEffect(() => {
    if (!tutorialCompleted) {
      const t = setTimeout(() => setVisible(true), 600)
      return () => clearTimeout(t)
    }
  }, [tutorialCompleted])

  /* Track viewport size so spotlights stay aligned on resize. */
  React.useEffect(() => {
    if (typeof window === 'undefined') return
    const update = () =>
      setViewport({ w: window.innerWidth, h: window.innerHeight })
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  const handleNext = () => {
    if (current < STEPS.length - 1) setCurrent((c) => c + 1)
    else handleFinish()
  }
  const handlePrev = () => current > 0 && setCurrent((c) => c - 1)
  const handleSkip = () => handleFinish()
  const handleFinish = () => {
    setVisible(false)
    set('tutorialCompleted', true)
  }

  const step = STEPS[current]
  const Icon = step.icon
  const spotlight = step.spotlight?.(viewport) ?? null
  const target = getCardTarget(step.position, spotlight, viewport)
  const isLast = current === STEPS.length - 1
  const isFirst = current === 0

  return (
    <AnimatePresence>
      {visible && (
        <>
          {/* ── Click-blocker (transparent, captures clicks outside the card) ── */}
          <motion.div
            key="tutorial-blocker"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={handleSkip}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 100,
              background: 'transparent',
            }}
          />

          {/* ── Spotlight cutout (box-shadow = dark mask) ────────────────────
           * The element itself is transparent; its 9999px box-shadow paints
           * the dimmed mask everywhere except inside its own bounds. As the
           * step changes, the cutout's position+size animate to reveal the
           * relevant region of the builder. pointer-events:none so clicks
           * fall through to the blocker below. */}
          <motion.div
            key="tutorial-spotlight"
            initial={{ opacity: 0 }}
            animate={{
              opacity: 1,
              top: spotlight ? spotlight.y : viewport.h / 2,
              left: spotlight ? spotlight.x : viewport.w / 2,
              width: spotlight ? spotlight.w : 0,
              height: spotlight ? spotlight.h : 0,
            }}
            exit={{ opacity: 0 }}
            transition={{ type: 'spring', stiffness: 280, damping: 30 }}
            style={{
              position: 'fixed',
              borderRadius: 14,
              // The 9999px outer box-shadow paints the dimmed mask everywhere
              // except inside the cutout. The 4px inset ring adds a subtle
              // white highlight on the cutout edge so the spotlight reads
              // cleanly against the dark mask.
              boxShadow:
                '0 0 0 9999px rgba(0,0,0,0.65), inset 0 0 0 2px rgba(255,255,255,0.22)',
              pointerEvents: 'none',
              zIndex: 101,
            }}
          />

          {/* ── Card ──────────────────────────────────────────────────────── */}
          <motion.div
            key="tutorial-card"
            initial={{ opacity: 0, scale: 0.92, x: target.x, y: target.y }}
            animate={{ opacity: 1, scale: 1, x: target.x, y: target.y }}
            exit={{ opacity: 0, scale: 0.92 }}
            transition={{ type: 'spring', stiffness: 280, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              width: CARD_W,
              zIndex: 102,
            }}
            className="relative overflow-hidden rounded-2xl border border-border bg-card/90 shadow-2xl backdrop-blur-xl"
          >
            {/* Accent top bar */}
            <div
              className="h-1 w-full"
              style={{ background: step.accent }}
              aria-hidden
            />

            {/* Close */}
            <button
              type="button"
              onClick={handleSkip}
              className="absolute right-3 top-3 grid h-7 w-7 place-items-center rounded-md text-muted-foreground transition hover:bg-muted hover:text-foreground"
              aria-label="Skip tutorial"
            >
              <X className="h-3.5 w-3.5" />
            </button>

            <div className="p-5">
              {/* Icon */}
              <motion.div
                key={`icon-${step.id}`}
                initial={{ scale: 0, rotate: -15 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.05 }}
                className="mb-3 grid h-12 w-12 place-items-center rounded-xl"
                style={{
                  background: `${step.accent}18`,
                  boxShadow: `0 4px 18px ${step.accent}25`,
                  color: step.accent,
                }}
              >
                <Icon className="h-5 w-5" />
              </motion.div>

              {/* Step counter */}
              <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Step {current + 1} of {STEPS.length}
              </div>

              {/* Title */}
              <motion.h2
                key={`title-${step.id}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08 }}
                className="text-base font-semibold tracking-tight"
              >
                {step.title}
              </motion.h2>

              {/* Description */}
              <motion.p
                key={`desc-${step.id}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.14 }}
                className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground"
              >
                {step.description}
              </motion.p>

              {/* Progress dots */}
              <div className="mt-4 flex items-center gap-1.5">
                {STEPS.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setCurrent(i)}
                    className="h-1.5 rounded-full transition-all duration-300"
                    style={{
                      width: i === current ? 24 : 6,
                      background:
                        i <= current
                          ? step.accent
                          : 'var(--muted-foreground)',
                      opacity: i > current ? 0.35 : 1,
                    }}
                    aria-label={`Go to step ${i + 1}`}
                  />
                ))}
              </div>

              {/* Actions */}
              <div className="mt-4 flex items-center justify-between gap-2">
                {!isFirst ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handlePrev}
                    className="gap-1.5"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Back
                  </Button>
                ) : (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleSkip}
                    className="text-muted-foreground"
                  >
                    Skip tour
                  </Button>
                )}
                <Button
                  size="sm"
                  onClick={handleNext}
                  className="gap-1.5 text-white shadow-md"
                  style={{ background: step.accent }}
                >
                  {isLast ? (
                    <>
                      <Rocket className="h-3.5 w-3.5" />
                      Get started
                    </>
                  ) : (
                    <>
                      Next
                      <ArrowRight className="h-3.5 w-3.5" />
                    </>
                  )}
                </Button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

/**
 * Compute the (x, y) translation for the card given the step's anchor
 * position and the current spotlight rect. The card uses position:fixed with
 * top:0; left:0 and is moved entirely via framer-motion's x/y.
 */
function getCardTarget(
  position: Position,
  spotlight: Spotlight | null,
  vp: { w: number; h: number },
): { x: number; y: number } {
  const mx = 24 // margin from the spotlight edge
  switch (position) {
    case 'center':
      return {
        x: Math.max(16, (vp.w - CARD_W) / 2),
        y: Math.max(16, (vp.h - CARD_H) / 2),
      }
    case 'left':
      // Just to the right of the spotlight (sidebar)
      return {
        x: (spotlight?.x ?? 0) + (spotlight?.w ?? 0) + mx,
        y: Math.max(16, (vp.h - CARD_H) / 2),
      }
    case 'top':
      // Just below the spotlight (header)
      return {
        x: Math.max(16, (vp.w - CARD_W) / 2),
        y: (spotlight?.y ?? 0) + (spotlight?.h ?? 0) + mx,
      }
    case 'right':
      // Just to the left of the spotlight (preview pane)
      return {
        x: (spotlight?.x ?? vp.w) - CARD_W - mx,
        y: Math.max(16, (vp.h - CARD_H) / 2),
      }
  }
}

export default TutorialOverlay
