/**
 * Hero background for DataTecx, kept for later (Niko, 2026-11-30): CoreTecx has its own picture now
 * (components/hero-bg/coretecx.tsx), and this one waits here in case DataTecx gets a slide of its own again. Nothing
 * imports it today. An office whose computers all talk to one server inside the building. Desks
 * stand in rows; each row is one cable from the farthest desk to its own port on the server, with data pulsing along
 * it. Every line runs between boxes, never through one (the boxes are drawn over the cables, filled with the hero's
 * ground), so nothing overlaps. The building's wall frames it all; there is no cloud, since nothing leaves. A small
 * padlock sits beside the server, halfway down its right side, no words: privacy is the product's first promise (Niko, 2026-11-30). Its shackle
 * closes once as the scene comes in.
 */
import { Flow } from "@/components/hero-bg/flow"

type Layout = { w: number; h: number; rows: number[]; cols: number[]; server: [number, number, number, number]; frame: [number, number, number, number] }

// phones: two desks per row; wider screens: three, the rows spreading left under the text
const PHONE: Layout = { w: 840, h: 780, rows: [130, 260, 390, 520, 650], cols: [140, 380], server: [600, 70, 110, 640], frame: [40, 40, 760, 700] }
const WIDE: Layout = { w: 1600, h: 880, rows: [170, 305, 440, 575, 710], cols: [230, 520, 810], server: [1130, 110, 130, 660], frame: [70, 70, 1400, 740] }

const DW = 96 // desk monitor
const DH = 62

// A small padlock beside the server, halfway down its right side. Outline only, so it stays quiet.
function Lock({ l }: { l: Layout }) {
  const [sx, sy, sw, sh] = l.server
  const phone = l === PHONE // drawn at about half size there, so the lock is larger in its units
  const k = phone ? 1.4 : 1.2
  // just outside the server's right side, halfway down it (Niko, 2026-11-30)
  const cx = sx + sw + 18 + 11 * k
  const cy = sy + sh / 2
  return (
    <g transform={`translate(${cx} ${cy}) scale(${k})`} className="hbg-lock">
      <g className="hbg-lock-shackle">
        <path d="M-7,-7 V-12 a7,7 0 0 1 14,0 V-7" />
      </g>
      <rect x={-11} y={-7} width={22} height={17} rx={4} />
      <line x1={0} y1={0} x2={0} y2={3} />
    </g>
  )
}

function Office({ l, fit, className }: { l: Layout; fit: string; className: string }) {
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
        <Flow box={[l.w, l.h]} key={`f${y}`} d={`M${first},${y} L${sx},${y}`} delay={i * 0.6} />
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
      <Lock l={l} />
    </svg>
  )
}

export default function DataTecxBg() {
  return (
    <>
      <Office l={PHONE} fit="xMidYMin meet" className="hbg-svg md:hidden" />
      <Office l={WIDE} fit="xMidYMid slice" className="hbg-svg hidden md:block" />
    </>
  )
}
