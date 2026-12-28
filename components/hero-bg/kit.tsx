import type { ReactNode } from "react"

/**
 * The shared parts of the home hero scenes (Niko, 2026-12-28: every new product uses the same graphic elements).
 * Build a new product's scene from these and components/hero-bg/flow.tsx; draw something new only when no part fits,
 * and add it here when a second scene needs it.
 *
 * The look
 * - Thin lines in the hero's ink on the plain ground. Purple is the only accent: the product's own part, data moving,
 *   and "checked". No other colour, no gradient, no shadow.
 * - Few or no words. The picture tells one story from left to right: what goes in, what the product does, what comes out.
 * - Two layouts. Wide: viewBox 1600×880, "xMidYMid slice", subject on the right and quiet under the text at the lower
 *   left. Tall (phones and tablets): 840×790, "xMidYMin meet", top to bottom.
 *
 * The motion
 * - Parts arrive in story order with `fade`; data travels as the Flow pill; a check pops in last with Check.
 * - CSS animation with delays, transform and opacity only, no timers, so the pause button, the off-screen pause and
 *   reduced motion work without extra code. Without motion the scene shows its finished state.
 *
 * A new product also needs: its name in components/brand/product-wordmark.tsx, a row in lib/products-nav.ts, its scene
 * in LOADERS and BACKGROUNDS (components/hero-lineup.tsx) and SCENES (components/product-story-page.tsx).
 */

/** Delay for a part that fades in (`hbg-fade-in`), in seconds from the start of the slide. */
export const fade = (s: number) => ({ animationDelay: `${s}s` })

/** A part that fades in at `at` seconds. */
export function Part({ at, x = 0, y = 0, scale = 1, children }: { at: number; x?: number; y?: number; scale?: number; children: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <g className="hbg-fade-in" style={fade(at)}>{children}</g>
    </g>
  )
}

/** A box drawn over the lines behind it. `accent` marks the product itself. */
export function Box({ x, y, w, h, r = 14, accent }: { x: number; y: number; w: number; h: number; r?: number; accent?: boolean }) {
  return (
    <>
      <rect x={x} y={y} width={w} height={h} rx={r} className="hbg-solid" />
      <rect x={x} y={y} width={w} height={h} rx={r} className={accent ? "hbg-shape hbg-accent-stroke" : "hbg-shape"} />
    </>
  )
}

/** A card holding one icon: something that goes in. 110×84, centred on (x, y). */
export function Card({ x = 0, y = 0, children }: { x?: number; y?: number; children: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <Box x={-55} y={-42} w={110} h={84} r={12} />
      {children}
    </g>
  )
}

/** A screen showing a result. 150×96, centred on (x, y); draw its content around (0, 0). */
export function Screen({ x = 0, y = 0, accent, children }: { x?: number; y?: number; accent?: boolean; children: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <Box x={-75} y={-50} w={150} h={96} r={10} accent={accent} />
      <path d="M0,46 V58 M-22,58 H22" className="hbg-line-strong" />
      {children}
    </g>
  )
}

/** The security or safety shield, 60×80 around (0, 0). Put the lock or a tick inside. */
export function Shield({ children }: { children?: ReactNode }) {
  const d = "M0,-38 L30,-27 V0 C30,22 16,34 0,42 C-16,34 -30,22 -30,0 V-27 Z"
  return (
    <>
      <path d={d} className="hbg-solid" />
      <path d={d} className="hbg-ct-shield" />
      {children}
    </>
  )
}

/** "Checked": a purple disc with a white tick that pops in at `at` seconds. Radius 14 around (x, y). */
export function Check({ at, x = 0, y = 0, scale = 1 }: { at: number; x?: number; y?: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <g className="hbg-vt-done hbg-kit-check" style={fade(at)}>
        <circle r={14} />
        <path d="M-6,0.5 L-1.8,4.8 L6.4,-4.6" />
      </g>
    </g>
  )
}
