'use client'

/**
 * ServiceWorkerRegister — registers /sw.js in production only.
 *
 * Renders nothing. Mount this once near the app root (inside <ThemeProvider>
 * is fine). Registration is deferred until the browser is idle so it never
 * contends with first paint or hydration.
 *
 * In development the service worker is intentionally skipped to avoid caching
 * half-rebuilt assets and to surface network errors clearly.
 */
import * as React from 'react'

export function ServiceWorkerRegister() {
  React.useEffect(() => {
    if (typeof window === 'undefined') return
    if (!('serviceWorker' in navigator)) return
    if (process.env.NODE_ENV !== 'production') return

    const register = async () => {
      try {
        await navigator.serviceWorker.register('/sw.js', { scope: '/' })
        console.info('[sw] registered /sw.js')
      } catch (err) {
        console.warn('[sw] registration failed:', err)
      }
    }

    // Defer until idle so it never blocks first paint.
    const w = window as unknown as {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number
      cancelIdleCallback?: (handle: number) => void
    }
    if (w.requestIdleCallback) {
      const handle = w.requestIdleCallback(register, { timeout: 3000 })
      return () => {
        if (w.cancelIdleCallback) w.cancelIdleCallback(handle)
      }
    }

    const handle = window.setTimeout(register, 1500)
    return () => window.clearTimeout(handle)
  }, [])

  return null
}

export default ServiceWorkerRegister
