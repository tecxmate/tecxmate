/**
 * Home hero background for DataTecx: an office network. Macs and PCs send small pulses to one server inside the
 * building; nothing leaves it (the cloud outside is crossed out). Same idea as the office diagram on
 * /products/voicetecx/enterprise, drawn in the hero's series style.
 */
const DEVICES: [number, number][] = [
  [120, 180],
  [120, 420],
  [120, 660],
  [430, 120],
  [430, 720],
]
const SERVER: [number, number] = [640, 420]

export default function DataTecxBg() {
  return (
    <svg className="hbg-svg" viewBox="0 40 1140 760" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <rect x={20} y={60} width={820} height={720} rx={18} className="hbg-frame" />
      {DEVICES.map(([x, y], i) => (
        <g key={i}>
          <line x1={x + 40} y1={y} x2={SERVER[0] - 40} y2={SERVER[1]} className="hbg-line" />
          <line
            x1={x + 40}
            y1={y}
            x2={SERVER[0] - 40}
            y2={SERVER[1]}
            className="hbg-pulse"
            style={{ animationDelay: `${i * 0.55}s` }}
          />
          <rect x={x - 40} y={y - 28} width={80} height={52} rx={6} className="hbg-shape" />
          <line x1={x - 16} y1={y + 34} x2={x + 16} y2={y + 34} className="hbg-line" />
        </g>
      ))}
      <rect x={SERVER[0] - 40} y={SERVER[1] - 80} width={80} height={160} rx={8} className="hbg-shape hbg-accent-stroke" />
      {[0, 1, 2].map((i) => (
        <line key={i} x1={SERVER[0] - 22} y1={SERVER[1] - 50 + i * 30} x2={SERVER[0] + 22} y2={SERVER[1] - 50 + i * 30} className="hbg-line" />
      ))}
      <circle cx={SERVER[0] + 20} cy={SERVER[1] + 55} r={5} className="hbg-led" />
      <g transform="translate(1000,420)">
        <path
          d="M-70 20 a40 40 0 0 1 20 -66 a55 55 0 0 1 100 -6 a42 42 0 0 1 22 72 z"
          className="hbg-shape hbg-dim"
        />
        <line x1={-56} y1={16} x2={64} y2={-62} className="hbg-cross" strokeLinecap="round" />
      </g>
    </svg>
  )
}
