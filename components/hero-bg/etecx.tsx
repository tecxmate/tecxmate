"use client"

import { useEffect, useState } from "react"
import { useLanguage } from "@/components/language-provider"

/**
 * Home hero background for eTecx (Niko, 2026-11-30): the AI designs a buck converter in front of you. Its parts are
 * placed one at a time (source, ground, switch, diode, inductor, a series resistor, capacitor, load), the circuit is
 * simulated (current runs along the top rail, the gate and output-ripple traces start), and then it improves the
 * design in three visible edits: it deletes the lossy series resistor R1 (marked red, removed, the wire closed), swaps
 * the diode for a MOSFET (synchronous rectification), and adds a second output capacitor C2, which shrinks the ripple
 * trace. Two meters follow along (efficiency up, ripple down) and "Optimized" with a check closes it (Niko, 2026-11-30). Parts the AI added stay purple.
 * No numbers: this is an illustration, not a benchmark. Every change is opacity or transform; with reduced motion the
 * optimized circuit shows at once.
 */

// when each step happens, in seconds from the slide's start
const T = {
  source: 0.2, ground: 0.4, sw: 0.6, diode: 0.8, inductor: 1.0, r1: 1.2, cap: 1.4, load: 1.6,
  sim: 2.0,
  r1Flag: 3.0, r1Gone: 3.5, r1Wire: 3.7,
  dFlag: 4.3, dGone: 4.7, fet: 4.9,
  c2: 5.6,
  done: 6.5,
}
const MARKS = [...new Set(Object.values(T))].sort((a, b) => a - b)

const LABELS = {
  en: { place: "Placing parts", sim: "Simulating", r1: "Removing R1", swap: "Diode → MOSFET", c2: "Adding C2", done: "Optimized", eff: "Efficiency", ripple: "Ripple" },
  zh: { place: "放置元件", sim: "模擬中", r1: "刪除 R1", swap: "二極體 → MOSFET", c2: "加入 C2", done: "已最佳化", eff: "效率", ripple: "漣波" },
}

// Seconds since the scene mounted (it remounts each time eTecx is featured), ticking at each step.
function useClock() {
  const [now, setNow] = useState(-1)
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setNow(99)
      return
    }
    const ids = MARKS.map((m) => window.setTimeout(() => setNow(m), m * 1000))
    return () => ids.forEach((id) => window.clearTimeout(id))
  }, [])
  return now
}

function square(x0: number, y0: number, w: number, h: number, n: number) {
  let d = `M${x0},${y0}`
  for (let i = 0; i < n; i++) {
    const x = x0 + i * w
    d += ` L${x},${y0 - h} L${x + w * 0.45},${y0 - h} L${x + w * 0.45},${y0} L${x + w},${y0}`
  }
  return d
}
// output ripple: up while the switch is on (the first 45% of each period), down for the rest
function triangle(x0: number, y0: number, w: number, a: number, n: number) {
  let d = `M${x0},${y0 + a}`
  for (let i = 0; i < n; i++) {
    const x = x0 + i * w
    d += ` L${x + w * 0.45},${y0 - a} L${x + w},${y0 + a}`
  }
  return d
}
const W = 80 // one switching period, in picture units

// one part of the circuit: hidden until `on`, marked red while `flag`, gone after `off`; `added` parts stay purple
function Part({ now, on, off, flag, added, children }: { now: number; on: number; off?: number; flag?: number; added?: boolean; children: React.ReactNode }) {
  const shown = now >= on && (off === undefined || now < off)
  const flagged = flag !== undefined && now >= flag
  return (
    <g className={`hbg-et-part${shown ? "" : " hbg-et-off"}${flagged ? " hbg-et-flag" : ""}${added ? " hbg-et-new" : ""}`}>
      {children}
    </g>
  )
}

