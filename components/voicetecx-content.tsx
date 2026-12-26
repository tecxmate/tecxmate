"use client"

import { ArrowDown } from "lucide-react"
import type { ReactNode } from "react"
import { phrases } from "@/components/voicetecx-hero"
import { useLanguage } from "@/components/language-provider"
import { StoryChapter } from "@/components/product-story-page"

type T = ReturnType<typeof useLanguage>["t"]
type Key = Parameters<T>[0]

// tecxmate/voicetecx eval/results-latency-apple.md and eval/results-apple-niko.md: the same 25 Taiwan Mandarin
// recordings (one speaker) through every system on one M5 MacBook Pro. MediaTek and OpenAI are the original models
// run with whisper.cpp; Apple's are macOS 26's on-device dictation and SpeechAnalyzer. No sound-alike pairs made from
// these recordings (not flattered). Bars start at 0. pending = a mode still being measured on the same recordings.
// The winner of each chart is highlighted, whoever it is (Niko, 2026-11-28): on speed that is Apple.
// acc: the row's character accuracy, shown beside a speed so fast never reads as same quality (the lead, 2026-11-28).
// Who made each part of a bar (Niko, 2026-12-06): MediaTek orange, OpenAI black, tecxmate purple, Apple grey.
// `parts` are cumulative end values, left to right; without them the bar is one colour by `by`.
type Maker = "mtk" | "oai" | "tecx" | "apple"
const MAKER_BG: Record<Maker, string> = {
  mtk: "bg-[#F39800]",
  oai: "bg-[#1C1C1E] dark:bg-[#E5E5EA]",
  tecx: "bg-primary",
  apple: "bg-[#AEAEB2] dark:bg-[#636366]",
}
type Row = { label: Key | "VoiceTecx"; sub?: Key; value?: number; display?: string; acc?: number; by?: Maker; parts?: { to: number; by: Maker }[] }
type Chart = { title: Key; scale: Key; max: number; unit?: string; lower?: boolean; rows: Row[]; legend?: Maker[]; tie?: number }
// `tie`: rows within this many points of the best also count as best (a gap inside the margin of error is no win).
// One table for all three comparison charts (Niko, 2026-11-28: every VoiceTecx mode, named; sorted best first).
// VoiceTecx rows: tecxmate/voicetecx eval/results-modes-niko.md, one run on Niko's 25 recordings; accuracy and
// punctuation from its "without the fitted fixes" table (the one to put next to Apple's), seconds on battery in Low
// Power Mode (Apple's conditions). The original MediaTek and OpenAI rows and Apple's: the 2026-11-27 run on the same
// recordings in the same conditions (eval/results-latency-apple.md, eval/results-apple-niko.md).
const COMPARE: { label: Row["label"]; acc: number; punct: number; sec?: number }[] = [
  // The one model SkyTecx for Mac uses since 1.0.10; same recordings, December 2026 (voicetecx docs/beta/MODEL-RELEASE.md).
  { label: "vt_m_zhtw", acc: 92.3, punct: 84 },
  { label: "vt_m_std", acc: 92.8, punct: 85, sec: 1.92 },
  { label: "vt_m_speed", acc: 92.5, punct: 85, sec: 1.40 },
  { label: "vt_c_light_test", acc: 92.8, punct: 86, sec: 1.16 },
  { label: "vt_c_fast_test", acc: 90.8, punct: 82, sec: 0.75 },
  { label: "vt_c_breeze", acc: 92.8, punct: 9, sec: 1.08 },
  { label: "vt_c_whisper", acc: 90.2, punct: 74, sec: 0.73 },
  { label: "vt_c_macos", acc: 87.2, punct: 34, sec: 0.08 },
  { label: "vt_c_apple_sa", acc: 84.5, punct: 70, sec: 0.05 },
]
// Credit where it is due (Niko, 2026-12-06). Character accuracy: VoiceTecx's Chinese words are MediaTek Breeze's
// (Standard, Speed first and Light score what Breeze alone scores), and Fast is Whisper's. Punctuation: the base
// model's own score, then tecxmate's add-on (the merge and B2) as the purple end: Standard and Speed first start from
// Whisper's 74, Light from Breeze's 9, Fast from Whisper's 74 (eval/results-modes-niko.md, results-latency-apple.md).
const ACC_BY: Partial<Record<Row["label"], Maker>> = {
  vt_m_zhtw: "mtk", vt_m_std: "mtk", vt_m_speed: "mtk", vt_c_light_test: "mtk", vt_c_breeze: "mtk", vt_c_fast_test: "oai", vt_c_whisper: "oai",
  vt_c_macos: "apple", vt_c_apple_sa: "apple",
}
const PUNCT_BASE: Partial<Record<Row["label"], [Maker, number]>> = {
  vt_m_zhtw: ["mtk", 9], vt_m_std: ["oai", 74], vt_m_speed: ["oai", 74], vt_c_light_test: ["mtk", 9], vt_c_fast_test: ["oai", 74],
}
const CHARTS: Chart[] = [
  // Punctuation first (Niko, 2026-12-08): it is where VoiceTecx leads.
  {
    title: "vt_c2_title", scale: "vt_c_scale", max: 100,
    rows: COMPARE.map((c) => {
      const base = PUNCT_BASE[c.label]
      return {
        label: c.label, value: c.punct, display: String(c.punct), by: ACC_BY[c.label],
        parts: base ? [{ to: base[1], by: base[0] }, { to: c.punct, by: "tecx" as Maker }] : undefined,
      }
    }),
  },
  {
    title: "vt_c1_title", scale: "vt_c_scale", max: 100,
    rows: COMPARE.map((c) => ({ label: c.label, value: c.acc, display: c.acc.toFixed(1), by: ACC_BY[c.label] })),
  },
  // The time-to-text chart was removed (Niko, 2026-11-29); the seconds stay in COMPARE and in the specs.
]
// Speaking against typing, an estimate from published studies (Niko, 2026-12-06), not our own test: speaking 153 wpm
// (Ruan et al., Stanford, PACM IMWUT 2017, English dictation incl. corrections); typing 52 wpm on average and 120 for
// the fastest (Dhakal et al., CHI 2018, 136 million keystrokes from 168,000 people). The source line is under the chart.
const WPM: Chart = {
  title: "vt_c3_title", scale: "vt_c3_scale", max: 160, unit: "",
  rows: [
    // VoiceTecx, an estimate (Niko, 2026-12-06: "add now"): a minute of speech at 153 wpm, then Standard's median
    // 1.92 s from end of speech to text (eval/results-modes-niko.md): 153 × 60 / 61.92 ≈ 148. To be replaced by the
    // full-sentence test's own timing.
    { label: "vt_w_vtx", value: 148, display: "≈148" },
    { label: "vt_w_fast", value: 120, display: "120" },
    { label: "vt_w_avg", value: 52, display: "52" },
  ],
}
// Public test sets (Niko, 2026-12-07): tecxmate/voicetecx PR #67, eval/public/results.md. Accuracy = 100 − mixed error
// rate (each Chinese character and each English word one token), 500-utterance subsets, seed 20261206. VoiceTecx as
// shipped, without B2 (it only opens in the signed Mac app); with or without the word packs gives the same score here.
// Its words are Breeze's, so its bar is MediaTek orange. Breeze reproduces MediaTek's card on CSZS (12.94 vs 13.01).
const PUBLIC: Chart[] = [
  {
    title: "vt_pub_cszs", scale: "vt_pub_cszs_scale", max: 100, legend: ["mtk", "oai"], tie: 0.5, // 95 % intervals overlap
    rows: [
      { label: "vt_m_std", value: 87.4, display: "87.4", by: "mtk" },
      { label: "vt_c_breeze", value: 87.1, display: "87.1", by: "mtk" },
      { label: "vt_c_whisper", value: 78.8, display: "78.8", by: "oai" },
    ],
  },
  {
    title: "vt_pub_cv", scale: "vt_pub_cv_scale", max: 100, legend: ["mtk", "oai"], tie: 0.5,
    rows: [
      { label: "vt_m_std", value: 94.1, display: "94.1", by: "mtk" },
      { label: "vt_c_breeze", value: 94.1, display: "94.1", by: "mtk" },
      { label: "vt_c_whisper", value: 92.7, display: "92.7", by: "oai" },
    ],
  },
]
const MODE_ROWS = (vals: (number | undefined)[], d: (v: number) => string = (v) => v.toFixed(1)): Row[] =>
  (["vt_m_std", "vt_m_words", "vt_m_speed", "vt_m_light", "vt_m_compact", "vt_m_fast"] as const).map((label, i) => ({
    label, sub: `${label}_models` as Key, value: vals[i], display: vals[i] === undefined ? undefined : d(vals[i]!),
  }))
