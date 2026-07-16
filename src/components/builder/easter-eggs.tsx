'use client'

/**
 * Easter eggs — exports two pieces:
 *
 *   • useEasterEggs({ onKonami, onLogoClicks })
 *       - Listens for the Konami code (↑↑↓↓←→←→ b a) and fires onKonami.
 *       - Tracks logo clicks via a returned registerLogoClick() helper and
 *         fires onLogoClicks(count) on every click.
 *
 *   • MatrixOverlay
 *       - A full-screen canvas raining green katakana + digits.
 *       - Displays "THE MATRIX HAS YOU" centered.
 *       - ESC (or click) exits.
 */
import * as React from 'react'
import { toast } from 'sonner'

const KONAMI = [
  'ArrowUp', 'ArrowUp',
  'ArrowDown', 'ArrowDown',
  'ArrowLeft', 'ArrowRight',
  'ArrowLeft', 'ArrowRight',
  'b', 'a',
]

const LOGO_CLICK_THRESHOLD = 7

interface EasterEggOptions {
  onKonami?: () => void
  onLogoClicks?: (count: number) => void
}

/**
 * Subscribe to keyboard + provide a logo-click tracker.
 *
 * Returns `{ registerLogoClick }` so the caller can wire a click handler.
 */
export function useEasterEggs({
  onKonami,
  onLogoClicks,
}: EasterEggOptions = {}) {
  const konamiRef = React.useRef<string[]>([])
  const logoClicksRef = React.useRef(0)

  // Keep latest callbacks in refs so the listener doesn't need to re-bind.
  const onKonamiRef = React.useRef(onKonami)
  const onLogoClicksRef = React.useRef(onLogoClicks)
  React.useEffect(() => { onKonamiRef.current = onKonami }, [onKonami])
  React.useEffect(() => { onLogoClicksRef.current = onLogoClicks }, [onLogoClicks])

  React.useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      // Ignore typing into inputs.
      const target = e.target as HTMLElement | null
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return
      }
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key
      konamiRef.current = [...konamiRef.current, key].slice(-KONAMI.length)
      const matches = konamiRef.current.length === KONAMI.length &&
        konamiRef.current.every((k, i) => k === KONAMI[i].toLowerCase())
      if (matches) {
        konamiRef.current = []
        onKonamiRef.current?.()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  const registerLogoClick = React.useCallback(() => {
    logoClicksRef.current += 1
    onLogoClicksRef.current?.(logoClicksRef.current)
    if (logoClicksRef.current === LOGO_CLICK_THRESHOLD) {
      toast.success('🥚 You found an easter egg!', {
        description: 'Try the Konami code next: ↑↑↓↓←→←→ B A',
      })
    }
  }, [])

  return { registerLogoClick }
}

/* ── Matrix overlay ───────────────────────────────────────────────── */

const MATRIX_CHARS = 'アイウエオカキクケコサシスセソタチツテトナニヌネノ0123456789ABCDEF'

export function MatrixOverlay({ onClose }: { onClose: () => void }) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const rafRef = React.useRef<number>(0)

  React.useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let columns: number[] = []
    const fontSize = 16

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
      const colCount = Math.floor(canvas.width / fontSize)
      columns = Array.from({ length: colCount }, () => Math.random() * -50)
    }
    resize()
    window.addEventListener('resize', resize)

    const draw = () => {
      // Fade previous frame for the trailing tail effect.
      ctx.fillStyle = 'rgba(0, 0, 0, 0.08)'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      ctx.fillStyle = '#00ff66'
      ctx.font = `${fontSize}px monospace`

      for (let i = 0; i < columns.length; i++) {
        const ch = MATRIX_CHARS.charAt(Math.floor(Math.random() * MATRIX_CHARS.length))
        const x = i * fontSize
        const y = columns[i] * fontSize
        ctx.fillText(ch, x, y)

        if (y > canvas.height && Math.random() > 0.975) {
          columns[i] = 0
        }
        columns[i] += 1
      }
      rafRef.current = requestAnimationFrame(draw)
    }
    draw()

    return () => {
      window.removeEventListener('resize', resize)
      cancelAnimationFrame(rafRef.current)
    }
  }, [])

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-[100] cursor-pointer bg-black"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="The Matrix has you — press ESC to exit"
    >
      <canvas ref={canvasRef} className="absolute inset-0" />

      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className="text-center">
          <h1
            className="font-mono text-4xl font-bold tracking-widest text-emerald-400 drop-shadow-[0_0_15px_rgba(0,255,102,0.6)] sm:text-6xl"
            style={{ textShadow: '0 0 20px rgba(0, 255, 102, 0.8)' }}
          >
            THE MATRIX HAS YOU
          </h1>
          <p className="mt-4 animate-pulse font-mono text-sm text-emerald-500/80">
            press [ESC] to wake up
          </p>
        </div>
      </div>
    </div>
  )
}

export default MatrixOverlay
