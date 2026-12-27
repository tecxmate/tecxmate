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

export type PairRow = { name: ReactNode; ours?: boolean; accuracy: string; size: string; with: number; without?: number }

/**
 * One scale from 0 to 100 for each system: a full dot with the prompt, a hollow one without it, and the line between
 * them is what the prompt adds. The scores stand beside it, the smaller one without the prompt.
 */
export function PairChart({ rows, labels }: { rows: PairRow[]; labels: { scale: Bi; short: Bi; full: Bi; hollow: Bi; accuracy: Bi; size: Bi } }) {
  const zh = useLanguage().language === "zh"
  const b = (v: Bi) => (zh ? v.zh : v.en)
  const grid = "grid grid-cols-[minmax(0,1fr)_2.5rem_3.75rem_3.5rem] gap-x-2 sm:grid-cols-[13rem_minmax(0,1fr)_3rem_4.5rem_4rem] sm:gap-x-3"
  const dot = "absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[2.5px]"
  const ticks = [0, 25, 50, 75, 100]
  return (
    <div>
      <p className="flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-muted-foreground" aria-hidden="true">
        <span className="inline-flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-current" />{b(labels.full)}</span>
        <span className="inline-flex items-center gap-2"><span className="h-3 w-3 rounded-full border-[2.5px] border-current" />{b(labels.hollow)}</span>
      </p>
      <div className={`${grid} mt-5 items-end border-b border-border pb-2 text-[13px] font-semibold text-foreground`}>
        <span className="max-sm:hidden" aria-hidden="true" />
        <span>{b(labels.scale)}</span>
        <span className="text-right">{b(labels.short)}</span>
        <span className="text-right">{b(labels.accuracy)}</span>
        <span className="text-right">{b(labels.size)}</span>
      </div>
      <ul>
        {rows.map((r, i) => {
          const color = r.ours ? OURS : "var(--chart-rest-dot)"
          const say = `${labels.full[zh ? "zh" : "en"]}: ${r.with}${r.without === undefined ? "" : `, ${labels.hollow[zh ? "zh" : "en"]}: ${r.without}`}`
          return (
            <li key={i} className={`${grid} items-center border-b border-border py-2.5 text-[13px] leading-5 ${r.ours ? "bg-primary/[0.07] font-semibold text-foreground" : "text-foreground/85"}`}>
              <span className="max-sm:col-span-4 sm:pl-2">{r.name}</span>
              <span className="relative mx-2 block h-9 sm:h-7" role="img" aria-label={say}>
                {ticks.map((t) => <span key={t} className="absolute inset-y-0 w-px bg-border" style={{ left: `${t}%` }} />)}
                {r.without !== undefined && (
                  <span className="absolute top-1/2 h-[2.5px] -translate-y-1/2" style={{ left: `${Math.min(r.with, r.without)}%`, width: `${Math.abs(r.with - r.without)}%`, background: color, opacity: 0.45 }} />
                )}
                {r.without !== undefined && <span className={`${dot} bg-card`} style={{ left: `${r.without}%`, borderColor: color }} />}
                <span className={dot} style={{ left: `${r.with}%`, borderColor: color, background: color }} />
              </span>
              <span className="text-right leading-4 tabular-nums">
                {r.with.toFixed(1)}
                {r.without !== undefined && <span className="block text-xs font-normal text-muted-foreground">{r.without.toFixed(r.without < 20 ? 0 : 1)}</span>}
              </span>
              <span className="text-right tabular-nums">{r.accuracy}</span>
              <span className="whitespace-nowrap text-right tabular-nums">{r.size}</span>
            </li>
          )
        })}
      </ul>
      <div className={`${grid} mt-1 text-xs text-muted-foreground`} aria-hidden="true">
        <span className="max-sm:hidden" />
        <span className="relative mx-2 block h-4">{ticks.map((t) => <span key={t} className="absolute -translate-x-1/2 tabular-nums" style={{ left: `${t}%` }}>{t}</span>)}</span>
      </div>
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