const MODES: Chart[] = [
  // tecxmate/voicetecx eval/results-modes-niko.md, "without the fitted fixes" table: every mode in one run on Niko's 25
  // recordings (accuracy = 100 − CER). With your Vocabulary is not in that run, so it waits for the next one.
  { title: "vt_c1_title", scale: "vt_c_scale", max: 100, rows: MODE_ROWS([92.8, undefined, 92.5, 92.8, 92.8, 90.8]) },
  { title: "vt_c2_title", scale: "vt_c_scale", max: 100, rows: MODE_ROWS([85, undefined, 85, 86, 83, 82], String) },
]
// On phones, rows of cards and charts scroll sideways instead of stacking, so the page stays short (Niko,
// 2026-11-28: "mobile is too long"); from md up they are a grid again.
const SWIPE = "flex overflow-x-auto snap-x snap-mandatory scroll-px-4 gap-4 -mx-4 px-4 pb-3 after:content-[''] after:w-px after:shrink-0 md:scroll-px-0 md:after:hidden md:mx-0 md:px-0 md:pb-0 md:overflow-visible md:grid"
const ITEM = "shrink-0 w-[85%] snap-start md:w-auto"
// Wide enough for "Best 92.8" and "Measuring", so every bar ends at the same place.
const VALUE_COL = "w-[5.5rem] shrink-0"
// Simpler charts (Niko, 2026-12-08: "less bounding box, align similar elements"): from md up no box around each chart,
// thin dividers between them, and one legend above them all, so titles, first rows and axes line up across columns.
// Phones keep the box, since there the charts are cards that swipe sideways.
// Every column gets the same padding (so all charts are the same width); the grid's negative margin keeps the outer
// edges in line with the rest of the page.
const CHART_GRID = "md:gap-0 md:-mx-8 md:divide-x md:divide-border"
const CHART_ITEM = `${ITEM} md:px-8`

