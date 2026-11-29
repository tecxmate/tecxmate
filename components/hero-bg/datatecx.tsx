/**
 * Home hero background for DataTecx: an office whose computers all talk to one server inside the building. Desks
 * stand in rows; each row is one cable from the farthest desk to its own port on the server, with data pulsing along
 * it. Every line runs between boxes, never through one (the boxes are drawn over the cables, filled with the hero's
 * ground), so nothing overlaps. The building's wall frames it all; there is no cloud, since nothing leaves.
 */
type Layout = { w: number; h: number; rows: number[]; cols: number[]; server: [number, number, number, number]; frame: [number, number, number, number] }

// phones: two desks per row; wider screens: three, the rows spreading left under the text
const PHONE: Layout = { w: 840, h: 780, rows: [130, 260, 390, 520, 650], cols: [140, 380], server: [600, 70, 110, 640], frame: [40, 40, 760, 700] }
const WIDE: Layout = { w: 1600, h: 880, rows: [170, 305, 440, 575, 710], cols: [230, 520, 810], server: [1130, 110, 130, 660], frame: [70, 70, 1400, 740] }

const DW = 96 // desk monitor
const DH = 62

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
