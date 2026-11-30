"use client"

import type { ReactNode } from "react"
import { Flow } from "@/components/hero-bg/flow"

/**
 * Home hero background for CoreTecx: the whole AI system inside the company's wall, from what goes in to what comes
 * out (Niko, 2026-11-30). The old office picture is kept in components/hero-bg/datatecx.tsx.
 *
 * In: the team's documents, voice notes and meeting recordings. They run over the internal network (a switch) to the
 * CoreTecx server and its three parts: the AI model (a chip, purple), memory and data (a database: DataTecx) and voice
 * (a waveform: VoiceTecx). Out, through the security shield on the server's right side: text, an AI analysis and new
 * documents on the staff's screens. Everything stays inside the wall: a line towards the cloud is stopped at the wall,
 * and the cloud outside is struck through. No words (Niko, 2026-11-30: no text); the full frame on desktop.
 *
 * The data moving along the lines is the transform-moved pill (components/hero-bg/flow.tsx), so the scene paints
 * little. Parts fade in in order: inputs, network, server, its parts, shield, screens, then the stopped cloud.
 */

const fade = (s: number) => ({ animationDelay: `${s}s` })

// ---- icons, each drawn around (0, 0) ----

function Doc({ accent }: { accent?: boolean }) {
  return (
    <g className={accent ? "hbg-ct-ai" : "hbg-ct-icon"}>
      <path d="M-18,-24 H8 L18,-14 V24 H-18 Z M8,-24 V-14 H18" />
      <path d="M-10,-3 H10 M-10,5 H10 M-10,13 H3" />
    </g>
  )
}
function Mic() {
  return (
    <g className="hbg-ct-icon">
      <rect x={-8} y={-26} width={16} height={28} rx={8} />
      <path d="M-16,-4 A16,16 0 0 0 16,-4 M0,12 V22 M-9,22 H9" />
    </g>
  )
}
// a meeting being recorded: three people and a recording light
function Meeting() {
  return (
    <g>
      <g className="hbg-ct-icon">
        <circle cx={-17} cy={-6} r={6} />
        <circle cx={0} cy={-11} r={6} />
        <circle cx={17} cy={-6} r={6} />
        <path d="M-28,14 A11,11 0 0 1 -6,14 M-11,9 A11,11 0 0 1 11,9 M6,14 A11,11 0 0 1 28,14" />
      </g>
      <circle cx={22} cy={-26} r={4.5} className="hbg-led" />
    </g>
  )
}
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
function Database() {
  return (
    <g className="hbg-ct-icon">
      <ellipse cx={0} cy={-20} rx={26} ry={8} />
      <path d="M-26,-20 V20 A26,8 0 0 0 26,20 V-20 M-26,0 A26,8 0 0 0 26,0" />
    </g>
  )
}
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
function Shield() {
  const d = "M0,-38 L30,-27 V0 C30,22 16,34 0,42 C-16,34 -30,22 -30,0 V-27 Z"
  return (
    <>
      <path d={d} className="hbg-solid" />
      <path d={d} className="hbg-ct-shield" />
      <g className="hbg-lock">
        <g className="hbg-lock-shackle" style={{ animationDelay: "1.9s" }}>
          <path d="M-6,-3 V-8 a6,6 0 0 1 12,0 V-3" />
        </g>
        <rect x={-10} y={-3} width={20} height={16} rx={4} />
        <line x1={0} y1={3} x2={0} y2={7} />
      </g>
    </>
  )
}
function Cloud() {
  return (
    <>
      <path d="M-40,12 C-62,12 -62,-16 -38,-16 C-36,-38 -4,-42 4,-22 C12,-34 38,-30 38,-10 C58,-10 58,12 38,12 Z" className="hbg-ct-cloud" />
      <path d="M-46,-32 L46,24" className="hbg-ct-strike" />
    </>
  )
}
// an × where the way out meets the wall
function Stop() {
  return (
    <>
      <circle r={13} className="hbg-solid" />
      <path d="M-7,-7 L7,7 M7,-7 L-7,7" className="hbg-ct-strike" />
    </>
  )
}