function Legend({ makers, className = "" }: { makers: Maker[]; className?: string }) {
  const { t } = useLanguage()
  return (
    <span className={`flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground ${className}`}>
      {makers.map((m) => (
        <span key={m} className="inline-flex items-center gap-1.5">
          <span className={`h-2.5 w-2.5 rounded-sm ${MAKER_BG[m]}`} aria-hidden="true" />
          {t(`vt_maker_${m}` as Key)}
        </span>
      ))}
    </span>
  )
}

function BarChart({ title, scale, max, unit = "", lower, rows, legend, tie = 0, children }: Chart & { children?: ReactNode }) {
  const { t } = useLanguage()
  const name = (l: Row["label"]) => (l === "VoiceTecx" ? "VoiceTecx" : t(l))
  const values = rows.flatMap((r) => (r.value === undefined ? [] : [r.value]))
  // Best first (Niko, 2026-11-28); Array.sort is stable, so ties keep the listed order, VoiceTecx first.
  const sorted = [...rows].sort((a, b) =>
    a.value === undefined ? (b.value === undefined ? 0 : 1) : b.value === undefined ? -1 : lower ? a.value - b.value : b.value - a.value)
  const best = lower ? Math.min(...values) : Math.max(...values)
  const pending = rows.length - values.length
  return (
    <figure className="m-0 h-full rounded-3xl border border-border bg-card p-6 md:rounded-none md:border-0 md:bg-transparent md:p-0">
      <figcaption className="mb-5">
        <span className="block text-lg font-semibold text-foreground">{t(title)}</span>
        <span className="block text-sm text-muted-foreground">{t(scale)}</span>
        {legend && <Legend makers={legend} className="mt-3" />}
      </figcaption>
      <div className="space-y-4" role="list">
        {sorted.map((r) => {
          const win = r.value !== undefined && Math.abs(r.value - best) <= tie
          return (
          // Phones get a minimal chart (Niko): rows still being measured, model lines and the axis show from md up.
          <div key={String(r.label)} role="listitem" className={r.value === undefined ? "hidden md:block" : undefined} title={`${name(r.label)}: ${r.display ?? t("vt_c_pending")}${r.display ? unit : ""}`}>
            {/* The name has the whole width, on one line; the value and the Best tag sit in a fixed column at the
                end of the bar, so they line up on every row and never wrap (Niko, 2026-11-28). */}
            <p className={`truncate text-sm ${r.sub ? "mb-1.5 md:mb-0 " : "mb-1.5 "}${win ? "font-semibold text-foreground" : "text-muted-foreground"}`}>{name(r.label)}</p>
            {/* Each mode's models and quantisation (tecxmate/voicetecx eval/results-compact.md, NOTES-FOR-M5.md). */}
            {r.sub && <p className="hidden md:block mb-1.5 truncate text-xs text-muted-foreground">{t(r.sub)}</p>}
            <div className="flex items-center gap-3">
              {/* The track is the full scale, so the gap looks as large as it is, no larger. */}
              <div className={`h-3 flex-1 rounded-r-[4px] ${r.value === undefined ? "border border-dashed border-border" : "bg-foreground/[0.07]"}`}>
                {r.value !== undefined && (r.parts || r.by) ? (
                  <div className="flex h-3 overflow-hidden rounded-r-[4px]" style={{ width: `${Math.max(1, (r.value / max) * 100)}%` }}>
                    {(r.parts ?? [{ to: r.value, by: r.by! }]).map((part, k, all) => {
                      const from = k ? all[k - 1].to : 0
                      return <span key={k} className={`h-full ${MAKER_BG[part.by]}`} style={{ width: `${((part.to - from) / r.value!) * 100}%` }} />
                    })}
                  </div>
                ) : r.value !== undefined && (
                  <div
                    className={`h-3 rounded-r-[4px] ${win ? "bg-primary" : "bg-[#AEAEB2] dark:bg-[#636366]"}`}
                    style={{ width: `${Math.max(1, (r.value / max) * 100)}%` }}
                  />
                )}
              </div>
              <span className={`${VALUE_COL} text-right text-sm tabular-nums whitespace-nowrap ${win ? "font-semibold text-foreground" : "text-muted-foreground"}`}>
                {win && <span className="mr-1.5 text-xs font-semibold uppercase tracking-wider text-primary">{t("vt_c_best")}</span>}
                {r.display ? r.display + unit : t("vt_c_pending")}
                {r.acc !== undefined && <span className="block text-xs font-normal text-muted-foreground">{r.acc.toFixed(1)}/100</span>}
              </span>
            </div>
          </div>
          )
        })}
      </div>
      <div className="mt-2 hidden md:flex gap-3 text-xs text-muted-foreground tabular-nums" aria-hidden="true">
        <div className="flex flex-1 justify-between">
          <span>0</span>
          <span>{max / 2}</span>
          <span>{max}</span>
        </div>
        <span className={VALUE_COL} />
      </div>
      {pending > 0 && <p className="md:hidden mt-4 text-xs text-muted-foreground">{t("vt_c_more").replace("{n}", String(pending))}</p>}
      {children}
    </figure>
  )
}

