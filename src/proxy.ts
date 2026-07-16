import { NextResponse, type NextRequest } from 'next/server'

/**
 * proxy.ts — security middleware.
 *
 * Sets the following security headers on every response:
 *   • Content-Security-Policy
 *   • X-Frame-Options
 *   • X-Content-Type-Options
 *   • Referrer-Policy
 *   • Permissions-Policy
 *   • Strict-Transport-Security (HSTS)
 *   • X-DNS-Prefetch-Control
 *   • Cross-Origin-Opener-Policy
 *   • Cross-Origin-Resource-Policy
 *
 * Mounted as the Next.js middleware via `src/middleware.ts` re-export.
 *
 * The CSP is permissive enough to allow shields.io badges, github-readme-stats
 * images, and inline styles (used by react-markdown + the live preview), but
 * blocks `object-src`, `base-uri`, and form submissions to external origins.
 */

/** Permissive but safe CSP — see comments above. */
const CSP_DIRECTIVES = [
  "default-src 'self'",
  // Scripts: allow self + inline (Next.js hydration) + unsafe-eval in dev.
  `script-src 'self' 'unsafe-inline' 'unsafe-eval'`,
  // Styles: allow self + inline (Tailwind, MD preview, react-colorful).
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  // Images: allow self + data: URIs + the README badge / avatar hosts.
  "img-src 'self' data: blob: https: http:",
  // Fonts: allow self + Google Fonts.
  "font-src 'self' data: https://fonts.gstatic.com",
  // Connect: allow self + the AI / GitHub APIs used by the builder.
  "connect-src 'self' https: http:",
  // Media: self + data (for any embedded audio/video).
  "media-src 'self' data:",
  // Frame: allow external frames (e.g. interactive previews).
  "frame-src 'self' https:",
  // Block plugins and base-uri.
  "object-src 'none'",
  "base-uri 'self'",
  // Forms: allow submissions to self only.
  "form-action 'self'",
  // Upgrade all HTTP requests to HTTPS.
  "upgrade-insecure-requests",
].join('; ')

/** Headers applied to every response. */
const SECURITY_HEADERS: Record<string, string> = {
  'Content-Security-Policy': CSP_DIRECTIVES,
  'X-Frame-Options': 'SAMEORIGIN',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': [
    'camera=()',
    'microphone=()',
    'geolocation=()',
    'interest-cohort=()',
    'browsing-topics=()',
    'payment=()',
    'usb=()',
    'bluetooth=()',
    'magnetometer=()',
    'gyroscope=()',
    'accelerometer=()',
  ].join(', '),
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
  'X-DNS-Prefetch-Control': 'on',
  'Cross-Origin-Opener-Policy': 'same-origin-allow-popups',
  'Cross-Origin-Resource-Policy': 'same-site',
  'X-Permitted-Cross-Domain-Policies': 'none',
}

export function middleware(_request: NextRequest) {
  // Get the response (either from the next handler or a NextResponse.next()).
  const response = NextResponse.next()

  // Apply security headers.
  for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
    response.headers.set(key, value)
  }

  return response
}

/** Matcher — apply to all routes except static assets and Next.js internals. */
export const config = {
  matcher: [
    /*
     * Match all request paths except:
     *   • _next/static        (static files)
     *   • _next/image         (image optimization)
     *   • _next/data          (RSC payloads)
     *   • favicon.ico, sw.js  (root-level static)
     *   • public assets       (svg, png, jpg, webmanifest)
     */
    '/((?!_next/static|_next/image|_next/data|favicon\\.ico|sw\\.js|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|webmanifest|txt|xml)$).*)',
  ],
}

export default middleware
