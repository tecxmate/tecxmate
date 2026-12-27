"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { useLanguage } from "@/components/language-provider"
import type { Bi } from "@/lib/research"

/**
 * The charts of a research page, drawn by the page itself (Niko, 2026-12-28: pictures of charts are "not sharp on all
 * screen"): sharp on every screen, in both languages and both themes, and readable on a phone. Never a picture of a
 * chart. The words are always text; a colour only marks a line or a bar, with its name beside it.
 */
const OURS = "#8c52ff"
/** Checked together for colour-blind readers on white and on the dark ground. */
export const SERIES = { violet: OURS, orange: "#c2540a", cyan: "#0a8fa8", grey: "#8a8a90" }

/** The frame of a chart: its title, what is measured, the drawing, and the note under it. */
export function ChartFigure({ title, sub, note, children }: { title: ReactNode; sub?: ReactNode; note: ReactNode; children: ReactNode }) {
  return (
    <figure className="mx-auto mt-10 max-w-4xl max-sm:-mx-4">
      <div className="border border-border bg-card px-4 py-6 max-sm:border-x-0 sm:p-7">
        <p className="text-lg font-semibold leading-snug text-foreground [text-wrap:balance]">{title}</p>
        {sub && <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{sub}</p>}
        <div className="mt-6">{children}</div>
      </div>
      <figcaption className="mt-3 text-sm leading-relaxed text-muted-foreground max-sm:px-4">{note}</figcaption>
    </figure>
  )
}

export type BarPanel = { title: ReactNode; better: "lower" | "higher"; max: number; digits: number; rows: { name: ReactNode; value: number; mark?: string; ours?: boolean }[] }

