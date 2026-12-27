"use client"

import { useEffect, useState, type CSSProperties, type ReactNode } from "react"

/**
 * Home hero background for TecxWork (Niko, 2026-11-29): a job board and applicant tracking system, told as one flow.
 * CVs stream in and pass a screening gate (purple: each gets a tick or a cross), and the ones that pass land on the
 * applicant board, whose cards move along its columns: applied → screened → interview → hired. Symbolic: no names,
 * no real applicants. Motion is transform and opacity only.
 */
type L = {
  w: number
  h: number
  stream: { y: number; x0: number; gate: number; rows: number[] }
  board: { x: number; y: number; colW: number; gap: number; h: number }
}

const PHONE: L = { w: 800, h: 860, stream: { y: 0, x0: 0, gate: 640, rows: [90, 210] }, board: { x: 40, y: 330, colW: 168, gap: 16, h: 480 } }
const WIDE: L = { w: 1600, h: 880, stream: { y: 0, x0: 0, gate: 680, rows: [250, 400] }, board: { x: 760, y: 140, colW: 160, gap: 18, h: 600 } }

const CV_W = 64
const CV_H = 84
const STEP = 120 // between CVs in a row; the stream loops one step on

// one CV: a page with a photo and a few lines of text
function Cv({ x, y, accent }: { x: number; y: number; accent?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width={CV_W} height={CV_H} rx={6} className="hbg-solid" />
      <rect width={CV_W} height={CV_H} rx={6} className={accent ? "hbg-shape hbg-accent-stroke" : "hbg-shape"} />
      <circle cx={18} cy={20} r={8} className={accent ? "hbg-led" : "hbg-tw-dot"} />
      <line x1={32} y1={17} x2={52} y2={17} className="hbg-line" />
      <line x1={32} y1={25} x2={46} y2={25} className="hbg-line" />
      <line x1={12} y1={44} x2={52} y2={44} className="hbg-line" />
      <line x1={12} y1={56} x2={48} y2={56} className="hbg-line" />
      <line x1={12} y1={68} x2={40} y2={68} className="hbg-line" />
    </g>
  )
}

// a card on the board
function Card({ x, y, w, className, style }: { x: number; y: number; w: number; className?: string; style?: CSSProperties }) {
  return (
    <g className={className} style={style}>
      <rect x={x} y={y} width={w} height={64} rx={8} className="hbg-solid" />
      <rect x={x} y={y} width={w} height={64} rx={8} className="hbg-shape" />
      <circle cx={x + 22} cy={y + 32} r={10} className="hbg-tw-dot" />
      <line x1={x + 42} y1={y + 26} x2={x + w - 22} y2={y + 26} className="hbg-line" />
      <line x1={x + 42} y1={y + 40} x2={x + w - 46} y2={y + 40} className="hbg-line" />
    </g>
  )
}

// A card moving one column right. Drawn with SVG's own animation (in picture units) rather than a CSS translate: Safari
// applied the CSS one at a different scale and the cards landed between columns, over the column edges (Niko,
// 2026-11-30). With reduced motion the card stays where it starts, in a free slot.
function Move({ dx, delay, still, children }: { dx: number; delay: number; still: boolean; children: ReactNode }) {
  return (
    <g>
      {!still && (
        <animateTransform
          attributeName="transform"
          type="translate"
          from="0 0"
          to={`${dx} 0`}
          begin={`${delay}s`}
          dur="0.8s"
          fill="freeze"
          calcMode="spline"
          keyTimes="0;1"
          keySplines="0.4 0 0.2 1"
        />
      )}
      {children}
    </g>
  )
}

