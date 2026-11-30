/**
 * The hero's intro slide (Niko, 2026-11-29): the tecxmate x, played with. A lattice of small x marks ripples outward
 * from one big x whose two halves (⟩ and ⟨, the mark at 58°) slide in and meet. A few marks are purple, the rest in
 * the hero's ink. The mark is the logo's own geometry; motion is transform and opacity only.
 */
const MARK_L = "M176.3,0 L352.9,282.5 L176.3,565 L0,565 L176.6,282.5 L0,0Z"
const MARK_R = "M529.4,0 L705.7,0 L529.2,282.5 L705.7,565 L529.4,565 L352.9,282.5Z"
const MW = 705.7
const MH = 565

function Field({ w, h, cx, cy, size, step, hole, id }: { w: number; h: number; cx: number; cy: number; size: number; step: number; hole: number; id: string }) {
  const s = 24 / MW // a small mark is 24 units wide
  // Marks are grouped into rings around the big x, and each ring fades as one: about a dozen animated groups
  // instead of hundreds of animated marks, which an iPhone could not keep up with (2026-11-29).
  const RING = 90
  const rings: { x: number; y: number; accent: boolean }[][] = []
  for (let y = step / 2; y < h; y += step) {
    for (let x = step / 2; x < w; x += step) {
      const dist = Math.hypot(x - cx, y - cy)
      if (dist < hole) continue
      // a fixed, even scatter of purple marks (no randomness, so server and client agree)
      const accent = (Math.round(x / step) * 7 + Math.round(y / step) * 13) % 11 === 0
      const r = Math.floor((dist - hole) / RING)
      ;(rings[r] ??= []).push({ x, y, accent })
    }
  }
  const big = size / MH
  return (
    <svg className="hbg-svg-inner" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <g id={id}>
          <path d={MARK_L} />
          <path d={MARK_R} />
        </g>
      </defs>
      {rings.map((ring, r) => (
        <g key={r} className="hbg-xring" style={{ animationDelay: `${(r * 0.2).toFixed(2)}s` }}>
          {ring.map((m, i) => (
            <use
              key={i}
              href={`#${id}`}
              transform={`translate(${m.x - 12} ${m.y - (MH * s) / 2}) scale(${s})`}
              className={m.accent ? "hbg-xw hbg-xw-accent" : "hbg-xw"}
            />
          ))}
        </g>
      ))}
      <g transform={`translate(${cx - (MW * big) / 2} ${cy - size / 2}) scale(${big})`}>
        <path d={MARK_L} className="hbg-xbig hbg-xin-l" />
        <path d={MARK_R} className="hbg-xbig hbg-xin-r" />
      </g>
    </svg>
  )
}

export default function IntroBg() {
  return (
    <>
      <div className="hbg-svg md:hidden">
        <Field id="hbg-x-p" w={800} h={900} cx={400} cy={330} size={230} step={66} hole={210} />
      </div>
      <div className="hbg-svg hidden md:block">
        <Field id="hbg-x-d" w={1600} h={880} cx={1160} cy={400} size={300} step={64} hole={260} />
      </div>
    </>
  )
}
