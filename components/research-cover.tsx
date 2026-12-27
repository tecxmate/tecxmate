/**
 * The picture on a study's card in /research (Niko, 2026-12-28: "like normal blogs, with thumbnails"). One small
 * drawing per study, of its subject; no words except the characters the study is about, so it serves both languages.
 */
const PURPLE = "#8c52ff"

function Pin({ x, y, s = 1, fill }: { x: number; y: number; s?: number; fill: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 0C-14-20-24-30-24-46a24 24 0 1 1 48 0C24-30 14-20 0 0Z" fill={fill} />
      <circle cy="-46" r="9" fill="#fff" />
    </g>
  )
}

const CJK = "'PingFang TC','Noto Sans TC','Noto Sans CJK TC','Microsoft JhengHei',sans-serif"

const ART: Record<string, { from: string; to: string; art: React.ReactNode }> = {
  // Speech goes in, punctuation comes out.
  "voicetecx-zh-tw": {
    from: "#2b1a5e", to: "#6d3fd6",
    art: (
      <>
        <g fill="#cdbbff">
          {[36, 84, 132, 70, 108, 48, 24].map((h, i) => <rect key={i} x={84 + i * 26} y={180 - h / 2} width="12" height={h} rx="6" />)}
        </g>
        <g fill="#fff" fontFamily={CJK} fontWeight="700" fontSize="150">
          <text x="300" y="222">，</text>
          <text x="390" y="222">。</text>
          <text x="446" y="222">？</text>
        </g>
      </>
    ),
  },
  // One road, many cafés, one corner.
  "cafe-zhongxiao": {
    from: "#f6e7d3", to: "#efd3b0",
    art: (
      <>
        <g stroke="#fff" strokeLinecap="round">
          <path d="M-20 214H660" strokeWidth="46" />
          <path d="M170-20V380M470-20V380" strokeWidth="24" />
          <path d="M-20 80H660M-20 316H660" strokeWidth="12" />
        </g>
        {[[70, 176], [240, 188], [300, 264], [410, 180], [540, 190], [590, 270], [110, 280]].map(([x, y]) => <Pin key={`${x}`} x={x} y={y} s={0.8} fill="#b0744a" />)}
        <Pin x={350} y={206} s={1.7} fill={PURPLE} />
      </>
    ),
  },
  // Townships as tiles; some have no pharmacy.
  "pharmacy-access": {
    from: "#d9f0e6", to: "#a9dcc6",
    art: (
      <>
        {Array.from({ length: 28 }, (_, i) => {
          const x = 110 + (i % 7) * 62, y = 60 + Math.floor(i / 7) * 62
          const none = [4, 9, 12, 13, 20, 26].includes(i)
          return none
            ? <rect key={i} x={x + 2} y={y + 2} width="48" height="48" rx="8" fill="none" stroke="#1f7a5a" strokeWidth="3" strokeDasharray="7 6" />
            : <g key={i}><rect x={x} y={y} width="52" height="52" rx="8" fill="#1f7a5a" /><path d={`M${x + 26} ${y + 14}v24M${x + 14} ${y + 26}h24`} stroke="#fff" strokeWidth="7" strokeLinecap="round" /></g>
        })}
      </>
    ),
  },
  // Five tools hear the same recording.
  "voicetecx-benchmark": {
    from: "#16243f", to: "#2f5fa8",
    art: (
      <>
        {[0, 1, 2, 3, 4].map((r) => (
          <g key={r} fill={r === 0 ? "#cdbbff" : "#ffffff"} opacity={r === 0 ? 1 : 0.5}>
            {Array.from({ length: 24 }, (_, i) => {
              const h = 8 + Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6)) * 34
              return <rect key={i} x={106 + i * 18} y={(64 + r * 58 - h / 2).toFixed(1)} width="8" height={h.toFixed(1)} rx="4" />
            })}
          </g>
        ))}
      </>
    ),
  },
  // A wrong character in a place name, put right.
  "voicetecx-taiwan-names": {
    from: "#e9e0ff", to: "#cbb6ff",
    art: (
      <g fontFamily={CJK} fontWeight="700" fontSize="104" textAnchor="middle">
        <text x="176" y="216" fill="#7a6aa6">版橋</text>
        <path d="M70 180H282" stroke="#c0392b" strokeWidth="9" strokeLinecap="round" />
        <path d="M302 180H342M328 164l16 16-16 16" stroke="#3b2a78" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <text x="474" y="216" fill="#3b2a78">板橋</text>
      </g>
    ),
  },
}

export function ResearchCover({ id }: { id: string }) {
  const cover = ART[id]
  if (!cover) return null
  return (
    <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" className="block aspect-video w-full" aria-hidden="true">
      <defs>
        <linearGradient id={`rc-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor={cover.from} />
          <stop offset="1" stopColor={cover.to} />
        </linearGradient>
      </defs>
      <rect width="640" height="360" fill={`url(#rc-${id})`} />
      {cover.art}
    </svg>
  )
}
