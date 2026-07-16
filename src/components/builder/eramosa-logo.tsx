'use client'

/**
 * EramosaLogo — the Eramosa brand mark.
 *
 * A hexagon with a stylised "E" formed from three horizontal bars joined by a
 * vertical connector on the left edge. Rendered as inline SVG so it scales
 * crisply at any size.
 *
 * Colour is driven by `currentColor` — set the text colour via `className`
 * (e.g. `text-primary`, `text-white`) and the whole mark inherits it. Pass
 * `monochrome` to drop the soft gradient fill and render a pure single-colour
 * mark (handy for monochrome contexts, print, or busy backgrounds).
 *
 * Usage:
 *   <EramosaLogo size={32} />                          // gradient, currentColor
 *   <EramosaLogo size={48} className="text-primary" /> // gradient, themed
 *   <EramosaLogo size={20} monochrome />               // flat single-colour
 */
import * as React from 'react'

export interface EramosaLogoProps {
  /** Pixel size — applied to both width and height. Defaults to 32. */
  size?: number
  /** Optional className — use text-* utilities to colour the mark. */
  className?: string
  /** When true, drop the gradient fill and render in pure currentColor. */
  monochrome?: boolean
}

export function EramosaLogo({
  size = 32,
  className,
  monochrome = false,
}: EramosaLogoProps) {
  // Stable, collision-free gradient id (React.useId is SSR-safe).
  const reactId = React.useId().replace(/[:]/g, '')
  const gradId = `eramosa-hex-${reactId}`

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="Eramosa logo"
    >
      {!monochrome && (
        <defs>
          <linearGradient
            id={gradId}
            x1="0"
            y1="0"
            x2="24"
            y2="24"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="currentColor" stopOpacity={0.18} />
            <stop offset="1" stopColor="currentColor" stopOpacity={0.04} />
          </linearGradient>
        </defs>
      )}

      {/* Hexagon outline + optional soft gradient fill */}
      <path
        d="M12 1.5 L21.5 7 V17 L12 22.5 L2.5 17 V7 Z"
        stroke="currentColor"
        strokeWidth={1.4}
        strokeLinejoin="round"
        fill={monochrome ? 'none' : `url(#${gradId})`}
      />

      {/* "E" — three horizontal bars */}
      <rect x="7.5" y="6.5" width="9" height="1.6" rx="0.8" fill="currentColor" />
      <rect x="7.5" y="11.2" width="6.2" height="1.6" rx="0.8" fill="currentColor" />
      <rect x="7.5" y="15.9" width="9" height="1.6" rx="0.8" fill="currentColor" />

      {/* Vertical connector — joins the bars on the left edge */}
      <rect x="7.5" y="6.5" width="1.6" height="11" rx="0.8" fill="currentColor" />
    </svg>
  )
}

export default EramosaLogo
