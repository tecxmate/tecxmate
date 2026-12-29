import { Flow } from "@/components/hero-bg/flow"
import { Box, Card, Check, Part, Screen } from "@/components/hero-bg/kit"

/**
 * The picture of /services, from the same parts as the product scenes: the systems a company already has (a database, a
 * spreadsheet, a chat) are connected in the middle, and the staff get an answer, a report and an app. No words.
 */
const Database = () => <g className="hbg-ct-icon"><ellipse cx={0} cy={-18} rx={24} ry={8} /><path d="M-24,-18 V18 A24,8 0 0 0 24,18 V-18 M-24,0 A24,8 0 0 0 24,0" /></g>
const Sheet = () => <g className="hbg-ct-icon"><path d="M-28,-22 H28 V22 H-28 Z M-28,-8 H28 M-28,7 H28 M-8,-22 V22" /></g>
const Chat = () => <g className="hbg-ct-icon"><path d="M-28,-20 H28 V12 H-6 L-18,24 V12 H-28 Z M-14,-4 H-13 M0,-4 H1 M14,-4 H15" /></g>

function Core() {
  return (
    <>
      <Box x={-78} y={-78} w={156} h={156} r={16} accent />
      <g className="hbg-ct-ai" transform="scale(1.5)">
        <path d="M0,-24 L21,-12 V12 L0,24 L-21,12 V-12 Z M0,-24 V0 M21,12 L0,0 L-21,12" />
        <circle r={6} className="hbg-ct-node" />
      </g>
    </>
  )
}
const Answer = () => <><path d="M-50,-26 H12 M-50,-10 H-6" className="hbg-ct-text" /><path d="M-24,8 H50 M-24,24 H28" className="hbg-ct-plus" /></>
const Report = () => <><path d="M-50,30 H50" className="hbg-ct-text" /><rect x={-42} y={4} width={18} height={22} rx={3} className="hbg-ct-bar" /><rect x={-9} y={-10} width={18} height={36} rx={3} className="hbg-ct-bar" /><rect x={24} y={-26} width={18} height={52} rx={3} className="hbg-ct-bar hbg-ct-bar-accent" /></>
const Phone = () => <><Box x={-34} y={-62} w={68} h={124} r={14} /><path d="M-18,-34 H18 M-18,-16 H18 M-18,2 H4" className="hbg-ct-text" /><rect x={-18} y={24} width={36} height={16} rx={8} className="hbg-led-still" /></>

export function ServicesScene() {
  const y = [110, 280, 450]
  const core = { x: 380, y: 280 }
  return (
    <svg className="block h-auto w-full" viewBox="0 0 760 560" aria-hidden="true">
      <path d={`M135,${y[0]} H215 V${y[2]} H135 M135,${y[1]} H302 M458,${y[1]} H545 M545,${y[0]} H565 M545,${y[2]} H606 M545,${y[0]} V${y[2]} M545,${y[1]} H565`} className="hbg-line" />
      {y.map((v, i) => <Flow box={[760, 560]} key={v} d={`M135,${v} L215,${v} L215,${core.y} L302,${core.y}`} delay={1.2 + i * 0.6} duration={1.8} />)}
      {y.map((v, i) => <Flow box={[760, 560]} key={`o${v}`} d={`M458,${core.y} L545,${core.y} L545,${v} L${i === 2 ? 606 : 565},${v}`} delay={2.2 + i * 0.6} duration={1.8} />)}
      {[<Database key="d" />, <Sheet key="s" />, <Chat key="c" />].map((icon, i) => <Part key={i} at={0.1 + i * 0.12} x={80} y={y[i]}><Card>{icon}</Card></Part>)}
      <Part at={0.6} x={core.x} y={core.y}><Core /></Part>
      <Part at={0.9} x={640} y={y[0]}><Screen><Answer /></Screen></Part>
      <Part at={1.05} x={640} y={y[1]}><Screen><Report /></Screen></Part>
      <Part at={1.2} x={640} y={y[2] + 6}><Phone /></Part>
      <Check at={2} x={715} y={y[0] - 50} />
      <Check at={2.3} x={715} y={y[1] - 50} />
      <Check at={2.6} x={674} y={y[2] - 56} />
    </svg>
  )
}