/** Several small bar charts of the same systems, one for each test. Every bar has its number. */
export function BarPanels({ panels }: { panels: BarPanel[] }) {
  const zh = useLanguage().language === "zh"
  return (
    <div className="grid gap-x-10 gap-y-9 sm:grid-cols-2">
      {panels.map((p, i) => (
        <div key={i}>
          <p className="flex items-baseline justify-between gap-3 text-[15px] font-semibold text-foreground">
            {p.title}
            <span className="shrink-0 text-[13px] font-normal text-muted-foreground">
              {p.better === "lower" ? (zh ? "越低越好" : "lower is better") : zh ? "越高越好" : "higher is better"}
            </span>
          </p>
          <ul className="mt-3 space-y-1.5">
            {p.rows.map((r, k) => (
              <li key={k} className={`grid grid-cols-[9.75rem_minmax(0,1fr)_3rem] items-center gap-2 text-[13px] leading-5 ${r.ours ? "font-semibold text-foreground" : "text-muted-foreground"}`}>
                <span className="truncate">{r.name}</span>
                <span className="block h-3.5" aria-hidden="true">
                  <span className="block h-full rounded-r-[4px]" style={{ width: `${Math.max(0.8, (r.value / p.max) * 100)}%`, background: r.ours ? OURS : "var(--chart-rest)" }} />
                </span>
                <span className="text-right tabular-nums">{r.value.toFixed(p.digits)}{r.mark && ` ${r.mark}`}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}

export type Dot = {
  name: string
  x: number
  y: number
  /** The x that people read, when it is drawn with one more digit. */
  shown?: number
  /** Its circle's area: the size of the model files, in GB. */
  size: number
  /** The colour of the maker; two for a system of two makers. */
  color: string | [string, string]
  hollow?: boolean
  /** Its name on the chart: above it, beside it, or in a row in the free middle with a line up to it. `lift`: pixels up, off a grid line. */
  label?: { text: string; place: "above" | "left" | "right"; lift?: number; bold?: boolean } | { text: string; row: number; bold?: boolean }
}

/**
 * Every system as a circle: two measures and its size, as in the paper (Niko, 2026-12-28: "I want that graph"). As wide as
 * its place, so it can be read on a phone. The nearest circle to the mouse or finger tells its numbers.
 */
export function ScatterChart({ dots, x, y, label, legend, sizes, words }: {
  dots: Dot[]
  x: { min: number; max: number; ticks: number[]; title: string }
  y: { ticks: number[]; title: string }
  label: string
  legend: { name: string; color: string | [string, string] }[]
  sizes: number[]
  words: { full: string; hollow: string; size: string; x: string; y: string }
}) {
  const box = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(360)
  const [on, setOn] = useState<number | null>(null)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setW(Math.max(260, Math.round(e.contentRect.width))))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const wide = w > 560
  const H = wide ? 440 : 390, L = 32, R = wide ? 24 : 12, T = 30, B = 46
  const px = (v: number) => L + ((v - x.min) / (x.max - x.min)) * (w - L - R)
  const py = (v: number) => T + (1 - v / 100) * (H - T - B)
  const rad = (gb: number) => (wide ? 8.5 : 7.2) * Math.sqrt(gb)
  const read = (e: React.PointerEvent) => {
    const r = box.current!.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top
    const far = dots.map((d) => Math.hypot(px(d.x) - mx, py(d.y) - my)), best = far.indexOf(Math.min(...far))
    setOn(far[best] < 40 ? best : null)
  }
  const mark = (c: Dot["color"], cx: number, cy: number, r: number, hollow?: boolean) => {
    const half = (side: 0 | 1) => `M${cx} ${cy - r}A${r} ${r} 0 0 ${side} ${cx} ${cy + r}${hollow ? "" : "Z"}`
    if (typeof c === "string") return <circle cx={cx} cy={cy} r={r} fill={hollow ? "hsl(var(--card))" : c} stroke={hollow ? c : "hsl(var(--card))"} strokeWidth={hollow ? 2.5 : 1.5} />
    return hollow
      ? <><circle cx={cx} cy={cy} r={r} fill="hsl(var(--card))" /><path d={half(0)} fill="none" stroke={c[0]} strokeWidth="2.5" /><path d={half(1)} fill="none" stroke={c[1]} strokeWidth="2.5" /></>
      : <><circle cx={cx} cy={cy} r={r + 0.75} fill="hsl(var(--card))" /><path d={half(0)} fill={c[0]} /><path d={half(1)} fill={c[1]} /></>
  }
  const key = (c: Dot["color"], r: number, hollow?: boolean) => <svg width={2 * r + 4} height={2 * r + 4} className="shrink-0" aria-hidden="true">{mark(c, r + 2, r + 2, r, hollow)}</svg>
  const text = "text-[12px] sm:text-[13px]"
  // The names stand between the grid lines, never on one (Niko, 2026-12-28). No outline in the ground's colour around the
  // letters instead: Safari paints it letter by letter, over the letter before.
  const rows = [59.5, 42, 33.5]
  return (
    <div>
      <div ref={box} className="relative touch-pan-y" onPointerMove={read} onPointerDown={read} onPointerLeave={() => setOn(null)}>
        <svg viewBox={`0 0 ${w} ${H}`} className="block w-full" role="img" aria-label={label}>
          <text x={0} y={12} className={`fill-foreground font-semibold ${text}`}>{y.title}</text>
          {y.ticks.map((t) => (
            <g key={t}>
              <line x1={L} x2={w - R} y1={py(t)} y2={py(t)} className="stroke-border" strokeWidth="1" />
              <text x={L - 8} y={py(t) + 4} textAnchor="end" className={`fill-muted-foreground tabular-nums ${text}`}>{t}</text>
            </g>
          ))}
          {x.ticks.map((t) => <text key={t} x={px(t)} y={H - B + 20} textAnchor="middle" className={`fill-muted-foreground tabular-nums ${text}`}>{t}</text>)}
          <text x={w - R} y={H - 6} textAnchor="end" className={`fill-foreground font-semibold ${text}`}>{x.title}</text>
          {dots.map((d, i) => d.label && "row" in d.label && (
            <g key={i}>
              <polyline points={`${px(d.x)},${py(d.y)} ${px(d.x)},${py(rows[d.label.row])} ${px(d.x) - 8},${py(rows[d.label.row])}`} fill="none" className="stroke-muted-foreground" strokeWidth="1" />
              <text x={px(d.x) - 13} y={py(rows[d.label.row]) + 4} textAnchor="end" className={`fill-foreground ${d.label.bold ? "font-semibold" : ""} ${text}`}>{d.label.text}</text>
            </g>
          ))}
          {dots.map((d, i) => <g key={i} opacity={on === null || on === i ? 1 : 0.35}>{mark(d.color, px(d.x), py(d.y), rad(d.size), d.hollow)}</g>)}
          {dots.map((d, i) => d.label && "place" in d.label && (
            <text
              key={i}
              x={d.label.place === "above" ? px(d.x) : px(d.x) + (d.label.place === "left" ? -1 : 1) * (rad(d.size) + 7)}
              y={(d.label.place === "above" ? py(d.y) - rad(d.size) - 6 : py(d.y) + 4) - (d.label.lift ?? 0)}
              textAnchor={d.label.place === "above" ? "middle" : d.label.place === "left" ? "end" : "start"}
              className={`fill-foreground ${text}`}
            >
              {d.label.text}
            </text>
          ))}
        </svg>
        {on !== null && (
          <div
            className="pointer-events-none absolute z-10 whitespace-nowrap border border-border bg-background px-3 py-2 text-[13px] leading-5 text-muted-foreground shadow-md"
            style={{ top: Math.min(H - 130, py(dots[on].y) + 18), ...(px(dots[on].x) > w / 2 ? { right: Math.max(0, w - px(dots[on].x) - 40) } : { left: Math.max(0, px(dots[on].x) - 30) }) }}
          >
            <p className="font-semibold text-foreground">{dots[on].name}</p>
            <p><b className="font-semibold tabular-nums text-foreground">{dots[on].y}</b> {words.y}</p>
            <p><b className="font-semibold tabular-nums text-foreground">{(dots[on].shown ?? dots[on].x).toFixed(1)}%</b> {words.x}</p>
            <p><b className="font-semibold tabular-nums text-foreground">{dots[on].size} GB</b></p>
          </div>
        )}
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-foreground/85">
        {legend.map((g) => <span key={g.name} className="inline-flex items-center gap-1.5">{key(g.color, 5)}{g.name}</span>)}
      </div>
      <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">{key("#a3a3ab", 5)}{words.full}</span>
        <span className="inline-flex items-center gap-1.5">{key("#a3a3ab", 5, true)}{words.hollow}</span>
      </p>
      <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] text-muted-foreground">
        {words.size}
        {sizes.map((z) => <span key={z} className="inline-flex items-center gap-1.5">{key("#a3a3ab", rad(z) - 1, true)}{z} GB</span>)}
      </p>
    </div>
  )
}

export type Line = { name: string; /** For the box of values. */ short?: string; color: string; dashed?: boolean; points: [number, number][]; /** The index of the point that was kept. */ kept?: number }

/** A line chart, as wide as its place, so its words keep their size on a phone. A press or the mouse reads the values. */
export function LineChart({ title, lines, x, y, digits, refs = [], label }: {
  title: ReactNode
  lines: Line[]
  x: { min: number; max: number; ticks: [number, string][] }
  y: { min: number; max: number; ticks: number[] }
  digits: number
  /** Dashed level lines, each with its name. */
  refs?: { at: number; name: string; /** The name goes under its line. */ below?: boolean }[]
  label: string
}) {
  const box = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(360)
  const [at, setAt] = useState<number | null>(null)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setW(Math.max(240, Math.round(e.contentRect.width))))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const H = 210, L = 34, R = 14, T = 12, B = 26
  const px = (v: number) => L + ((v - x.min) / (x.max - x.min)) * (w - L - R)
  const py = (v: number) => T + (1 - (v - y.min) / (y.max - y.min)) * (H - T - B)
  const few = lines.every((l) => l.points.length < 6)
  const near = (l: Line, v: number) => l.points.reduce((a, p) => (Math.abs(p[0] - v) < Math.abs(a[0] - v) ? p : a))
  const read = (e: React.PointerEvent) => {
    const r = box.current!.getBoundingClientRect()
    const v = x.min + ((e.clientX - r.left - L) / (w - L - R)) * (x.max - x.min)
    const all = lines.flatMap((l) => l.points.map((p) => p[0]))
    setAt(all.reduce((a, p) => (Math.abs(p - v) < Math.abs(a - v) ? p : a)))
  }
  const shown = at === null ? [] : lines.map((l) => ({ l, p: near(l, at) })).filter(({ p }) => Math.abs(p[0] - at) < (few ? 0.01 : 0.03))
  return (
    <div>
      <p className="text-[15px] font-semibold text-foreground">{title}</p>
      <div ref={box} className="relative mt-2 touch-pan-y" onPointerMove={read} onPointerDown={read} onPointerLeave={() => setAt(null)}>
        <svg viewBox={`0 0 ${w} ${H}`} className="block w-full" role="img" aria-label={label}>
          {y.ticks.map((t) => (
            <g key={t}>
              <line x1={L} x2={w - R} y1={py(t)} y2={py(t)} className="stroke-border" strokeWidth="1" />
              <text x={L - 8} y={py(t) + 4} textAnchor="end" className="fill-muted-foreground text-[12px] tabular-nums">{t}</text>
            </g>
          ))}
          {x.ticks.map(([v, name], i) => (
            <text key={v} x={px(v)} y={H - 6} textAnchor={i === 0 ? "start" : i === x.ticks.length - 1 ? "end" : "middle"} className="fill-muted-foreground text-[12px]">{name}</text>
          ))}
          {refs.map((r) => (
            <g key={r.name}>
              <line x1={L} x2={w - R} y1={py(r.at)} y2={py(r.at)} className="stroke-muted-foreground" strokeWidth="1.5" strokeDasharray="6 4" />
              <text x={w - R} y={py(r.at) + (r.below ? 15 : -5)} textAnchor="end" className="fill-muted-foreground text-[12px]">{r.name}</text>
            </g>
          ))}
          {at !== null && <line x1={px(at)} x2={px(at)} y1={T} y2={H - B} className="stroke-muted-foreground" strokeWidth="1" />}
          {lines.map((l) => (
            <g key={l.name}>
              <polyline points={l.points.map(([a, c]) => `${px(a).toFixed(1)},${py(c).toFixed(1)}`).join(" ")} fill="none" stroke={l.color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" strokeDasharray={l.dashed ? "5 4" : undefined} />
              {few && l.points.map(([a, c], i) => (
                <circle key={i} cx={px(a)} cy={py(c)} r={l.kept === i ? 6 : 4} fill={l.kept === i ? "hsl(var(--card))" : l.color} stroke={l.kept === i ? l.color : "hsl(var(--card))"} strokeWidth={l.kept === i ? 2.5 : 1.5} />
              ))}
            </g>
          ))}
        </svg>
        {at !== null && shown.length > 0 && (
          <div className="pointer-events-none absolute top-0 z-10 whitespace-nowrap border border-border bg-background px-3 py-2 text-[13px] shadow-md" style={px(at) > w / 2 ? { right: w - px(at) + 10 } : { left: px(at) + 10 }}>
            {shown.map(({ l, p }) => (
              <p key={l.name} className="flex items-center gap-2 leading-6">
                <span className="w-3.5 border-t-2" style={{ borderColor: l.color, borderStyle: l.dashed ? "dashed" : "solid" }} />
                <span className="font-semibold tabular-nums text-foreground">{p[1].toFixed(digits)}</span>
                <span className="text-muted-foreground">{l.short ?? l.name}</span>
              </p>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

/** The names of the lines, once for all charts of a figure. */
export function LineLegend({ items, kept }: { items: { name: string; color: string; dashed?: boolean }[]; kept?: string }) {
  return (
    <ul className="mb-6 flex flex-wrap gap-x-5 gap-y-1.5 text-[13px] text-foreground/85">
      {items.map((x) => (
        <li key={x.name} className="inline-flex items-center gap-2">
          <span className="w-6 border-t-[2.5px]" style={{ borderColor: x.color, borderStyle: x.dashed ? "dashed" : "solid" }} aria-hidden="true" />{x.name}
        </li>
      ))}
      {kept && <li className="inline-flex items-center gap-2"><span className="h-3 w-3 rounded-full border-[2.5px] border-muted-foreground" aria-hidden="true" />{kept}</li>}
    </ul>
  )
}
