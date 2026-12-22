"use client"

import {
  ArrowDown, ArrowRight, Check, CloudOff, FileAudio, FileText, Lock, MessageCircle, Mic, Subtitles, Users, Volume2, X,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"
import type { ReactNode } from "react"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { useLanguage } from "@/components/language-provider"

type T = ReturnType<typeof useLanguage>["t"]
type Key = Parameters<T>[0]

// Every claim here comes from the voicetecx repo (README.md, FINDINGS.md, eval/) as of 2026-11-26.
// The page sells the result, not the parts: model names appear only in the FAQ's credits (Niko: users see the
// language, not the model; the licences require the credit somewhere).
// What people do with it, not who they are (Niko, 2026-11-29): many jobs share the same work, and meetings come first.
// Meetings are transcribed from the recording (audio files), not live.
const AUDIENCE: { icon: LucideIcon; title: Key; body: Key }[] = [
  { icon: Users, title: "vt_u1_t", body: "vt_u1_d" },
  { icon: MessageCircle, title: "vt_u2_t", body: "vt_u2_d" },
  { icon: FileText, title: "vt_u3_t", body: "vt_u3_d" },
  { icon: Lock, title: "vt_u4_t", body: "vt_u4_d" },
  { icon: Subtitles, title: "vt_u5_t", body: "vt_u5_d" },
]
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
const COMPARE: { label: Row["label"]; acc: number; punct: number; sec: number }[] = [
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
  vt_m_std: "mtk", vt_m_speed: "mtk", vt_c_light_test: "mtk", vt_c_breeze: "mtk", vt_c_fast_test: "oai", vt_c_whisper: "oai",
  vt_c_macos: "apple", vt_c_apple_sa: "apple",
}
const PUNCT_BASE: Partial<Record<Row["label"], [Maker, number]>> = {
  vt_m_std: ["oai", 74], vt_m_speed: ["oai", 74], vt_c_light_test: ["mtk", 9], vt_c_fast_test: ["oai", 74],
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
// Before and after, each from the app's own tests: eval/results-vocab-gate.md (h024 林雅區 → 苓雅區; agencies rule A,
// 建保署 → 健保署, in 「{誤}寄來一封信」) and Tests/DictationCoreTests/NumberStyleTests.swift (the rest, verbatim).
// Money (3 萬 5 千 → 35,000) and time (11 點 45 分 → 11:45) are off the page until the team decides on the style:
// Niko, 2026-11-29: Taiwan often writes 3 萬 5 千 and 11 點 45 分, and the app should accept both.
// `mark` is highlighted in what VoiceTecx writes; `wrong`, when set, is the character it replaces in what was heard.
// Same-sound fixes highlight only the one character that changes (Niko, 2026-11-29: "only highlight the 建 健").
const BEFORE_AFTER: { kind: Key; why: Key; heard: string; wrote: string; mark: string; wrong?: string }[] = [
  { kind: "vt_s_k_district", why: "vt_s_why_district", heard: "高雄市林雅區", wrote: "高雄市苓雅區", mark: "苓", wrong: "林" },
  { kind: "vt_s_k_agency", why: "vt_s_why_agency", heard: "建保署寄來一封信", wrote: "健保署寄來一封信", mark: "健", wrong: "建" },
  { kind: "vt_s_k_mobile", why: "vt_s_why_mobile", heard: "我的電話是 0 9 1 2 3 4 5 6 7 8", wrote: "我的電話是 0912-345-678", mark: "0912-345-678" },
  { kind: "vt_s_k_landline", why: "vt_s_why_landline", heard: "公司的市話是 02 23456789", wrote: "公司的市話是 (02) 2345-6789", mark: "(02) 2345-6789" },
  { kind: "vt_s_k_address", why: "vt_s_why_address", heard: "地址是中山路十六號十一樓", wrote: "地址是中山路 16 號 11 樓", mark: "中山路 16 號 11 樓" },
  // Spoken amounts (3 萬 5 千), law articles (第一百八十四條) and spoken times (11 點 45 分) are written as heard by
  // default now; turning them into digits waits for the team's review (Niko, 2026-11-29). Keep them off the page.
]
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
const FAQ: { q: Key; a: Key }[] = [
  { q: "vt_q1", a: "vt_q1_a" },
  { q: "vt_q2", a: "vt_q2_a" },
  { q: "vt_q9", a: "vt_q9_a" },
  { q: "vt_q3", a: "vt_q3_a" },
  { q: "vt_q8", a: "vt_q8_a" },
  { q: "vt_q4", a: "vt_q4_a" },
  { q: "vt_q6", a: "vt_q6_a" },
  { q: "vt_q7", a: "vt_q7_a" },
]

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
  const std = COMPARE.find((c) => c.label === "vt_m_std")!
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

/** One before/after card: what the engines heard, struck through, and what VoiceTecx writes, the change in colour. */
/** Splits `text` around the first `part`, so the part can be highlighted. */
function around(text: string, part: string): [string, string, string] {
  const i = text.indexOf(part)
  return i < 0 ? [text, "", ""] : [text.slice(0, i), part, text.slice(i + part.length)]
}

function BeforeAfter({ kind, heard, wrote, mark, wrong }: (typeof BEFORE_AFTER)[number]) {
  const { t } = useLanguage()
  const [pre, , post] = around(wrote, mark)
  const [hPre, hWrong, hPost] = wrong ? around(heard, wrong) : [heard, "", ""]
  return (
    <article className="w-full rounded-2xl bg-card border border-border p-5 flex flex-col">
      <p className="text-xs font-semibold uppercase tracking-wider text-primary mb-1">{t(kind)}</p>
      <p className="text-xs text-muted-foreground mb-1">{t("vt_s_heard")}</p>
      <p className="text-base text-muted-foreground line-through decoration-[#AEAEB2] break-words">
        {hPre}
        {hWrong && <span className="font-semibold text-foreground">{hWrong}</span>}
        {hPost}
      </p>
      <ArrowDown className="h-4 w-4 text-muted-foreground my-2" aria-hidden="true" />
      <p className="text-xs text-muted-foreground mb-1">{t("vt_s_wrote")}</p>
      <p className="text-lg font-semibold text-foreground break-words">
        {pre}
        <span className="text-primary whitespace-nowrap">{mark}</span>
        {post}
      </p>
    </article>
  )
}

function LiveTakeTimeline() {
  const { t } = useLanguage()
  const parts = [
    [0, 22],
    [26, 44],
    [48, 62],
    [66, 78],
  ]
  const row = "relative h-5 w-full bg-muted"
  return (
    <div className="mt-6 space-y-3 text-xs text-muted-foreground" aria-hidden="true">
      <div>
        <p className="mb-1">{t("vt_s_live_speak")}</p>
        <div className={row}>
          {parts.map(([a, b]) => (
            <span key={a} className="absolute inset-y-0 bg-[#AEAEB2] dark:bg-[#636366]" style={{ left: `${a}%`, width: `${b - a}%` }} />
          ))}
        </div>
      </div>
      <div>
        <p className="mb-1 flex justify-between gap-3"><span>{t("vt_s_live_on")}</span><span className="font-semibold text-primary tabular-nums whitespace-nowrap">{t("vt_s_live_wait")} 1.38 s</span></p>
        <div className={row}>
          {parts.slice(0, 3).map(([, b]) => (
            <span key={b} className="absolute inset-y-1 bg-primary/40" style={{ left: `${b}%`, width: "4%" }} />
          ))}
          <span className="absolute inset-y-0 bg-primary" style={{ left: "78%", width: "6.2%" }} />
        </div>
      </div>
      <div>
        <p className="mb-1 flex justify-between gap-3"><span>{t("vt_s_live_off")}</span><span className="text-foreground tabular-nums whitespace-nowrap">{t("vt_s_live_wait")} 3.36 s</span></p>
        <div className={row}>
          <span className="absolute inset-y-0 bg-[#AEAEB2] dark:bg-[#636366]" style={{ left: "78%", width: "15%" }} />
        </div>
      </div>
    </div>
  )
}

/** 07: audio and video files in, text with times or subtitles out; macOS dictation can't. */
function FilesArt() {
  const { t } = useLanguage()
  return (
    <figure className="m-0">
      <div className="grid grid-cols-[1fr_auto_1fr] sm:grid-cols-[1fr_auto_auto_auto_1fr] items-center gap-3">
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground">{t("vt_s_file_in")}</p>
          {["mp3", "wav", "m4a", "mp4"].map((x) => (
            <div key={x} className="flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-sm text-foreground">
              <FileAudio className="h-4 w-4 text-muted-foreground" aria-hidden="true" />.{x}
            </div>
          ))}
        </div>
        <ArrowRight className="hidden sm:block h-5 w-5 text-muted-foreground" aria-hidden="true" />
        <div className="w-12 h-12 sm:w-20 sm:h-20 rounded-[22.5%] bg-[#141414] shadow-sm overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/products/skytecx-icon.svg" alt="SkyTecx" className="block w-full h-full" />
        </div>
        <ArrowRight className="hidden sm:block h-5 w-5 text-muted-foreground" aria-hidden="true" />
        <div className="space-y-2">
          <div className="rounded-2xl border border-primary bg-card px-3 py-2">
            <FileText className="h-4 w-4 text-primary mb-1" aria-hidden="true" />
            <p className="text-sm font-semibold text-foreground">.txt</p>
            <p className="text-xs text-muted-foreground">{t("vt_s_file_out_txt")}</p>
          </div>
          <div className="rounded-2xl border border-primary bg-card px-3 py-2">
            <Subtitles className="h-4 w-4 text-primary mb-1" aria-hidden="true" />
            <p className="text-sm font-semibold text-foreground">.srt</p>
            <p className="text-xs text-muted-foreground">{t("vt_s_file_out_srt")}</p>
          </div>
        </div>
      </div>
      <div className="mt-8 border-t border-border pt-5">
        <p className="text-sm font-semibold text-foreground mb-3">{t("vt_s_file_cap")}</p>
        <div className="space-y-2 text-sm">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-foreground">SkyTecx</span>
            <span className="inline-flex items-center gap-1 font-semibold text-primary">
              <Check className="h-4 w-4" aria-hidden="true" />{t("vt_s_yes")}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">{t("vt_c_macos")}</span>
            <span className="inline-flex items-center gap-1 text-muted-foreground">
              <X className="h-4 w-4" aria-hidden="true" />{t("vt_s_no")}
            </span>
          </div>
        </div>
      </div>
    </figure>
  )
}

/** 02: what VoiceTecx writes: Chinese and English in one sentence, written properly. */
function MixedArt() {
  const parts: [string, boolean][] = [
    ["這個 ", false], ["project", true], [" 的 ", false], ["budget", true], ["，我下午再 ", false], ["check", true], [" 一下。", false],
  ]
  return (
    <div>
      <div className="rounded-3xl bg-primary px-6 py-5 text-xl md:text-2xl leading-relaxed text-white shadow-[0_20px_50px_-12px_hsl(var(--primary)/0.55)]">
        {parts.map(([w, en], i) =>
          en ? (
            <span key={i} className="rounded-md bg-white/20 px-1 font-semibold">{w}</span>
          ) : (
            <span key={i}>{w}</span>
          ),
        )}
      </div>
    </div>
  )
}

/** 05: the user's own words, and a fix in History that VoiceTecx keeps. */
function WordsArt() {
  const { t } = useLanguage()
  return (
    <div className="grid grid-cols-1 gap-3">
      <figure className="rounded-2xl bg-muted p-5 m-0">
        <figcaption className="text-sm font-semibold text-foreground mb-3">{t("vt_fn_words_list")}</figcaption>
        <div className="flex flex-wrap gap-2">
          {["TECXMATE", "SkyTecx", "PowerPoint", "商業地圖", "王雅婷"].map((w) => (
            <span key={w} className="rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-sm text-foreground">{w}</span>
          ))}
        </div>
      </figure>
      <figure className="rounded-2xl bg-muted p-5 m-0">
        <figcaption className="text-sm font-semibold text-foreground mb-3">{t("vt_fn_words_hist")}</figcaption>
        <p className="text-sm text-muted-foreground line-through decoration-[#AEAEB2]">{t("vt_fn_words_before")}</p>
        <ArrowDown className="h-4 w-4 text-muted-foreground my-1.5" aria-hidden="true" />
        <p className="text-sm font-semibold text-foreground">{t("vt_fn_words_after")}</p>
        <p className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary">
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
          {t("vt_fn_words_kept")}
        </p>
      </figure>
    </div>
  )
}

/** 08: everything happens inside the Mac; nothing goes to a cloud (shown on a dark section). */
/**
 * Privacy (Niko, 2026-12-22): every use shown above (chat, email, a comment, a coding agent) is turned into text on the
 * computer itself, and nothing leaves it. The four photos sit inside a dashed "your computer" boundary with SkyTecx in
 * the middle; the cloud stays outside, its arrow stopped at the line.
 */
function PrivateArt() {
  const { t, language } = useLanguage()
  const l = language === "zh" ? "zh" : "en"
  return (
    <div className="flex flex-col items-center gap-5 lg:flex-row lg:gap-0">
      <div className="relative w-full flex-1 rounded-[2rem] border-2 border-dashed border-primary/50 bg-white/[0.03] p-5 pt-10 sm:p-8 sm:pt-12">
        <p className="absolute -top-3.5 left-6 flex items-center gap-1.5 rounded-full bg-[#16151c] px-3 text-sm font-semibold text-primary">
          <Lock className="h-4 w-4" aria-hidden="true" />
          {t("vt_pv_computer")}
        </p>
        <div className="flex flex-col items-center gap-5 md:flex-row md:gap-6">
          <ul className="grid w-full grid-cols-2 gap-3 md:w-auto md:flex-[1.3]">
            {SCENES.map((s) => (
              <li key={s.key} className="overflow-hidden rounded-xl bg-[#2a2833]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/products/skytecx/scene-${s.key}-${l}.webp`} alt="" width={2400} height={1600} loading="lazy" decoding="async" className="block aspect-[3/2] w-full object-cover" />
                <p className="px-3 py-2 text-xs font-medium text-white/80">{t(s.title as Key)}</p>
              </li>
            ))}
          </ul>
          <ArrowRight className="h-6 w-6 shrink-0 rotate-90 text-primary motion-safe:animate-pulse md:rotate-0" aria-hidden="true" />
          <div className="flex shrink-0 flex-col items-center text-center md:w-36">
            <Mark className="h-16 w-16 ring-1 ring-white/20" />
            <p className="mt-3 text-sm font-semibold text-white [text-wrap:balance]">{t("vt_pv_local")}</p>
          </div>
          <ArrowRight className="h-6 w-6 shrink-0 rotate-90 text-primary motion-safe:animate-pulse md:rotate-0" aria-hidden="true" />
          <div className="flex shrink-0 flex-col items-center text-center md:w-28">
            <FileText className="h-10 w-10 text-white" strokeWidth={1.5} aria-hidden="true" />
            <p className="mt-3 text-sm font-semibold text-white">{t("vt_pv_text")}</p>
          </div>
        </div>
      </div>
      {/* the way out is blocked: the cloud stays outside the line */}
      <div className="flex shrink-0 items-center gap-3 lg:flex-col lg:pl-6">
        <span className="relative flex h-10 w-10 items-center justify-center rounded-full border border-red-400/60 text-red-400" aria-hidden="true">
          <X className="h-5 w-5" />
        </span>
        <div className="text-center">
          <CloudOff className="mx-auto h-10 w-10 text-white/40" strokeWidth={1.5} aria-hidden="true" />
          <p className="mt-2 text-sm text-white/60">{t("vt_fn_priv_cloud")}</p>
        </div>
      </div>
    </div>
  )
}

function PrivateFacts() {
  const { t } = useLanguage()
  return (
    <ul className="mt-8 flex flex-wrap justify-center gap-2">
      {(["vt_pv_f1", "vt_pv_f2", "vt_pv_f3", "vt_pv_f4"] as Key[]).map((k) => (
        <li key={k} className="flex items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-1.5 text-sm text-white/80">
          <Check className="h-4 w-4 text-primary" aria-hidden="true" />
          {t(k)}
        </li>
      ))}
    </ul>
  )
}

function Mark({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-block rounded-[22.5%] bg-[#141414] overflow-hidden ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/products/skytecx-icon.svg" alt="" className="block w-full h-full" />
    </span>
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
  return (
    <section id={id} className={`py-20 md:py-28 scroll-mt-28 overflow-hidden ${dark ? "bg-[#16151c]" : muted ? "bg-muted" : ""}`}>
      <div className="container px-4 md:px-6 max-w-6xl">
        <div className="mx-auto max-w-3xl text-center mb-12 md:mb-16">
          <h2 className={`text-4xl md:text-6xl font-semibold tracking-tight [text-wrap:balance] ${dark ? "text-white" : "text-foreground"}`}>{t(title)}</h2>
          {lead && <p className={`mt-5 text-lg md:text-xl leading-relaxed [text-wrap:balance] ${dark ? "text-white/70" : "text-muted-foreground"}`}>{t(lead)}</p>}
        </div>
        {children}
      </div>
    </section>
  )
}

/** A rounded feature tile: a title and its picture, no explanation line (Niko, 2026-11-29). */
function Tile({ title, className = "", children }: { title: Key; className?: string; children: ReactNode }) {
  const { t } = useLanguage()
  return (
    <article className={`rounded-3xl bg-card border border-border p-6 md:p-8 flex flex-col overflow-hidden ${className}`}>
      <h3 className="mb-6 text-2xl font-semibold tracking-tight text-foreground">{t(title)}</h3>
      <div className="min-w-0">{children}</div>
    </article>
  )
}

/**
 * Meetings (Niko, 2026-12-03): record a meeting, your mic and the call's sound together, and get a transcript with
 * times and who said what, in Chinese, English or both. From the app (tecxmate/voicetecx Sources/Dictation/Meeting.swift,
 * MeetingDetection.swift, Speakers.swift): macOS 14.4+, saved to disk as it records so a long meeting is fine,
 * meeting apps detected (Zoom, Teams, Meet in a browser, LINE…), "我 / Me" for your mic and 說話者 n / Speaker n for
 * the others. Still a preview in the app, so the page says so.
 */
const MEETING_LINES: { at: string; who: Key | string; text: string; me?: boolean }[] = [
  { at: "00:00:04", who: "vt_mt_me", text: "下週的 launch，我們先把 budget 確認好。", me: true },
  { at: "00:00:11", who: "2", text: "Sounds good. I'll send the deck tonight." },
  { at: "00:00:18", who: "3", text: "好，那 timeline 就照上次的版本。" },
  { at: "00:00:26", who: "vt_mt_me", text: "OK，會議紀錄我等一下寄給大家。", me: true },
]

function MeetingArt() {
  const { t } = useLanguage()
  const who = (w: string) => (/^\d$/.test(w) ? t("vt_mt_speaker").replace("{n}", w) : t(w as Key))
  return (
    <div className="mx-auto max-w-3xl">
      {/* the banner the app shows when a call takes the mic */}
      <div className="mx-auto mb-5 flex w-max max-w-full items-center gap-3 rounded-full border border-white/10 bg-[#2a2833] py-2 pl-4 pr-2 text-white shadow-2xl">
        <span className="h-2 w-2 shrink-0 rounded-full bg-primary motion-safe:animate-pulse" aria-hidden="true" />
        <span className="text-sm font-semibold whitespace-nowrap">{t("vt_mt_detected")}</span>
        <span className="text-sm text-white/60 whitespace-nowrap">Zoom</span>
        <span className="rounded-full bg-primary px-3 py-1 text-xs font-semibold whitespace-nowrap">{t("vt_mt_record")}</span>
      </div>
      {/* the transcript: times, who said it, Chinese and English as spoken */}
      <div className="rounded-3xl border border-white/10 bg-[#2a2833] p-5 sm:p-7 text-white shadow-2xl">
        <ul className="space-y-4">
          {MEETING_LINES.map((l) => (
            <li key={l.at} className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 sm:grid-cols-[5.5rem_6.5rem_1fr] sm:items-baseline">
              <span className="text-xs tabular-nums text-white/40 sm:text-sm">{l.at}</span>
              <span className={`text-xs font-semibold sm:text-sm ${l.me ? "text-primary" : "text-white/70"}`}>{who(l.who)}</span>
              <span className="col-span-2 text-base leading-relaxed sm:col-span-1 sm:text-lg">{l.text}</span>
            </li>
          ))}
        </ul>
      </div>
      <ul className="mt-6 flex flex-wrap justify-center gap-2">
        {(["vt_mt_c1", "vt_mt_c2", "vt_mt_c3", "vt_mt_c4"] as Key[]).map((k) => (
          <li key={k} className="rounded-full border border-white/15 px-3.5 py-1.5 text-sm text-white/75">{t(k)}</li>
        ))}
      </ul>
    </div>
  )
}

/**
 * Talk back (Niko, 2026-12-03, tecxmate/voicetecx ROADMAP.md "Talking back"): VoiceTecx reads a reply aloud (an AI
 * tool's answer, or selected text), or the pill glows with a one-line preview to tap; it stops the moment you speak.
 * Planned for after the Mac launch, not in the app yet: shown as "Coming".
 */
/** An agent's reply in the notch, read aloud, and the spoken answer going back (the face is the app's own, •‿•). */
function AgentArt() {
  const { t } = useLanguage()
  return (
    <div className="mx-auto flex max-w-xl flex-col gap-4">
      <div className="rounded-3xl bg-black px-5 pb-4 pt-3 shadow-[0_0_0_4px_hsl(var(--primary)/0.25),0_16px_40px_-10px_hsl(var(--primary)/0.6)]">
        <div className="flex items-center justify-between">
          <span className="font-mono text-3xl font-black tracking-tighter text-primary" aria-hidden="true">•▽•</span>
          <Volume2 className="h-4 w-4 text-primary" aria-hidden="true" />
        </div>
        <p className="mt-2 text-xs font-semibold text-white/50">{t("vt_ag_from")}</p>
        <p className="mt-1 text-base text-white">{t("vt_ag_says")}</p>
      </div>
      <div className="ml-auto flex items-center gap-3 rounded-2xl bg-primary px-4 py-3 text-white">
        <span className="font-mono text-xl font-black tracking-tighter" aria-hidden="true">•‿•</span>
        <span className="text-base font-medium">“{t("vt_ag_you")}”</span>
      </div>
      <p className="text-right text-xs text-white/50">{t("vt_ag_sent")} ↵</p>
    </div>
  )
}

/**
 * Everyday scenes (Niko, 2026-12-22): real people at real computers, SkyTecx's pill at the top of the screen while
 * they talk: a chat with a friend, an email, a comment on a post, and a coding agent in a terminal (developer words there).
 * Photos from Pexels (free licence: cottonbro studio, and a home-office shot), with our own screen drawn on.
 */
const SCENES = [
  { key: "chat", title: "vt_ev_1_t", body: "vt_ev_1_d" },
  { key: "mail", title: "vt_ev_4_t", body: "vt_ev_4_d" },
  { key: "social", title: "vt_ev_2_t", body: "vt_ev_2_d" },
  { key: "dev", title: "vt_ev_3_t", body: "vt_ev_3_d" },
] as const

function Scenes() {
  const { t, language } = useLanguage()
  const l = language === "zh" ? "zh" : "en"
  return (
    <div className="flex flex-col gap-12 md:gap-20">
      {SCENES.map((s) => (
        <figure key={s.key} className="grid grid-cols-1 items-center gap-5 md:grid-cols-12 md:gap-10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/products/skytecx/scene-${s.key}-${l}.webp`}
            alt={t(s.title as Key)}
            width={2400}
            height={1600}
            loading="lazy"
            decoding="async"
            className="block aspect-[3/2] w-full rounded-3xl object-cover md:col-span-8"
          />
          <figcaption className="md:col-span-4">
            <h3 className="text-2xl md:text-3xl font-semibold tracking-tight text-foreground [text-wrap:balance]">{t(s.title as Key)}</h3>
            <p className="mt-3 text-base md:text-lg leading-relaxed text-muted-foreground">{t(s.body as Key)}</p>
          </figcaption>
        </figure>
      ))}
    </div>
  )
}

export function VoiceTecxIntro() {
  const { t } = useLanguage()
  return (
    <>
      {/* Photos of real use under "Speak into any app" (Niko, 2026-12-22), in place of the three app cards */}
      <Chapter id="overview" title="vt_fn_any_t">
        <Scenes />
      </Chapter>

      {/* Why SkyTecx beside a chat app's own voice mode (Niko, 2026-12-20, release session's brief). Only what the app
          does: the multi-session tile is in the next update, so it carries the Coming label like the chapter below. */}
      <Chapter id="why" title="vt_why_t" muted>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(["1", "2", "3", "4", "5"] as const).map((n) => (
            <article key={n} className="rounded-2xl bg-card border border-border p-6">
              <h3 className="mb-2 flex flex-wrap items-center gap-2 text-lg font-semibold text-foreground">
                {t(`vt_why_${n}_t` as Key)}
                {n === "2" && (
                  <span className="inline-flex items-center rounded-full border border-primary/50 bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">{t("vt_coming")}</span>
                )}
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{t(`vt_why_${n}_d` as Key)}</p>
            </article>
          ))}
        </div>
      </Chapter>

      {/* Just the headline and the result (Niko, 2026-11-29: no lead, no "you say" line) */}
      <Chapter title="vt_fn_mixed_t">
        <div className="mx-auto max-w-2xl">
          <MixedArt />
        </div>
      </Chapter>

      <Chapter title="vt_fn_priv_t" lead="vt_pv_lead" dark>
        <PrivateArt />
        <PrivateFacts />
      </Chapter>

      <Chapter id="taiwan" title="vt_fn_format_t" muted>
        <div className={`${SWIPE} items-start md:items-stretch md:grid-cols-2 lg:grid-cols-3`}>
          {BEFORE_AFTER.map((b) => (
            <div key={b.kind} className={`${ITEM} !w-[70%] md:!w-auto flex`}>
              <BeforeAfter {...b} />
            </div>
          ))}
          <article className={`${ITEM} !w-[70%] md:!w-auto rounded-2xl bg-primary text-white p-5 flex flex-col justify-center`}>
            <p className="text-5xl font-semibold tracking-tight tabular-nums">0</p>
            <p className="text-lg font-semibold mb-2">{t("vt_s_zero_t")}</p>
            <p className="text-sm leading-relaxed text-white/85">{t("vt_s_zero_d")}</p>
          </article>
        </div>
      </Chapter>

      {/* Meetings: record, then a transcript with times and speakers, Chinese and English (Niko, 2026-12-03) */}
      <Chapter id="meetings" title="vt_mt_t" dark>
        <p className="-mt-6 mb-10 text-center md:-mt-10">
          <span className="inline-flex items-center rounded-full border border-primary/50 bg-primary/15 px-3 py-1 text-sm font-semibold text-primary">{t("vt_preview")}</span>
        </p>
        <MeetingArt />
      </Chapter>

      {/* No Taiwan places tile here: "In the Taiwanese way" above already shows it (Niko, 2026-11-29) */}
      <Chapter title="vt_more_t">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Tile title="vt_f4_t">
            <WordsArt />
          </Tile>
          <Tile title="vt_s_file_title" className="lg:col-span-2">
            <FilesArt />
          </Tile>
          <Tile title="vt_s_live_title" className="lg:col-span-3">
            <LiveTakeTimeline />
            <p className="mt-5 text-xs text-muted-foreground leading-relaxed">{t("vt_s_live_note")}</p>
          </Tile>
        </div>
      </Chapter>

      {/* For developers, last (Niko, 2026-12-22): SkyTecx is the voice; it does not take over the computer. The coding agent
          does the work, so the pair is the assistant. Developer words are fine here. */}
      <Chapter id="agents" title="vt_ag_t" dark>
        <p className="-mt-6 mb-4 text-center md:-mt-10">
          <span className="inline-flex items-center rounded-full border border-primary/50 bg-primary/15 px-3 py-1 text-sm font-semibold text-primary">{t("vt_coming")}</span>
        </p>
        <p className="mx-auto mb-12 max-w-2xl text-center text-lg text-white/75 [text-wrap:balance]">{t("vt_ag_lead")}</p>
        <AgentArt />
        <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-3">
          {(["1", "2", "3"] as const).map((n) => (
            <article key={n} className="rounded-2xl bg-white/[0.06] p-6">
              <h3 className="mb-2 text-lg font-semibold text-white">{t(`vt_ag_${n}_t` as Key)}</h3>
              <p className="text-sm leading-relaxed text-white/70">{t(`vt_ag_${n}_d` as Key)}</p>
            </article>
          ))}
        </div>
        <p className="mt-8 text-center text-xs text-white/50">{t("vt_ag_note")}</p>
      </Chapter>
    </>
  )
}

/** What it is for, as five tiles; meetings first and wider. */
export function VoiceTecxAudience() {
  const { t } = useLanguage()
  return (
    <Chapter title="vt_aud_title">
      <div className={`${SWIPE} md:grid-cols-2 lg:grid-cols-3 md:gap-4`}>
        {AUDIENCE.map(({ icon: Icon, title, body }, i) => (
          <article key={title} className={`${ITEM} rounded-3xl bg-muted p-6 ${i === 0 ? "md:col-span-2 lg:col-span-2" : ""}`}>
            <Icon className="h-7 w-7 text-primary mb-4" strokeWidth={1.75} aria-hidden="true" />
            <h3 className="text-lg font-semibold text-foreground mb-2">{t(title)}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{t(body)}</p>
          </article>
        ))}
      </div>
    </Chapter>
  )
}

/** The closing call to action: the app icon, one line, the buttons. */
export function VoiceTecxCta({ ctas }: { ctas: { label: { en: string; zh: string }; href: string; primary?: boolean }[] }) {
  const { t, language } = useLanguage()
  return (
    <section className="py-20 md:py-28 bg-muted">
      <div className="container px-4 md:px-6 max-w-3xl text-center">
        <Mark className="mx-auto h-20 w-20 shadow-xl" />
        <h2 className="mt-8 text-4xl md:text-6xl font-semibold tracking-tight text-foreground">{t("vt_cta_t")}</h2>
        <p className="mt-4 text-lg md:text-xl text-muted-foreground">{t("vt_cta_d")}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-2.5">
          {ctas.map((c) => (
            <a
              key={c.href}
              href={c.href}
              className={
                c.primary
                  ? "whitespace-nowrap rounded-full px-6 py-3 font-semibold bg-primary text-white hover:bg-[#6b3fcc] transition-colors"
                  : "whitespace-nowrap rounded-full px-6 py-3 font-semibold border border-foreground/30 text-foreground hover:border-foreground transition-colors"
              }
            >
              {c.label[language === "zh" ? "zh" : "en"]}
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}

/** The questions, after the specifications. */
export function VoiceTecxContent() {
  const { t } = useLanguage()
  return (
    <>
      <section className="py-14 md:py-24">
        <div className="container px-4 md:px-6 max-w-3xl">
          <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-foreground mb-8">{t("vt_faq_title")}</h2>
          <Accordion type="single" collapsible>
            {FAQ.map(({ q, a }) => (
              <AccordionItem key={q} value={q}>
                <AccordionTrigger className="text-left text-base">{t(q)}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground leading-relaxed">{t(a)}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>
    </>
  )
}