// The circuit, the status line above it and the two meters under it, in the circuit's own units (x 130..915)
function Scene({ now, lang, side = true }: { now: number; lang: "en" | "zh"; side?: boolean }) {
  const L = LABELS[lang]
  const status =
    now < T.sim ? L.place : now < T.r1Flag ? L.sim : now < T.dFlag ? L.r1 : now < T.c2 ? L.swap : now < T.done ? L.c2 : L.done
  const sim = now >= T.sim
  const eff = !sim ? 0 : now >= T.fet ? 0.92 : now >= T.r1Wire ? 0.72 : 0.52
  const ripple = !sim ? 0 : now >= T.c2 ? 0.28 : 0.86
  return (
    <>
      {/* status: what the AI is doing now */}
      {side && now >= T.source && (
        <g key={status} className="hbg-et-label">
          {now >= T.done ? (
            // the dot becomes a check; the pop-in animates transform, so the position lives on an outer group
            <g transform="translate(142 129)">
              <g className="hbg-vt-done hbg-et-part">
                <circle r={16} className="hbg-led-still" />
                <path d="M-7,0 L-2,5 L7,-5" className="hbg-et-tick" />
              </g>
            </g>
          ) : (
            <circle cx={142} cy={129} r={7} className="hbg-led" />
          )}
          <text x={168} y={140} className="hbg-et-text">{status}</text>
        </g>
      )}

      <Part now={now} on={T.source}>
        <line x1={160} y1={220} x2={160} y2={300} />
        <line x1={130} y1={300} x2={190} y2={300} />
        <line x1={145} y1={318} x2={175} y2={318} />
        <line x1={160} y1={318} x2={160} y2={420} />
      </Part>
      <Part now={now} on={T.ground}>
        <line x1={160} y1={420} x2={900} y2={420} />
      </Part>
      <Part now={now} on={T.sw}>
        <line x1={160} y1={220} x2={300} y2={220} />
        <line x1={300} y1={220} x2={360} y2={190} />
        <line x1={372} y1={220} x2={470} y2={220} />
      </Part>
      {/* the rectifier's leads stay through the swap */}
      <Part now={now} on={T.diode}>
        <line x1={470} y1={220} x2={470} y2={290} />
        <line x1={470} y1={330} x2={470} y2={420} />
      </Part>
      <Part now={now} on={T.diode} off={T.dGone} flag={T.dFlag}>
        <path d="M450,330 L490,330 L470,290 Z" />
        <line x1={450} y1={290} x2={490} y2={290} />
      </Part>
      {/* its replacement: a MOSFET, drain up, gate to the right */}
      <Part now={now} on={T.fet} added>
        <path d="M470,290 L488,290 M470,330 L488,330" />
        <line x1={488} y1={284} x2={488} y2={336} />
        <line x1={500} y1={290} x2={500} y2={330} />
        <line x1={500} y1={310} x2={530} y2={310} />
        <path d="M488,330 L480,324 M488,330 L480,336" />
      </Part>
      <Part now={now} on={T.inductor}>
        <line x1={470} y1={220} x2={520} y2={220} />
        <path d="M520,220 a20,20 0 0 1 40,0 a20,20 0 0 1 40,0 a20,20 0 0 1 40,0 a20,20 0 0 1 40,0" />
        <line x1={680} y1={220} x2={700} y2={220} />
      </Part>
      {/* R1: a series resistor the first draft carries, and the first thing the AI deletes */}
      <Part now={now} on={T.r1} off={T.r1Gone} flag={T.r1Flag}>
        <path d="M700,220 L708,208 L720,232 L732,208 L744,232 L756,208 L760,220" />
      </Part>
      <Part now={now} on={T.r1Wire} added>
        <line x1={700} y1={220} x2={760} y2={220} />
      </Part>
      <Part now={now} on={T.cap}>
        <line x1={760} y1={220} x2={780} y2={220} />
        <line x1={780} y1={220} x2={780} y2={300} />
        <line x1={750} y1={300} x2={810} y2={300} />
        <line x1={750} y1={318} x2={810} y2={318} />
        <line x1={780} y1={318} x2={780} y2={420} />
      </Part>
      <Part now={now} on={T.load}>
        <line x1={780} y1={220} x2={900} y2={220} />
        <path d="M900,220 L900,260 L885,270 L915,285 L885,300 L915,315 L885,330 L900,340 L900,420" />
      </Part>
      {/* C2: the capacitor the AI adds in parallel, which cuts the ripple */}
      <Part now={now} on={T.c2} added>
        <line x1={842} y1={220} x2={842} y2={300} />
        <line x1={822} y1={300} x2={862} y2={300} />
        <line x1={822} y1={318} x2={862} y2={318} />
        <line x1={842} y1={318} x2={842} y2={420} />
      </Part>

      {sim && (
        <>
          <circle cx={470} cy={220} r={6} className="hbg-led" />
          {/* the current follows the wire: over each turn of the coil, through R1 while it is there, down the load */}
          <path
            key={now >= T.r1Wire ? "direct" : "r1"}
            d={`M372,220 L520,220 a20,20 0 0 1 40,0 a20,20 0 0 1 40,0 a20,20 0 0 1 40,0 a20,20 0 0 1 40,0 L700,220 ${
              now >= T.r1Wire ? "L760,220" : "L708,208 L720,232 L732,208 L744,232 L756,208 L760,220"
            } L900,220 L900,260 L885,270 L915,285 L885,300 L915,315 L885,330 L900,340 L900,420`}
            pathLength={1000}
            className="hbg-pulse"
          />
        </>
      )}

      {/* meters: no numbers, only the direction each edit moves them */}
      {side && <g className={`hbg-et-part${sim ? "" : " hbg-et-off"}`}>
        <text x={130} y={482} className="hbg-et-small">{L.eff}</text>
        <rect x={130} y={496} width={340} height={10} rx={5} className="hbg-et-track" />
        <rect x={130} y={496} width={340} height={10} rx={5} className="hbg-et-fill" style={{ transform: `scaleX(${eff})` }} />
        <text x={575} y={482} className="hbg-et-small">{L.ripple}</text>
        <rect x={575} y={496} width={340} height={10} rx={5} className="hbg-et-track" />
        <rect x={575} y={496} width={340} height={10} rx={5} className="hbg-et-fill hbg-et-fill-muted" style={{ transform: `scaleX(${ripple})` }} />
      </g>}
    </>
  )
}