function Scene({ l, fit, className, id, still }: { l: L; fit: string; className: string; id: string; still: boolean }) {
  const { gate, rows } = l.stream
  const b = l.board
  const cols = [0, 1, 2, 3].map((i) => b.x + i * (b.colW + b.gap))
  const cardW = b.colW - 20
  const perRow = Math.ceil(gate / STEP) + 2
  // cards already on the board, per column (fewer as the funnel narrows)
  const resting = [2, 2, 2, 1]
  const slot = (k: number) => b.y + 70 + k * 80
  return (
    // both edges fade out, so the stream and the board are never cut hard by the frame
    <svg className={`${className} [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]`} viewBox={`0 0 ${l.w} ${l.h}`} preserveAspectRatio={fit} aria-hidden="true">
      <defs>
        <clipPath id={id}>
          <rect x={-200} y={0} width={gate + 200} height={l.h} />
        </clipPath>
      </defs>

      {/* the CV stream, scrolling right into the gate */}
      <g clipPath={`url(#${id})`}>
        <g className="hbg-scroll" style={{ ["--hbg-period" as string]: `${STEP}px`, ["--hbg-dur" as string]: "2.4s" }}>
          {rows.map((y, r) =>
            Array.from({ length: perRow }, (_, i) => (
              <Cv key={`${r}-${i}`} x={gate - CV_W - 24 - i * STEP - (r % 2) * (STEP / 2)} y={y} accent={(i + r * 2) % 3 === 0} />
            )),
          )}
        </g>
      </g>

      {/* the screening gate: a tick for those who pass, a cross for those who don't */}
      <line x1={gate} y1={rows[0] - 30} x2={gate} y2={rows[rows.length - 1] + CV_H + 30} className="hbg-accent-line" />
      {rows.map((y, r) => (
        <g key={`g${r}`} transform={`translate(${gate + 22} ${y + CV_H / 2 - 13})`}>
          <g className="hbg-tw-tick" style={{ animationDelay: `${(r * 0.8).toFixed(1)}s` }}>
            <circle cx={13} cy={13} r={13} className="hbg-led" />
            <path d="M7 13.5l4 4 8-9" fill="none" stroke="white" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <g className="hbg-tw-cross" style={{ animationDelay: `${(r * 0.8).toFixed(1)}s` }}>
            <circle cx={13} cy={13} r={12} className="hbg-shape" />
            <path d="M8.5 8.5l9 9M17.5 8.5l-9 9" className="hbg-line" />
          </g>
        </g>
      ))}

      {/* the applicant board */}
      {cols.map((x, c) => (
        <g key={`c${c}`}>
          <rect x={x} y={b.y} width={b.colW} height={b.h} rx={14} className="hbg-tw-col" />
          <rect x={x + 16} y={b.y + 22} width={c === 3 ? 56 : 72} height={10} rx={5} className={c === 3 ? "hbg-led" : "hbg-tw-dot"} />
          {Array.from({ length: resting[c] }, (_, k) => (
            <Card key={k} x={x + 10} y={slot(k + (c === 0 ? 1 : 0))} w={cardW} />
          ))}
        </g>
      ))}
      {/* new applicants arriving, and cards moving on: applied → screened → interview → hired. Each mover lands in a
          free slot of the next column (its row there stays empty until it arrives), so no two cards ever overlap. */}
      <Card x={cols[0] + 10} y={slot(0)} w={cardW} className="hbg-tw-new" />
      <Move dx={b.colW + b.gap} delay={0.6} still={still}><Card x={cols[0] + 10} y={slot(3)} w={cardW} /></Move>
      <Move dx={b.colW + b.gap} delay={1.6} still={still}><Card x={cols[1] + 10} y={slot(2)} w={cardW} /></Move>
      <Move dx={b.colW + b.gap} delay={2.6} still={still}><Card x={cols[2] + 10} y={slot(3)} w={cardW} /></Move>
    </svg>
  )
}

export default function TecxWorkBg() {
  const [still, setStill] = useState(false)
  useEffect(() => setStill(window.matchMedia("(prefers-reduced-motion: reduce)").matches), [])
  return (
    <>
      <Scene id="hbg-tw-p" l={PHONE} fit="xMidYMin meet" className="hbg-svg md:hidden" still={still} />
      <Scene id="hbg-tw-d" l={WIDE} fit="xMidYMid slice" className="hbg-svg hidden md:block" still={still} />
    </>
  )
}
