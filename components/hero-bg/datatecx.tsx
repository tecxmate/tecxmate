/**
 * Home hero background for DataTecx: an office whose computers all talk to one server inside the building. Desks
 * stand in rows; each row is one cable from the farthest desk to its own port on the server, with data pulsing along
 * it. Every line runs between boxes, never through one (the boxes are drawn over the cables, filled with the hero's
 * ground), so nothing overlaps. The building's wall frames it all; there is no cloud, since nothing leaves. A padlock
 * sits on the wall with "Local AI · No cloud", the product's first promise (Niko, 2026-11-30); its shackle closes
 * once as the scene comes in.
 */
"use client"

import { useLanguage } from "@/components/language-provider"

const BADGE = { en: "Local AI · No cloud", zh: "地端 AI・資料不上雲" }
// the label's width in ems, without measuring: full-width characters are 1 em, the rest about 0.58
const ems = (t: string) => [...t].reduce((n, c) => n + (/[\u3000-\u9fff\uff00-\uffef]/.test(c) ? 1 : 0.58), 0)
type Layout = { w: number; h: number; rows: number[]; cols: number[]; server: [number, number, number, number]; frame: [number, number, number, number]; badge: { x: number; size: number } }

// phones: two desks per row; wider screens: three, the rows spreading left under the text
const PHONE: Layout = { w: 840, h: 780, rows: [130, 260, 390, 520, 650], cols: [140, 380], server: [600, 70, 110, 640], frame: [40, 40, 760, 700], badge: { x: 420, size: 30 } }
const WIDE: Layout = { w: 1600, h: 880, rows: [170, 305, 440, 575, 710], cols: [230, 520, 810], server: [1130, 110, 130, 660], frame: [70, 70, 1400, 740], badge: { x: 770, size: 24 } }

const DW = 96 // desk monitor
const DH = 62

// The padlock and its label, centred on the wall's top edge; the pill is filled with the hero's ground, so the wall's
// dashes stop at it.
function Badge({ l, text }: { l: Layout; text: string }) {
  const f = l.badge.size
  const k = f / 24 // the lock is drawn for 24-unit type
  const h = f * 1.9
  const w = h * 0.55 + 34 * k + 10 * k + ems(text) * f + h * 0.55
  const x0 = l.badge.x - w / 2
  const y = l.frame[1]
  const lx = x0 + h * 0.55 // the lock's left edge
  return (
    <g className="hbg-fade-in" style={{ animationDelay: "0.3s" }}>
      <rect x={x0} y={y - h / 2} width={w} height={h} rx={h / 2} className="hbg-solid" />
      <rect x={x0} y={y - h / 2} width={w} height={h} rx={h / 2} className="hbg-badge" />
      <g transform={`translate(${lx} ${y + 2 * k}) scale(${k})`}>
        <g className="hbg-lock-shackle">
          <path d="M8,-3 V-9 a9,9 0 0 1 18,0 V-3" className="hbg-lock-line" />
        </g>
        <rect x={2} y={-4} width={30} height={22} rx={5} className="hbg-lock-body" />
        <circle cx={17} cy={6} r={3} className="hbg-solid" />
      </g>
      <text x={lx + 34 * k + 10 * k} y={y + f * 0.36} className="hbg-badge-text" style={{ fontSize: f }}>{text}</text>
    </g>
  )
}

function Office({ l, fit, className, text }: { l: Layout; fit: string; className: string; text: string }) {
  const [sx, sy, sw, sh] = l.server
  const first = l.cols[0]
  return (
    <svg className={className} viewBox={`0 0 ${l.w} ${l.h}`} preserveAspectRatio={fit} aria-hidden="true">
      <rect x={l.frame[0]} y={l.frame[1]} width={l.frame[2]} height={l.frame[3]} rx={18} className="hbg-frame" />
      {/* cables first, then data on them, then the boxes on top */}
      {l.rows.map((y) => (
        <line key={`c${y}`} x1={first} y1={y} x2={sx} y2={y} className="hbg-line" />
      ))}
      {l.rows.map((y, i) => (
        <line key={`f${y}`} x1={first} y1={y} x2={sx} y2={y} pathLength={1000} className="hbg-flow" style={{ animationDelay: `${(i * 0.6).toFixed(1)}s` }} />
      ))}
      {l.rows.map((y) =>
        l.cols.map((x) => (
          <g key={`${x}-${y}`}>
            <rect x={x - DW / 2} y={y - DH / 2} width={DW} height={DH} rx={7} className="hbg-solid" />
            <rect x={x - DW / 2} y={y - DH / 2} width={DW} height={DH} rx={7} className="hbg-shape" />
            <line x1={x - 18} y1={y + DH / 2 + 12} x2={x + 18} y2={y + DH / 2 + 12} className="hbg-line" />
          </g>
        )),
      )}
      <rect x={sx} y={sy} width={sw} height={sh} rx={10} className="hbg-solid" />
      <rect x={sx} y={sy} width={sw} height={sh} rx={10} className="hbg-shape hbg-accent-stroke" />
      {l.rows.map((y, i) => (
        <g key={`p${y}`}>
          <line x1={sx + 22} y1={y} x2={sx + sw - 40} y2={y} className="hbg-line" />
          <circle cx={sx + sw - 22} cy={y} r={6} className="hbg-led" style={{ animationDelay: `${(i * 0.3).toFixed(1)}s` }} />
        </g>
      ))}
      <Badge l={l} text={text} />
    </svg>
  )
}

export default function DataTecxBg() {
  const { language } = useLanguage()
  const text = BADGE[language === "zh" ? "zh" : "en"]
  return (
    <>
      <Office l={PHONE} fit="xMidYMin meet" className="hbg-svg md:hidden" text={text} />
      <Office l={WIDE} fit="xMidYMid slice" className="hbg-svg hidden md:block" text={text} />
    </>
  )
}