// a card holding one input
function Card({ x, y, children }: { x: number; y: number; children: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-55} y={-42} width={110} height={84} rx={12} className="hbg-solid" />
      <rect x={-55} y={-42} width={110} height={84} rx={12} className="hbg-shape" />
      {children}
    </g>
  )
}

// a staff screen showing one output: text, an AI analysis or a new document
function Screen({ x, y, kind }: { x: number; y: number; kind: "text" | "analysis" | "doc" }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-75} y={-50} width={150} height={96} rx={10} className="hbg-solid" />
      <rect x={-75} y={-50} width={150} height={96} rx={10} className="hbg-shape" />
      <path d="M0,46 V58 M-22,58 H22" className="hbg-line-strong" />
      {kind === "text" && <path d="M-50,-26 H44 M-50,-10 H34 M-50,6 H44 M-50,22 H14" className="hbg-ct-text" />}
      {kind === "analysis" && (
        <>
          <path d="M-50,30 H50" className="hbg-ct-text" />
          <rect x={-42} y={4} width={18} height={22} rx={3} className="hbg-ct-bar" />
          <rect x={-16} y={-10} width={18} height={36} rx={3} className="hbg-ct-bar" />
          <rect x={10} y={-24} width={18} height={50} rx={3} className="hbg-ct-bar hbg-ct-bar-accent" />
          <path d="M40,-34 L42.5,-26.5 L50,-24 L42.5,-21.5 L40,-14 L37.5,-21.5 L30,-24 L37.5,-26.5 Z" className="hbg-ct-spark" />
        </>
      )}
      {kind === "doc" && (
        <g transform="translate(-4 -2) scale(1.1)">
          <Doc accent />
          <path d="M28,-22 V-8 M21,-15 H35" className="hbg-ct-plus" />
        </g>
      )}
    </g>
  )
}

// a server part: a slot with its icon and a status light
function Module({ x, y, w, h, k, icon, led }: { x: number; y: number; w: number; h: number; k: number; icon: ReactNode; led: number }) {
  return (
    <>
      <rect x={x} y={y} width={w} height={h} rx={10} className="hbg-ct-module" />
      <g transform={`translate(${x + w / 2} ${y + h / 2}) scale(${k})`}>{icon}</g>
      <circle cx={x + w - 16} cy={y + 16} r={5} className="hbg-led" style={{ animationDelay: `${led}s` }} />
    </>
  )
}

const PARTS = [<Chip key="ai" />, <Database key="db" />, <Wave key="wave" />]
const INPUTS = [<Doc key="d" />, <Mic key="m" />, <Meeting key="r" />]
const OUTPUTS = ["text", "analysis", "doc"] as const

