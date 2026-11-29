/**
 * Home hero background for AlphaTecx: two price lines over a faint grid, with candles in their own band below
 * (the bands never overlap). Random walks, not market data: no tickers, prices or company names.
 */
const LINE_A = "M60,201 L90,218 L120,203 L150,189 L180,194 L210,218 L240,220 L270,200 L300,188 L330,188 L360,202 L390,200 L420,194 L450,191 L480,193 L510,183 L540,185 L570,190 L600,213 L630,209 L660,220 L690,202 L720,212 L750,211 L780,201 L810,200 L840,211 L870,204 L900,216 L930,234 L960,250 L990,264 L1020,236 L1050,234 L1080,218 L1110,228 L1140,223 L1170,222 L1200,224 L1230,211"
const LINE_B = "M60,277 L90,288 L120,293 L150,271 L180,275 L210,282 L240,274 L270,252 L300,253 L330,263 L360,279 L390,272 L420,283 L450,268 L480,263 L510,258 L540,251 L570,261 L600,294 L630,288 L660,302 L690,283 L720,286 L750,258 L780,244 L810,251 L840,254 L870,250 L900,272 L930,306 L960,311 L990,324 L1020,302 L1050,307 L1080,280 L1110,310 L1140,297 L1170,306 L1200,304 L1230,294"
const CANDLES: [number, number, number, number, number][] = [[90, 560, 604, 610, 552], [144, 604, 614, 619, 591], [198, 614, 626, 633, 606], [252, 626, 573, 641, 552], [306, 573, 555, 593, 548], [360, 555, 520, 566, 514], [414, 520, 581, 596, 512], [468, 581, 538, 586, 531], [522, 538, 477, 547, 455], [576, 477, 537, 547, 454], [630, 537, 575, 588, 526], [684, 575, 564, 595, 550], [738, 564, 585, 594, 548], [792, 585, 560, 593, 540], [846, 560, 546, 579, 540], [900, 546, 563, 570, 541], [954, 563, 573, 589, 551], [1008, 573, 560, 585, 545], [1062, 560, 602, 608, 546], [1116, 602, 614, 638, 592], [1170, 614, 626, 634, 607], [1224, 626, 568, 640, 562]]

export default function AlphaTecxBg() {
  return (
    <svg className="hbg-svg" viewBox="20 40 1240 680" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <g className="hbg-grid">
        {[100, 200, 300, 460, 560, 660].map((y) => (
          <line key={y} x1={40} y1={y} x2={1240} y2={y} />
        ))}
      </g>
      <line x1={40} y1={380} x2={1240} y2={380} className="hbg-line" />
      <path d={LINE_B} className="hbg-draw hbg-line-strong" pathLength={1} />
      <path d={LINE_A} className="hbg-draw hbg-accent-line" pathLength={1} style={{ animationDelay: "0.3s" }} />
      {CANDLES.map(([x, o, c, h, l], i) => (
        <g key={i} className="hbg-candle" style={{ animationDelay: `${(0.6 + i * 0.08).toFixed(2)}s` }}>
          <line x1={x} y1={h} x2={x} y2={l} className="hbg-line" />
          <rect
            x={x - 10}
            y={Math.min(o, c)}
            width={20}
            height={Math.max(4, Math.abs(c - o))}
            rx={2}
            className={c < o ? "hbg-candle-up" : "hbg-candle-down"}
          />
        </g>
      ))}
    </svg>
  )
}
