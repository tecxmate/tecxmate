import { Flow } from "@/components/hero-bg/flow"

/**
 * Home hero background for AlphaTecx, showing what it reads that a stock app doesn't (Niko, 2026-11-29):
 * - the price, as big candles with real swings;
 * - under it, the three institutional investors' net buying and selling each day (三大法人: foreign investors in
 *   purple, investment trusts lighter, dealers grey), bars up for net buy and down for net sell, moving with price;
 * - beside it, a supply chain: suppliers feeding one company (purple) feeding its customers, data flowing along the
 *   links.
 * Price and flows scroll left together in a seamless loop (the series are periodic: 24 days, made by a script).
 * Not market data: no tickers, prices or company names. Motion is transform, opacity and dash offset only.
 */
// [open, close, high, low, foreign, trust, dealer]: price 0..1 (1 = top), flows -1..1 (+ = net buy)
const DAYS: number[][] = [[0.259, 0.043, 0.316, 0.005, -0.233, -0.072, -0.313], [0.043, 0.153, 0.272, -0.074, 0.296, 0.184, -0.233], [0.153, 0.309, 0.341, 0.076, 0.046, -0.063, -0.176], [0.309, 0.3, 0.342, 0.228, -0.053, 0.224, 0.013], [0.3, 0.103, 0.387, 0.028, -0.281, -0.216, -0.152], [0.103, 0.0, 0.223, -0.12, -0.002, 0.044, -0.127], [0.0, 0.182, 0.233, -0.056, 0.101, 0.355, -0.068], [0.182, 0.159, 0.288, 0.094, 0.216, 0.214, -0.342], [0.159, 0.259, 0.308, 0.047, 0.175, 0.423, -0.07], [0.259, 0.404, 0.44, 0.173, 0.433, -0.021, -0.283], [0.404, 0.555, 0.615, 0.287, 0.435, -0.118, -0.173], [0.555, 0.148, 0.594, 0.112, -0.605, -0.607, 0.04], [0.148, 0.137, 0.218, 0.09, 0.112, -0.262, 0.099], [0.137, 0.171, 0.212, 0.069, -0.099, -0.125, 0.323], [0.171, 0.211, 0.313, 0.114, 0.294, -0.159, -0.072], [0.211, 0.179, 0.318, 0.091, -0.288, 0.304, -0.195], [0.179, 0.616, 0.67, 0.079, 0.732, 0.277, -0.292], [0.616, 1.0, 1.038, 0.534, 0.581, 0.433, -0.087], [1.0, 0.478, 1.071, 0.362, -1.0, -0.444, 0.25], [0.478, 0.73, 0.777, 0.435, 0.71, 0.455, -0.171], [0.73, 0.461, 0.777, 0.365, -0.26, -0.463, 0.307], [0.461, 0.529, 0.638, 0.377, 0.083, -0.207, -0.315], [0.529, 0.674, 0.791, 0.478, 0.393, -0.028, 0.222], [0.674, 0.259, 0.758, 0.203, -0.973, -0.243, -0.294]]

type Area = { x0: number; x1: number; top: number; bottom: number; zero: number; amp: number; step: number; id: string }

