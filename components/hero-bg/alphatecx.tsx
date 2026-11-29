/**
 * Home hero background for AlphaTecx: price lines and candles drawn left to right over a faint grid. Random walks,
 * not market data: no tickers, prices or company names.
 */
const LINE_A = "M60,393 L85,401 L110,423 L135,412 L160,383 L185,381 L210,392 L235,416 L260,389 L285,361 L310,376 L335,387 L360,420 L385,442 L410,440 L435,434 L460,490 L485,484 L510,467 L535,442 L560,444 L585,447 L610,439 L635,438 L660,444 L685,459 L710,483 L735,488 L760,449 L785,464 L810,433 L835,429 L860,397 L885,397 L910,380 L935,384 L960,457 L985,456 L1010,474 L1035,445 L1060,439 L1085,453 L1110,451 L1135,460 L1160,462 L1185,440 L1210,452 L1235,434"
const LINE_B = "M60,550 L85,542 L110,553 L135,553 L160,568 L185,558 L210,574 L235,572 L260,593 L285,603 L310,605 L335,592 L360,605 L385,612 L410,620 L435,614 L460,620 L485,620 L510,620 L535,620 L560,620 L585,610 L610,594 L635,588 L660,597 L685,620 L710,620 L735,620 L760,620 L785,620 L810,620 L835,620 L860,620 L885,615 L910,604 L935,620 L960,620 L985,620 L1010,620 L1035,602 L1060,620 L1085,620 L1110,620 L1135,620 L1160,620 L1185,606 L1210,604 L1235,610"
const CANDLES: [number, number, number, number, number][] = [[80, 380, 409, 418, 379], [130, 409, 444, 453, 399], [180, 444, 473, 477, 423], [230, 473, 450, 476, 443], [280, 450, 490, 502, 450], [330, 490, 507, 509, 461], [380, 507, 528, 555, 495], [430, 528, 504, 533, 501], [480, 504, 569, 576, 502], [530, 569, 609, 610, 546], [580, 609, 591, 615, 583], [630, 591, 628, 636, 588], [680, 628, 581, 637, 574], [730, 581, 567, 588, 563], [780, 567, 588, 588, 563], [830, 588, 591, 596, 577], [880, 591, 578, 593, 562], [930, 578, 620, 637, 576], [980, 620, 607, 635, 605], [1030, 607, 613, 639, 604], [1080, 613, 593, 642, 576], [1130, 593, 597, 617, 590], [1180, 597, 556, 639, 542], [1230, 556, 571, 573, 530]]

export default function AlphaTecxBg() {
  return (
    <svg className="hbg-svg" viewBox="0 0 1300 760" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g className="hbg-grid">
        {Array.from({ length: 14 }, (_, i) => (
          <line key={`v${i}`} x1={i * 100} y1={0} x2={i * 100} y2={760} />
        ))}
        {Array.from({ length: 8 }, (_, i) => (
          <line key={`h${i}`} x1={0} y1={i * 100} x2={1300} y2={i * 100} />
        ))}
      </g>
      {CANDLES.map(([x, o, c, h, l], i) => (
        <g key={i} className="hbg-candle" style={{ animationDelay: `${(i * 0.12).toFixed(2)}s` }}>
          <line x1={x} y1={h} x2={x} y2={l} className="hbg-line" />
          <rect
            x={x - 9}
            y={Math.min(o, c)}
            width={18}
            height={Math.max(4, Math.abs(c - o))}
            className={c < o ? "hbg-candle-up" : "hbg-candle-down"}
          />
        </g>
      ))}
      <path d={LINE_B} className="hbg-draw hbg-line-strong" pathLength={1} />
      <path d={LINE_A} className="hbg-draw hbg-accent-line" pathLength={1} style={{ animationDelay: "0.4s" }} />
    </svg>
  )
}
