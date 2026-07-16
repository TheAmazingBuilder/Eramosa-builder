'use client'

/**
 * ThemeProvider — thin wrapper around next-themes with the app's preferred
 * defaults baked in:
 *   • `attribute="class"`        — toggles the `dark` class on <html>
 *   • `defaultTheme="dark"`      — Eramosa is a dark-first product
 *   • `enableSystem={false}`     — we ship an explicit theme toggle
 *   • `disableTransitionOnChange`— no colour flash when switching
 *
 * Callers may still override any prop — they are spread last, so explicit
 * props always win.
 */
import * as React from 'react'
import { ThemeProvider as NextThemesProvider } from 'next-themes'

export function ThemeProvider({
  children,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem={false}
      disableTransitionOnChange
      {...props}
    >
      {children}
    </NextThemesProvider>
  )
}

export default ThemeProvider
