/**
 * Home hero background for eTecx: a buck converter schematic (switch, diode, inductor, capacitor, load) with its
 * switching square wave and the smoothed output tracing across.
 */
function square(x0: number, y0: number, w: number, h: number, n: number) {
  let d = `M${x0},${y0}`
  for (let i = 0; i < n; i++) {
    const x = x0 + i * w
    d += ` L${x},${y0 - h} L${x + w * 0.45},${y0 - h} L${x + w * 0.45},${y0} L${x + w},${y0}`
  }
  return d
}
function ripple(x0: number, y0: number, w: number, a: number, n: number) {
  let d = `M${x0},${y0}`
  for (let i = 0; i < n; i++) {
    const x = x0 + i * w
    d += ` L${x + w * 0.45},${y0 - a} L${x + w},${y0}`
  }
  return d
}

export default function ETecxBg() {
  return (
    <svg className="hbg-svg" viewBox="0 0 1300 780" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g className="hbg-schematic">
        {/* source */}
        <line x1={160} y1={220} x2={160} y2={300} />
        <line x1={130} y1={300} x2={190} y2={300} />
        <line x1={145} y1={318} x2={175} y2={318} />
        <line x1={160} y1={318} x2={160} y2={420} />
        {/* switch */}
        <line x1={160} y1={220} x2={300} y2={220} />
        <line x1={300} y1={220} x2={360} y2={190} />
        <line x1={372} y1={220} x2={470} y2={220} />
        {/* diode to ground */}
        <line x1={470} y1={220} x2={470} y2={290} />
        <path d="M450,330 L490,330 L470,290 Z" />
        <line x1={450} y1={290} x2={490} y2={290} />
        <line x1={470} y1={330} x2={470} y2={420} />
        {/* inductor */}
        <line x1={470} y1={220} x2={520} y2={220} />
        <path d="M520,220 a20,20 0 0 1 40,0 a20,20 0 0 1 40,0 a20,20 0 0 1 40,0 a20,20 0 0 1 40,0" />
        <line x1={680} y1={220} x2={780} y2={220} />
        {/* capacitor */}
        <line x1={780} y1={220} x2={780} y2={300} />
        <line x1={750} y1={300} x2={810} y2={300} />
        <line x1={750} y1={318} x2={810} y2={318} />
        <line x1={780} y1={318} x2={780} y2={420} />
        {/* load */}
        <line x1={780} y1={220} x2={900} y2={220} />
        <path d="M900,220 L900,260 L885,270 L915,285 L885,300 L915,315 L885,330 L900,340 L900,420" />
        {/* ground rail */}
        <line x1={160} y1={420} x2={900} y2={420} />
      </g>
      <circle cx={470} cy={220} r={6} className="hbg-led" />
      <g className="hbg-grid">
        <line x1={120} y1={600} x2={1220} y2={600} />
        <line x1={120} y1={700} x2={1220} y2={700} />
      </g>
      <path d={square(120, 700, 60, 90, 18)} className="hbg-draw hbg-line-strong" pathLength={1} />
      <path d={ripple(120, 560, 60, 10, 18)} className="hbg-draw hbg-accent-line" pathLength={1} style={{ animationDelay: "0.6s" }} />
    </svg>
  )
}