/** The test results against macOS dictation: shown right after the spec sheet's hero (Niko, 2026-11-26). */
/** Our Benchmarks, Apple-style: two headline numbers, the three charts as tiles, the details folded away. */
export function VoiceTecxResults() {
  const { t } = useLanguage()
  const std = COMPARE.find((c) => c.label === "vt_m_zhtw")!
  const apple = COMPARE.find((c) => c.label === "vt_c_macos")!
  const HEAD: [string, Key, number][] = [
    [String(std.punct), "vt_hl_punct", apple.punct], // punctuation first (Niko, 2026-12-08)
    [std.acc.toFixed(1), "vt_hl_acc", apple.acc],
  ]
  return (
    <Chapter id="results" title="vt_num_title" muted>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-3xl mx-auto mb-4">
        {HEAD.map(([n, label, vs]) => (
          <div key={label} className="rounded-3xl bg-card border border-border p-8 text-center">
            <p className="text-6xl md:text-7xl font-semibold tracking-tight text-primary tabular-nums">{n}</p>
            <p className="mt-2 text-base font-semibold text-foreground">{t(label)}</p>
            <p className="mt-1 text-sm text-muted-foreground tabular-nums">{t("vt_hl_vs")}{vs}</p>
          </div>
        ))}
      </div>
      <p className="text-center text-sm text-muted-foreground mb-12">{t("vt_hl_note")}</p>
      <Legend makers={["mtk", "oai", "tecx", "apple"]} className="justify-center mb-8 text-sm" />
      <div className={`${SWIPE} md:grid-cols-3 ${CHART_GRID}`}>
        {CHARTS.map((c) => (
          <div key={c.title} className={CHART_ITEM}>
            <BarChart {...c} />
          </div>
        ))}
        <div className={CHART_ITEM}>
          <BarChart {...WPM}>
            <p className="mt-4 text-xs text-muted-foreground">{t("vt_c3_src")}</p>
          </BarChart>
        </div>
      </div>
      <details className="group mt-10">
        <summary className="mx-auto flex w-fit cursor-pointer list-none items-center gap-1.5 text-base font-semibold text-primary hover:underline">
          {t("vt_hl_more")}
          <ArrowDown className="h-4 w-4 transition-transform group-open:rotate-180" aria-hidden="true" />
        </summary>
        <div className="mt-10">
          <h3 className="text-2xl md:text-3xl font-semibold tracking-tight text-foreground mb-3">{t("vt_modes_title")}</h3>
          <p className="text-lg text-muted-foreground mb-8 max-w-3xl">{t("vt_modes_lead")}</p>
          <div className={`${SWIPE} md:grid-cols-2 ${CHART_GRID}`}>
            {MODES.map((c) => (
              <div key={"m" + c.title} className={CHART_ITEM}>
                <BarChart {...c} />
              </div>
            ))}
          </div>
          <p className="mt-6 text-sm text-muted-foreground max-w-3xl">{t("vt_num_note")}</p>
          <h3 className="mt-14 text-2xl md:text-3xl font-semibold tracking-tight text-foreground mb-3">{t("vt_pub_title")}</h3>
          <p className="text-lg text-muted-foreground mb-8 max-w-3xl">{t("vt_pub_lead")}</p>
          <div className={`${SWIPE} md:grid-cols-2 ${CHART_GRID}`}>
            {PUBLIC.map((c) => (
              <div key={"p" + c.title} className={CHART_ITEM}>
                <BarChart {...c} />
              </div>
            ))}
          </div>
          <p className="mt-6 text-sm text-muted-foreground max-w-3xl">{t("vt_pub_note")}</p>
        </div>
      </details>
    </Chapter>
  )
}

/**
 * What VoiceTecx can do for you, right after the hero (Niko, 2026-11-29: what it is, what it can do, then the
 * benchmark, then the specifications). One function per section, each said simply, then who it's for.
 */
/**
 * A chapter in the Apple style (Niko, 2026-11-29: "see how Apple make websites for their software"): one big centred
 * headline, one short line, one picture. No section numbers.
 */
function Chapter({
  id, title, lead, dark, muted, children,
}: { id?: string; title: Key; lead?: Key; dark?: boolean; muted?: boolean; children: ReactNode }) {
  const { t } = useLanguage()
  // The family's chapter (components/product-story-page.tsx), so SkyTecx and the other product pages share one frame.
  return (
    <StoryChapter id={id} title={phrases(t(title))} lead={lead ? t(lead) : undefined} tone={dark ? "dark" : muted ? "muted" : "plain"}>
      {children}
    </StoryChapter>
  )
}