// Wider screens: the status and the two meters in a column on the left, above the eTecx name, so the empty left of the
// frame tells the story and the circuit on the right stays clean (Niko, 2026-11-30). Same states as in Scene.
function SidePanel({ now, lang }: { now: number; lang: "en" | "zh" }) {
  const L = LABELS[lang]
  const status =
    now < T.sim ? L.place : now < T.r1Flag ? L.sim : now < T.dFlag ? L.r1 : now < T.c2 ? L.swap : now < T.done ? L.c2 : L.done
  const sim = now >= T.sim
  const eff = !sim ? 0 : now >= T.fet ? 0.92 : now >= T.r1Wire ? 0.72 : 0.52
  const ripple = !sim ? 0 : now >= T.c2 ? 0.28 : 0.86
  return (
    <>
      {now >= T.source && (
        <g key={status} className="hbg-et-label">
          {now >= T.done ? (
            <g transform="translate(16 -12)">
              <g className="hbg-vt-done hbg-et-part">
                <circle r={16} className="hbg-led-still" />
                <path d="M-7,0 L-2,5 L7,-5" className="hbg-et-tick" />
              </g>
            </g>
          ) : (
            <circle cx={16} cy={-12} r={7} className="hbg-led" />
          )}
          <text x={46} y={0} className="hbg-et-text">{status}</text>
        </g>
      )}
      <g className={`hbg-et-part${sim ? "" : " hbg-et-off"}`}>
        <text x={0} y={92} className="hbg-et-small">{L.eff}</text>
        <rect x={0} y={106} width={380} height={10} rx={5} className="hbg-et-track" />
        <rect x={0} y={106} width={380} height={10} rx={5} className="hbg-et-fill" style={{ transform: `scaleX(${eff})` }} />
        <text x={0} y={182} className="hbg-et-small">{L.ripple}</text>
        <rect x={0} y={196} width={380} height={10} rx={5} className="hbg-et-track" />
        <rect x={0} y={196} width={380} height={10} rx={5} className="hbg-et-fill hbg-et-fill-muted" style={{ transform: `scaleX(${ripple})` }} />
      </g>
    </>
  )
}

// Two layouts: landscape on wider screens (circuit on the right, traces across the whole frame), portrait on phones
// (circuit at full width, taller traces stacked under it), so each fills its frame.
export default function ETecxBg() {
  const { language } = useLanguage()
  const lang = language === "zh" ? "zh" : "en"
  const now = useClock()
  const sim = now >= T.sim
  // the ripple trace shrinks once C2 is in
  const rippleScale = now >= T.c2 ? 0.38 : 1
  const traceStyle = (delay: string) => ({ animationDelay: delay, visibility: sim ? ("visible" as const) : ("hidden" as const) })
  return (
    <>
      <svg className="hbg-svg md:hidden" viewBox="100 30 840 940" preserveAspectRatio="xMidYMin meet" aria-hidden="true">
        <defs>
          <clipPath id="hbg-et-p">
            <rect x={100} y={30} width={840} height={940} />
          </clipPath>
        </defs>
        <g className="hbg-schematic">
          <Scene now={now} lang={lang} />
        </g>
        <g clipPath="url(#hbg-et-p)">
          <g className="hbg-scroll" style={{ ["--hbg-period" as string]: `-${W * 1.5}px`, ["--hbg-dur" as string]: "1.6s" }}>
            {sim && <path d={square(100, 690, W * 1.5, 110, 9)} className="hbg-draw hbg-line-strong" pathLength={1} style={traceStyle("0s")} />}
            <g className="hbg-et-amp" style={{ transform: `scaleY(${rippleScale})` }}>
              {sim && <path d={triangle(100, 860, W * 1.5, 75, 9)} className="hbg-draw hbg-accent-line" pathLength={1} style={traceStyle("0.4s")} />}
            </g>
          </g>
        </g>
      </svg>
      {/* wider screens: the circuit on the right, the two traces running the full width of the frame, under the text */}
      <svg className="hbg-svg hidden md:block" viewBox="0 0 1600 880" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <g className="hbg-schematic" transform="translate(700 100) scale(1.05) translate(-130 -170)">
          <Scene now={now} lang={lang} side={false} />
        </g>
        {/* the status and meters on the left, near the hero text's left edge */}
        <g className="hbg-schematic" transform="translate(150 170)">
          <SidePanel now={now} lang={lang} />
        </g>
        <g className="hbg-scroll" style={{ ["--hbg-period" as string]: `-${W}px`, ["--hbg-dur" as string]: "1.6s" }}>
          {sim && <path d={square(-80, 620, W, 72, 23)} className="hbg-draw hbg-line-strong" pathLength={1} style={traceStyle("0s")} />}
          <g className="hbg-et-amp" style={{ transform: `scaleY(${rippleScale})` }}>
            {sim && <path d={triangle(-80, 750, W, 46, 23)} className="hbg-draw hbg-accent-line" pathLength={1} style={traceStyle("0.4s")} />}
          </g>
        </g>
      </svg>
    </>
  )
}