// ---- wider screens (1280 px and up): left to right, filling the frame ----
function Wide() {
  const wall = { x: 70, y: 60, w: 1290, h: 740 }
  const inX = 210
  const inY = [180, 320, 460]
  const bus = { x: 395, y: 150, w: 28, h: 520 }
  const rack = { x: 520, y: 120, w: 300, h: 580 }
  const pad = 16
  const mh = (rack.h - pad * 4) / 3
  const mods = [0, 1, 2].map((i) => rack.y + pad + i * (mh + pad))
  const sh = { x: 885, y: rack.y + rack.h / 2 }
  const fan = 1000 // the way out splits to the screens here
  const outX = 1150
  const outY = [210, 410, 610]
  const wallR = wall.x + wall.w
  return (
    <svg className="hbg-svg hidden xl:block" viewBox="0 0 1600 880" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect x={wall.x} y={wall.y} width={wall.w} height={wall.h} rx={24} className="hbg-frame hbg-fade-in" />

      {/* lines first, the boxes go over them */}
      {inY.map((y) => <line key={`i${y}`} x1={inX + 55} y1={y} x2={bus.x} y2={y} className="hbg-line" />)}
      {mods.map((y) => <line key={`m${y}`} x1={bus.x + bus.w} y1={y + mh / 2} x2={rack.x} y2={y + mh / 2} className="hbg-line" />)}
      <path d={`M${rack.x + rack.w},${sh.y} H${fan} M${fan},${outY[0]} V${outY[2]}`} className="hbg-line" />
      {outY.map((y) => <line key={`o${y}`} x1={fan} y1={y} x2={outX - 75} y2={y} className="hbg-line" />)}
      <line x1={outX + 75} y1={outY[1]} x2={wallR} y2={outY[1]} className="hbg-ct-out" />

      {/* in, through the network, into the server; out through the shield to the screens */}
      {inY.map((y, i) => <Flow key={`fi${y}`} d={`M${inX + 55},${y} L${bus.x},${y}`} delay={1.6 + i * 0.45} duration={1.4} />)}
      {mods.map((y, i) => <Flow key={`fm${y}`} d={`M${bus.x + bus.w},${y + mh / 2} L${rack.x},${y + mh / 2}`} delay={2.2 + i * 0.4} duration={1} />)}
      {outY.map((y, i) => (
        <Flow key={`fo${y}`} d={`M${sh.x + 50},${sh.y} L${fan},${sh.y} L${fan},${y} L${outX - 75},${y}`} delay={2.8 + i * 0.5} duration={1.8} />
      ))}

      {INPUTS.map((icon, i) => (
        <g key={i} className="hbg-fade-in" style={fade(0.15 + i * 0.12)}>
          <Card x={inX} y={inY[i]}>{icon}</Card>
        </g>
      ))}

      <g className="hbg-fade-in" style={fade(0.6)}>
        <rect x={bus.x} y={bus.y} width={bus.w} height={bus.h} rx={bus.w / 2} className="hbg-solid" />
        <rect x={bus.x} y={bus.y} width={bus.w} height={bus.h} rx={bus.w / 2} className="hbg-shape" />
        {[...inY, ...mods.map((y) => y + mh / 2)].map((y, i) => (
          <circle key={i} cx={bus.x + bus.w / 2} cy={y} r={5} className="hbg-led" style={{ animationDelay: `${(i * 0.3).toFixed(1)}s` }} />
        ))}
      </g>

      <g className="hbg-fade-in" style={fade(0.85)}>
        <rect x={rack.x} y={rack.y} width={rack.w} height={rack.h} rx={14} className="hbg-solid" />
        <rect x={rack.x} y={rack.y} width={rack.w} height={rack.h} rx={14} className="hbg-shape hbg-accent-stroke" />
      </g>
      {mods.map((y, i) => (
        <g key={y} className="hbg-fade-in" style={fade(1 + i * 0.15)}>
          <Module x={rack.x + pad} y={y} w={rack.w - pad * 2} h={mh} k={1.55} icon={PARTS[i]} led={0.4 + i * 0.5} />
        </g>
      ))}

      <g transform={`translate(${sh.x} ${sh.y}) scale(1.6)`}>
        <g className="hbg-fade-in" style={fade(1.45)}><Shield /></g>
      </g>

      {OUTPUTS.map((kind, i) => (
        <g key={kind} className="hbg-fade-in" style={fade(1.6 + i * 0.15)}>
          <Screen x={outX} y={outY[i]} kind={kind} />
        </g>
      ))}

      {/* nothing leaves: the way out stops at the wall, the cloud stays outside */}
      <g className="hbg-fade-in" style={fade(2.1)}>
        <g transform={`translate(${wallR} ${outY[1]})`}><Stop /></g>
        <g transform={`translate(${wallR + 120} ${outY[1]}) scale(1.1)`}><Cloud /></g>
      </g>
    </svg>
  )
}

