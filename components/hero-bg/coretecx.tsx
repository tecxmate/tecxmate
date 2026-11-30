"use client"

import { useLanguage } from "@/components/language-provider"
import { Flow } from "@/components/hero-bg/flow"

/**
 * Home hero background for CoreTecx (Niko, 2026-11-30: a picture of the whole AI system, not DataTecx's office; the
 * old picture is kept in components/hero-bg/datatecx.tsx). Inside the company's wall: the staff's computers (clients)
 * on the internal network, a switch, and the CoreTecx server with its three parts, the AI model, memory and data
 * (DataTecx) and voice (VoiceTecx). A shield with a padlock sits on the server's right side, and the cloud stays
 * outside the wall, struck through: nothing leaves. Requests run from the computers through the switch to the server
 * and answers come back, as small pills moved by transform (components/hero-bg/flow.tsx), so the scene stays cheap to
 * draw. Only what CoreTecx is made of is shown; no numbers.
 */

type Rect = [number, number, number, number]
type Layout = {
  w: number
  h: number
  wall: Rect
  clientX: number
  clientYs: number[]
  clientK: number
  bus: Rect
  rack: Rect
  shield: [number, number, number]
  cloud: [number, number, number]
  font: number
}

// phones and portrait tablets: the whole system at full width; from 1024 px: on the right, the left quiet under the text
const PHONE: Layout = {
  w: 840, h: 780, wall: [30, 80, 780, 660], clientX: 110, clientYs: [190, 320, 450, 580], clientK: 0.95,
  bus: [228, 170, 26, 440], rack: [330, 140, 280, 520], shield: [676, 400, 1.25], cloud: [748, 42, 0.8], font: 26,
}
const WIDE: Layout = {
  w: 1600, h: 880, wall: [660, 96, 780, 688], clientX: 760, clientYs: [205, 340, 475, 610], clientK: 1,
  bus: [900, 170, 28, 480], rack: [1010, 150, 270, 540], shield: [1345, 420, 1.2], cloud: [1490, 64, 1], font: 20,
}

const LABELS = {
  en: { ai: "AI model", memory: "Memory", voice: "Voice" },
  zh: { ai: "AI 模型", memory: "記憶與資料", voice: "語音" },
}

const fade = (s: number) => ({ animationDelay: `${s}s` })

// a staff computer: laptops and desktops in turn
function Client({ x, y, k, laptop }: { x: number; y: number; k: number; laptop: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <rect x={-44} y={-30} width={88} height={54} rx={7} className="hbg-solid" />
      <rect x={-44} y={-30} width={88} height={54} rx={7} className="hbg-shape" />
      {laptop ? (
        <path d="M-54,30 H54 L47,38 H-47 Z" className="hbg-shape" />
      ) : (
        <path d="M0,24 V36 M-16,36 H16" className="hbg-line-strong" />
      )}
    </g>
  )
}

// the AI model: a chip with a small network inside, in purple
function Chip() {
  const pins = [-14, 0, 14]
  return (
    <g className="hbg-ct-ai">
      <rect x={-26} y={-26} width={52} height={52} rx={7} />
      {pins.map((p) => (
        <path key={p} d={`M${p},-26 V-35 M${p},26 V35 M-26,${p} H-35 M26,${p} H35`} />
      ))}
      <path d="M-10,9 L10,9 L0,-10 Z" />
      <circle cx={-10} cy={9} r={4} className="hbg-ct-node" />
      <circle cx={10} cy={9} r={4} className="hbg-ct-node" />
      <circle cx={0} cy={-10} r={4} className="hbg-ct-node" />
    </g>
  )
}

// memory and data: a database
function Database() {
  return (
    <g className="hbg-ct-icon">
      <ellipse cx={0} cy={-20} rx={26} ry={8} />
      <path d="M-26,-20 V20 A26,8 0 0 0 26,20 V-20 M-26,0 A26,8 0 0 0 26,0" />
    </g>
  )
}

// voice: a waveform
function Wave() {
  const hs = [10, 22, 36, 18, 30, 14, 8]
  return (
    <g className="hbg-ct-icon">
      {hs.map((h, i) => (
        <path key={i} d={`M${-24 + i * 8},${-h / 2} V${h / 2}`} />
      ))}
    </g>
  )
}

