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

/** A part that fades in at `at` seconds. Enlarged parts keep the outline weight of the rest of the scene. */
export function Part({ at, x = 0, y = 0, scale = 1, children }: { at: number; x?: number; y?: number; scale?: number; children: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <g className={scale > 1 ? "hbg-fade-in hbg-kit-k" : "hbg-fade-in"} style={{ ...fade(at), ["--k" as string]: scale }}>{children}</g>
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

// ---- 3D: one isometric projection for every solid (Niko, 2026-12-28: products about real things are drawn in 3D) ----

/**
 * A point in space on the picture: `a` runs up to the right (away from the viewer), `b` down to the right, `z` up.
 * The viewer sees the top of a box, its front (the low `a` side, on the left) and its side (the high `b` side, right).
 */
export const iso = (a: number, b: number, z: number): [number, number] => [(a + b) * 0.866, (b - a) * 0.5 - z]
export const pts = (...p: [number, number, number][]) => p.map((q) => iso(...q).map((v) => v.toFixed(1)).join(",")).join(" ")
/** Transforms for drawing flat things on an upright wall: along `a` or along `b`, with y down as usual. */
export const onA = (a: number, b: number, z: number) => { const [x, y] = iso(a, b, z); return `matrix(0.866 -0.5 0 1 ${x.toFixed(1)} ${y.toFixed(1)})` }
export const onB = (a: number, b: number, z: number) => { const [x, y] = iso(a, b, z); return `matrix(0.866 0.5 0 1 ${x.toFixed(1)} ${y.toFixed(1)})` }

/** A solid box from its low corner (a, b, z), `da` × `db` × `h`. `accent` makes it purple. */
export function Solid({ a, b, z, da, db, h, accent }: { a: number; b: number; z: number; da: number; db: number; h: number; accent?: boolean }) {
  const [A, B, Z] = [a + da, b + db, z + h]
  const f = accent ? "hbg-p" : "hbg-f"
  return (
    <>
      <polygon points={pts([a, b, Z], [A, b, Z], [A, B, Z], [a, B, Z])} className={`${f}1`} />
      <polygon points={pts([a, b, z], [a, B, z], [a, B, Z], [a, b, Z])} className={`${f}2`} />
      <polygon points={pts([a, B, z], [A, B, z], [A, B, Z], [a, B, Z])} className={`${f}3`} />
    </>
  )
}

/** How much wider a round thing looks than its radius in this projection (1.2247), and how flat its end looks (0.7071). */
export const ISO_R = Math.sqrt(1.5)
const AXIS = { a: { deg: -30, near: -1 }, b: { deg: 30, near: 1 }, z: { deg: -90, near: 1 } } as const

/** A cylinder along an axis, `from` to `to` measured on it, with the end that faces the viewer. */
export function Cylinder({ axis, r, from, to, accent }: { axis: "a" | "b" | "z"; r: number; from: number; to: number; accent?: boolean }) {
  const { deg, near } = AXIS[axis]
  const R = r * ISO_R
  const m = r * Math.SQRT1_2
  const end = near > 0 ? to : from
  return (
    <g transform={`rotate(${deg})`}>
      <path d={`M${from},${-R} H${to} A${m},${R} 0 0 1 ${to},${R} H${from} A${m},${R} 0 0 1 ${from},${-R} Z`} className={axis === "z" ? "hbg-f2" : "hbg-f3"} />
      <ellipse cx={end} cy={0} rx={m} ry={R} className="hbg-f1" />
      {accent && (
        <>
          <ellipse cx={end} cy={0} rx={m * 0.68} ry={R * 0.68} className="hbg-shape hbg-accent-stroke" />
          <ellipse cx={end} cy={0} rx={m * 0.2} ry={R * 0.2} className="hbg-led-still" />
        </>
      )}
    </g>
  )
}