// ---- phones and tablets (under 1280 px): top to bottom ----
function Tall() {
  const wall = { x: 24, y: 70, w: 792, h: 700 }
  const inX = [200, 420, 640]
  const inY = 150
  const bus = { x: 120, y: 224, w: 600, h: 24 }
  const rack = { x: 120, y: 290, w: 600, h: 190 }
  const pad = 14
  const mw = (rack.w - pad * 4) / 3
  const mods = [0, 1, 2].map((i) => rack.x + pad + i * (mw + pad))
  const sh = { x: rack.x + rack.w + 46, y: rack.y + rack.h / 2 } // on the server's right side, as on desktop
  const fan = 560 // the way out splits to the screens here
  const outX = [200, 420, 640]
  const outY = 668
  const exitX = sh.x // the way out runs up from the shield and stops at the wall
  return (
    <svg className="hbg-svg xl:hidden" viewBox="0 0 840 790" preserveAspectRatio="xMidYMin meet" aria-hidden="true">
      <rect x={wall.x} y={wall.y} width={wall.w} height={wall.h} rx={22} className="hbg-frame hbg-fade-in" />

      {inX.map((x) => <line key={`i${x}`} x1={x} y1={inY + 42} x2={x} y2={bus.y} className="hbg-line" />)}
      {mods.map((x) => <line key={`m${x}`} x1={x + mw / 2} y1={bus.y + bus.h} x2={x + mw / 2} y2={rack.y} className="hbg-line" />)}
      <path d={`M${sh.x},${sh.y + 40} V${fan} M${outX[0]},${fan} H${sh.x}`} className="hbg-line" />
      {outX.map((x) => <line key={`o${x}`} x1={x} y1={fan} x2={x} y2={outY - 50} className="hbg-line" />)}
      <line x1={exitX} y1={wall.y} x2={exitX} y2={sh.y - 40} className="hbg-ct-out" />

      {inX.map((x, i) => <Flow key={`fi${x}`} d={`M${x},${inY + 42} L${x},${bus.y}`} delay={1.6 + i * 0.45} duration={1} />)}
      {mods.map((x, i) => <Flow key={`fm${x}`} d={`M${x + mw / 2},${bus.y + bus.h} L${x + mw / 2},${rack.y}`} delay={2.2 + i * 0.4} duration={0.8} />)}
      {outX.map((x, i) => (
        <Flow key={`fo${x}`} d={`M${sh.x},${sh.y + 40} L${sh.x},${fan} L${x},${fan} L${x},${outY - 50}`} delay={2.8 + i * 0.5} duration={1.6} />
      ))}

      {INPUTS.map((icon, i) => (
        <g key={i} className="hbg-fade-in" style={fade(0.15 + i * 0.12)}>
          <Card x={inX[i]} y={inY}>{icon}</Card>
        </g>
      ))}

      <g className="hbg-fade-in" style={fade(0.6)}>
        <rect x={bus.x} y={bus.y} width={bus.w} height={bus.h} rx={bus.h / 2} className="hbg-solid" />
        <rect x={bus.x} y={bus.y} width={bus.w} height={bus.h} rx={bus.h / 2} className="hbg-shape" />
        {[...inX, ...mods.map((x) => x + mw / 2)].map((x, i) => (
          <circle key={i} cx={x} cy={bus.y + bus.h / 2} r={5} className="hbg-led" style={{ animationDelay: `${(i * 0.3).toFixed(1)}s` }} />
        ))}
      </g>

      <g className="hbg-fade-in" style={fade(0.85)}>
        <rect x={rack.x} y={rack.y} width={rack.w} height={rack.h} rx={14} className="hbg-solid" />
        <rect x={rack.x} y={rack.y} width={rack.w} height={rack.h} rx={14} className="hbg-shape hbg-accent-stroke" />
      </g>
      {mods.map((x, i) => (
        <g key={x} className="hbg-fade-in" style={fade(1 + i * 0.15)}>
          <Module x={x} y={rack.y + pad} w={mw} h={rack.h - pad * 2} k={1.45} icon={PARTS[i]} led={0.4 + i * 0.5} />
        </g>
      ))}

      <g transform={`translate(${sh.x} ${sh.y}) scale(1.05)`}>
        <g className="hbg-fade-in" style={fade(1.45)}><Shield /></g>
      </g>

      {OUTPUTS.map((kind, i) => (
        <g key={kind} className="hbg-fade-in" style={fade(1.6 + i * 0.15)}>
          <Screen x={outX[i]} y={outY} kind={kind} />
        </g>
      ))}

      <g className="hbg-fade-in" style={fade(2.1)}>
        <g transform={`translate(${exitX} ${wall.y})`}><Stop /></g>
        <g transform={`translate(${exitX} ${wall.y - 38}) scale(0.7)`}><Cloud /></g>
      </g>
    </svg>
  )
}

export default function CoreTecxBg() {
  return (
    <>
      <Tall />
      <Wide />
    </>
  )
}
