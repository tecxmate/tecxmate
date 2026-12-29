"use client"

import { useId } from "react"

/**
 * Data moving along a line in a hero scene: a short purple pill that travels from the line's start to its end, again
 * and again. It replaces an animated dash (stroke-dashoffset), which made the browser repaint the whole line, the full
 * width of the picture, on every frame: CoreTecx and AlphaTecx painted 60-130 ms a second on a desktop and far more on
 * a phone's 3x screen (Niko, 2026-11-30: the phone got hot). The pill moves by transform, so each frame repaints only
 * the small area it leaves and enters.
 *
 * The path is sampled into points once, and the motion is a CSS animation through them (translate and rotate), so the
 * hero's pause button, the off-screen and idle pauses and reduced motion all apply as to every other loop.
 *
 * The position is a percentage of the picture's viewBox (`box`, its width and height), never px: Safari multiplies px
 * in a CSS transform by the page zoom inside an SVG, and the pill left its line at any zoom but 100% (Niko, 2026-12-30).
 */

type Pt = [number, number]

// points along an SVG path made of M, L and C commands (all the scenes use)
function sample(d: string, n = 48): Pt[] {
  const tok = d.match(/[MLC]|-?\d*\.?\d+(?:e-?\d+)?/gi) ?? []
  const segs: ((t: number) => Pt)[] = []
  let i = 0
  let cur: Pt = [0, 0]
  let cmd = ""
  const num = () => Number(tok[i++])
  while (i < tok.length) {
    if (/[MLC]/i.test(tok[i])) cmd = tok[i++].toUpperCase()
    if (cmd === "M") {
      cur = [num(), num()]
      cmd = "L"
    } else if (cmd === "L") {
      const a = cur
      const b: Pt = [num(), num()]
      segs.push((t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t])
      cur = b
    } else if (cmd === "C") {
      const p0 = cur
      const p1: Pt = [num(), num()]
      const p2: Pt = [num(), num()]
      const p3: Pt = [num(), num()]
      segs.push((t) => {
        const u = 1 - t
        const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, e = t * t * t
        return [a * p0[0] + b * p1[0] + c * p2[0] + e * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + e * p3[1]]
      })
      cur = p3
    } else i++
  }
  if (!segs.length) return [cur]
  // walk every segment finely, then pick n + 1 points evenly by distance, so the dot keeps one speed on long wires
  // and in a small zigzag alike
  const dense: Pt[] = []
  for (const f of segs) for (let k = dense.length ? 1 : 0; k <= 20; k++) dense.push(f(k / 20))
  const len = [0]
  for (let k = 1; k < dense.length; k++) len.push(len[k - 1] + Math.hypot(dense[k][0] - dense[k - 1][0], dense[k][1] - dense[k - 1][1]))
  const total = len[len.length - 1] || 1
  const pts: Pt[] = []
  let j = 0
  for (let k = 0; k <= n; k++) {
    const want = (k / n) * total
    while (j < len.length - 2 && len[j + 1] < want) j++
    const f = (want - len[j]) / (len[j + 1] - len[j] || 1)
    pts.push([dense[j][0] + (dense[j + 1][0] - dense[j][0]) * f, dense[j][1] + (dense[j + 1][1] - dense[j][1]) * f])
  }
  return pts
}

export function Flow({ d, box: [w, h], delay = 0, duration = 3.2, samples }: { d: string; /** the svg's viewBox width and height */ box: readonly [number, number]; delay?: number; duration?: number; samples?: number }) {
  const name = `hbg-fl-${useId().replace(/[^a-zA-Z0-9]/g, "")}`
  const pts = sample(d, samples)
  // a pill about as long as the old dash, pointing along the line
  const frames = pts
    .map(([x, y], k) => {
      const [nx, ny] = pts[Math.min(k + 1, pts.length - 1)]
      const [px, py] = pts[Math.max(k - 1, 0)]
      const deg = (Math.atan2(ny - py, nx - px) * 180) / Math.PI
      return `${((k / (pts.length - 1)) * 100).toFixed(2)}%{transform:translate(${((x / w) * 100).toFixed(3)}%,${((y / h) * 100).toFixed(3)}%) rotate(${deg.toFixed(1)}deg)}`
    })
    .join("")
  return (
    <>
      <style>{`@keyframes ${name}{${frames}}`}</style>
      <line
        x1={-8}
        y1={0}
        x2={8}
        y2={0}
        className="hbg-flowdot"
        style={{ animation: `${name} ${duration}s linear ${delay}s infinite backwards` }}
      />
    </>
  )
}