function System({ l, fit, className, lang }: { l: Layout; fit: string; className: string; lang: "en" | "zh" }) {
  const L = LABELS[lang]
  const [wx, wy, ww, wh] = l.wall
  const [bx, by, bw, bh] = l.bus
  const [rx, ry, rw, rh] = l.rack
  const pad = 16
  const mh = (rh - pad * 4) / 3
  const modules = [
    { icon: <Chip />, label: L.ai },
    { icon: <Database />, label: L.memory },
    { icon: <Wave />, label: L.voice },
  ].map((m, i) => ({ ...m, y: ry + pad + i * (mh + pad) }))
  const mx = rx + pad
  const mw = rw - pad * 2
  const clientRight = l.clientX + 44 * l.clientK
  const [sx, sy, sk] = l.shield
  const [cx, cy, ck] = l.cloud
  return (
    <svg className={className} viewBox={`0 0 ${l.w} ${l.h}`} preserveAspectRatio={fit} aria-hidden="true">
      {/* the company's wall: everything runs inside it */}
      <rect x={wx} y={wy} width={ww} height={wh} rx={22} className="hbg-frame hbg-fade-in" />

      {/* the cloud, outside and struck through */}
      <g transform={`translate(${cx} ${cy}) scale(${ck})`} className="hbg-fade-in" style={fade(1.7)}>
        <path d="M-40,12 C-62,12 -62,-16 -38,-16 C-36,-38 -4,-42 4,-22 C12,-34 38,-30 38,-10 C58,-10 58,12 38,12 Z" className="hbg-ct-cloud" />
        <path d="M-46,-32 L46,24" className="hbg-ct-strike" />
      </g>

      {/* the internal network: computers to the switch, the switch to each part of the server */}
      {l.clientYs.map((y) => (
        <line key={`c${y}`} x1={clientRight} y1={y} x2={bx} y2={y} className="hbg-line" />
      ))}
      {modules.map((m) => (
        <line key={`r${m.y}`} x1={bx + bw} y1={m.y + mh / 2} x2={rx} y2={m.y + mh / 2} className="hbg-line" />
      ))}
      {/* requests in, answers back */}
      {l.clientYs.map((y, i) => (
        <g key={`f${y}`}>
          <Flow d={`M${clientRight},${y} L${bx},${y}`} delay={1.8 + i * 0.5} duration={1.6} />
          <Flow d={`M${bx},${y} L${clientRight},${y}`} delay={2.6 + i * 0.5} duration={1.6} />
        </g>
      ))}
      {modules.map((m, i) => (
        <Flow key={`g${m.y}`} d={`M${bx + bw},${m.y + mh / 2} L${rx},${m.y + mh / 2}`} delay={2.1 + i * 0.4} duration={1.1} />
      ))}

      {/* the staff's computers */}
      {l.clientYs.map((y, i) => (
        <g key={`d${y}`} className="hbg-fade-in" style={fade(0.2 + i * 0.12)}>
          <Client x={l.clientX} y={y} k={l.clientK} laptop={i % 2 === 0} />
        </g>
      ))}

      {/* the switch, a port light where each computer plugs in */}
      <g className="hbg-fade-in" style={fade(0.75)}>
        <rect x={bx} y={by} width={bw} height={bh} rx={bw / 2} className="hbg-solid" />
        <rect x={bx} y={by} width={bw} height={bh} rx={bw / 2} className="hbg-shape" />
        {l.clientYs.map((y, i) => (
          <circle key={y} cx={bx + bw / 2} cy={y} r={5} className="hbg-led" style={{ animationDelay: `${(i * 0.35).toFixed(2)}s` }} />
        ))}
      </g>

      {/* the CoreTecx server and its three parts */}
      <g className="hbg-fade-in" style={fade(0.95)}>
        <rect x={rx} y={ry} width={rw} height={rh} rx={14} className="hbg-solid" />
        <rect x={rx} y={ry} width={rw} height={rh} rx={14} className="hbg-shape hbg-accent-stroke" />
      </g>
      {modules.map((m, i) => (
        <g key={m.label} className="hbg-fade-in" style={fade(1.1 + i * 0.15)}>
          <rect x={mx} y={m.y} width={mw} height={mh} rx={10} className="hbg-ct-module" />
          <g transform={`translate(${mx + 56} ${m.y + mh / 2})`}>{m.icon}</g>
          <text x={mx + 104} y={m.y + mh / 2 + l.font * 0.36} className="hbg-ct-label" style={{ fontSize: l.font }}>
            {m.label}
          </text>
          <circle cx={mx + mw - 18} cy={m.y + 18} r={5} className="hbg-led" style={{ animationDelay: `${(0.4 + i * 0.5).toFixed(1)}s` }} />
        </g>
      ))}

      {/* security: a shield with a padlock on the server's right side; the shackle closes once */}
      <g transform={`translate(${sx} ${sy}) scale(${sk})`}>
        <g className="hbg-fade-in" style={fade(1.5)}>
          <path d="M0,-38 L30,-27 V0 C30,22 16,34 0,42 C-16,34 -30,22 -30,0 V-27 Z" className="hbg-solid" />
          <path d="M0,-38 L30,-27 V0 C30,22 16,34 0,42 C-16,34 -30,22 -30,0 V-27 Z" className="hbg-ct-shield" />
          <g className="hbg-lock">
            <g className="hbg-lock-shackle" style={{ animationDelay: "1.9s" }}>
              <path d="M-6,-3 V-8 a6,6 0 0 1 12,0 V-3" />
            </g>
            <rect x={-10} y={-3} width={20} height={16} rx={4} />
            <line x1={0} y1={3} x2={0} y2={7} />
          </g>
        </g>
      </g>
    </svg>
  )
}

export default function CoreTecxBg() {
  const { language } = useLanguage()
  const lang = language === "zh" ? "zh" : "en"
  return (
    <>
      {/* phones and portrait tablets (under 1024 px): the tall arrangement fits their frame */}
      <System l={PHONE} fit="xMidYMin meet" className="hbg-svg lg:hidden" lang={lang} />
      {/* wider screens, anchored right: a narrower one crops the quiet left, never the system */}
      <System l={WIDE} fit="xMaxYMid slice" className="hbg-svg hidden lg:block" lang={lang} />
    </>
  )
}
