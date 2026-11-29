/**
 * Home hero background for eTecx: a buck converter schematic (switch, diode, inductor, capacitor, load) across the
 * top, current pulsing along its top rail, and below it two scope traces that keep running: the switch's gate (a
 * square wave) and the inductor current rising while the switch is on and falling while it is off (a triangle), in
 * step. Each trace scrolls one period to the left, seamlessly. Motion is transform and dash offset only.
 */
function square(x0: number, y0: number, w: number, h: number, n: number) {
  let d = `M${x0},${y0}`
  for (let i = 0; i < n; i++) {
    const x = x0 + i * w
    d += ` L${x},${y0 - h} L${x + w * 0.45},${y0 - h} L${x + w * 0.45},${y0} L${x + w},${y0}`
  }
  return d
}
// inductor current: up while the switch is on (the first 45% of each period), down for the rest
function triangle(x0: number, y0: number, w: number, a: number, n: number) {
  let d = `M${x0},${y0 + a}`
  for (let i = 0; i < n; i++) {
    const x = x0 + i * w
    d += ` L${x + w * 0.45},${y0 - a} L${x + w},${y0 + a}`
  }
  return d
}
const W = 80 // one switching period, in picture units

// The circuit's parts, in its own units (x 130..915, y 190..420)
function Circuit() {
  return (
    <>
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
      <circle cx={470} cy={220} r={6} className="hbg-led" />
      {/* current flowing from the switch through the inductor to the load */}
      <path d="M372,220 L900,220 L900,420" className="hbg-pulse" />
    </>
  )
}

// Two layouts: landscape on wider screens (circuit scaled up across the top, traces below), portrait on phones
// (circuit at full width, taller traces stacked under it), so each fills its frame.
export default function ETecxBg() {
  return (
    <>
      <svg className="hbg-svg md:hidden" viewBox="100 150 840 880" preserveAspectRatio="xMidYMin meet" aria-hidden="true">
        <defs>
          <clipPath id="hbg-et-p">
            <rect x={100} y={150} width={840} height={880} />
          </clipPath>
        </defs>
        <g className="hbg-schematic">
          <Circuit />
        </g>
        <g clipPath="url(#hbg-et-p)">
          <g className="hbg-scroll" style={{ ["--hbg-period" as string]: `-${W * 1.5}px`, ["--hbg-dur" as string]: "1.6s" }}>
            <path d={square(100, 640, W * 1.5, 110, 9)} className="hbg-draw hbg-line-strong" pathLength={1} />
            <path d={triangle(100, 820, W * 1.5, 75, 9)} className="hbg-draw hbg-accent-line" pathLength={1} style={{ animationDelay: "0.4s" }} />
          </g>
        </g>
      </svg>
      <svg className="hbg-svg hidden md:block" viewBox="80 150 1180 590" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        <defs>
          <clipPath id="hbg-et-d">
            <rect x={80} y={150} width={1180} height={590} />
          </clipPath>
        </defs>
        <g className="hbg-schematic hbg-scaled" transform="translate(160 170) scale(1.3) translate(-130 -190)">
          <Circuit />
        </g>
        <g clipPath="url(#hbg-et-d)">
          <g className="hbg-scroll" style={{ ["--hbg-period" as string]: `-${W}px`, ["--hbg-dur" as string]: "1.6s" }}>
            <path d={square(80, 612, W, 62, 17)} className="hbg-draw hbg-line-strong" pathLength={1} />
            <path d={triangle(80, 682, W, 36, 17)} className="hbg-draw hbg-accent-line" pathLength={1} style={{ animationDelay: "0.4s" }} />
          </g>
        </g>
      </svg>
    </>
  )
}