function Market({ a }: { a: Area }) {
  const n = Math.ceil((a.x1 - a.x0) / a.step) + DAYS.length + 2
  const py = (v: number) => a.bottom - v * (a.bottom - a.top)
  const cw = a.step * 0.62 // candle body
  const bw = a.step * 0.24 // one flow bar; three side by side
  return (
    <>
      <defs>
        <clipPath id={a.id}>
          <rect x={a.x0} y={a.top - 40} width={a.x1 - a.x0} height={a.zero + a.amp - a.top + 80} />
        </clipPath>
      </defs>
      <line x1={a.x0} y1={a.zero} x2={a.x1} y2={a.zero} className="hbg-line" />
      <g clipPath={`url(#${a.id})`}>
        <g className="hbg-scroll" style={{ ["--hbg-period" as string]: `-${DAYS.length * a.step}px`, ["--hbg-dur" as string]: "26s" }}>
          {Array.from({ length: n }, (_, i) => {
            const [o, c, h, l, f, t, d] = DAYS[i % DAYS.length]
            const x = a.x0 + i * a.step + a.step / 2
            const up = c > o
            return (
              <g key={i} className="hbg-candle" style={{ animationDelay: `${(0.2 + (i % 24) * 0.04).toFixed(2)}s` }}>
                <line x1={x} y1={py(h)} x2={x} y2={py(l)} className="hbg-line-strong" />
                <rect
                  x={x - cw / 2}
                  y={py(Math.max(o, c))}
                  width={cw}
                  height={Math.max(6, Math.abs(py(o) - py(c)))}
                  rx={3}
                  className={up ? "hbg-candle-up" : "hbg-candle-down"}
                />
                {[f, t, d].map((v, k) => (
                  <rect
                    key={k}
                    x={x - bw * 1.5 + k * bw + 1}
                    y={v > 0 ? a.zero - v * a.amp : a.zero}
                    width={bw - 2}
                    height={Math.max(2, Math.abs(v) * a.amp)}
                    className={`hbg-flowbar hbg-flowbar-${k}`}
                  />
                ))}
              </g>
            )
          })}
        </g>
      </g>
    </>
  )
}

// suppliers (left) → the company (middle, purple) → customers (right); links drawn first, boxes over them
function SupplyChain({ x, y, w, h, box }: { box: readonly [number, number]; x: number; y: number; w: number; h: number }) {
  const col = [x, x + w / 2, x + w]
  const sup = [y, y + h / 2, y + h]
  const cus = [y + h * 0.15, y + h * 0.5, y + h * 0.85]
  const me: [number, number] = [col[1], y + h / 2]
  const curve = (x1: number, y1: number, x2: number, y2: number) =>
    `M${x1},${y1} C${(x1 + x2) / 2},${y1} ${(x1 + x2) / 2},${y2} ${x2},${y2}`
  const links = [...sup.map((sy) => curve(col[0], sy, me[0], me[1])), ...cus.map((cy) => curve(me[0], me[1], col[2], cy))]
  const R = Math.min(w, h) * 0.07
  return (
    <>
      {links.map((d, i) => (
        <path key={`l${i}`} d={d} className="hbg-line" />
      ))}
      {links.map((d, i) => (
        <Flow box={box} key={`f${i}`} d={d} delay={i * 0.45} />
      ))}
      {[...sup.map((sy) => [col[0], sy]), ...cus.map((cy) => [col[2], cy])].map(([cx, cy], i) => (
        <g key={`n${i}`}>
          <circle cx={cx} cy={cy} r={R} className="hbg-solid" />
          <circle cx={cx} cy={cy} r={R} className="hbg-shape" />
        </g>
      ))}
      <circle cx={me[0]} cy={me[1]} r={R * 1.5} className="hbg-solid" />
      <circle cx={me[0]} cy={me[1]} r={R * 1.5} className="hbg-shape hbg-accent-stroke" />
      <circle cx={me[0]} cy={me[1]} r={R * 0.6} className="hbg-led" />
    </>
  )
}

export default function AlphaTecxBg() {
  return (
    <>
      {/* phones: price, flows, then the supply chain under them */}
      <svg className="hbg-svg md:hidden" viewBox="0 0 800 820" preserveAspectRatio="xMidYMin meet" aria-hidden="true">
        <Market a={{ x0: 0, x1: 800, top: 50, bottom: 300, zero: 400, amp: 80, step: 50, id: "hbg-at-p" }} />
        <SupplyChain box={[800, 820]} x={120} y={540} w={560} h={220} />
      </svg>
      {/* wider screens: price and flows across the frame (under the text on the left), the supply chain on the right */}
      <svg className="hbg-svg hidden md:block" viewBox="0 0 1600 880" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <Market a={{ x0: 0, x1: 1040, top: 110, bottom: 470, zero: 640, amp: 120, step: 56, id: "hbg-at-d" }} />
        <SupplyChain box={[1600, 880]} x={1130} y={200} w={360} h={460} />
      </svg>
    </>
  )
}
