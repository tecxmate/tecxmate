"use client"

import type { ReactNode } from "react"
import { ArrowDown, ArrowRight, ChevronDown } from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { A, Facts, List, P, PaperPage, Sub, Table, Thanks, X } from "@/components/research-paper"
import { BarPanels, ChartFigure, LineChart, LineLegend, ScatterChart, SERIES, type Dot, type Line } from "@/components/research-charts"
import { TrainingFigure } from "@/components/training-figure"
import { VOICETECX_ZH_TW as PAPER } from "@/lib/papers/voicetecx-zh-tw"
import { doiUrl } from "@/lib/research-paper"

/**
 * The VoiceTecx-zh-TW paper in short, in the format of every research page (components/research-paper.tsx,
 * docs/RESEARCH_FORMAT.md). Every number is the paper's own: https://doi.org/10.5281/zenodo.25640076. Every claim
 * stands with what was tested and with where others are ahead; never "the best", never "more accurate than Breeze"
 * (tecxmate/voicetecx docs/launch/OPEN-MODEL.md).
 */

/** The app that runs the model. */
const APP = { name: "VoiceTecx", href: "/products/voicetecx" }

type Bi = { en: ReactNode; zh: ReactNode }

// Real outputs of both models on the author's recordings (the paper's graphical abstract). The marks are apart, to show them.
const SAID: { plain: string; marked: string[] }[] = [
  { plain: "這個專案的 deadline 是下禮拜五大家有問題嗎", marked: ["這個專案的 deadline 是下禮拜五", "，", "大家有問題嗎", "？"] },
  { plain: "我們明天下午三點開會記得帶 powerpoint", marked: ["我們明天下午三點開會", "，", "記得帶 PowerPoint", "。"] },
  { plain: "他在公園裡散步看到一隻小狗在草地上跑", marked: ["他在公園裡散步", "，", "看到一隻小狗在草地上跑", "。"] },
]

// ML2021, 500 clips of real lectures at a university in Taiwan, errors per 100 characters and English words, each model in its better
// setting (section VI-G, Fig. 5; recomputed from outputs/ml2021-counts.jsonl in the paper's repository). `near`: trained on
// recordings of the same course.
const LECTURES: { name: string; errors: string; ours?: boolean; near?: boolean }[] = [
  { name: "TEA-ASR-1.1", errors: "4.82", near: true },
  { name: "Breeze-ASR-25", errors: "5.20" },
  { name: "VoiceTecx-zh-TW", errors: "5.54", ours: true },
  { name: "TEA-ASR-1.1-mini", errors: "5.68", near: true },
  { name: "Qwen3-ASR 1.7B", errors: "7.45" },
  { name: "Qwen3-ASR 0.6B", errors: "7.79" },
  { name: "Whisper large-v3", errors: "7.82" },
  { name: "helioslm-asr-tw v6m", errors: "8.63" },
  { name: "helioslm-asr-tw v5", errors: "8.97" },
  { name: "Paraformer-zh", errors: "10.52" },
  { name: "SenseVoice-Small", errors: "11.11" },
]

const DATA: { name: string; href: string; what: Bi }[] = [
  { name: "FLEURS", href: "https://huggingface.co/datasets/google/fleurs", what: { en: "Read sentences, Mandarin and English", zh: "朗讀句子，華語與英文" } },
  { name: "Common Voice zh-TW", href: "https://commonvoice.mozilla.org/zh-TW/datasets", what: { en: "Volunteers from Taiwan reading aloud", zh: "臺灣志工朗讀的錄音" } },
  { name: "CSZS zh-en", href: "https://huggingface.co/datasets/ky552/cszs_zh_en", what: { en: "Mandarin and English in one sentence, synthetic voices", zh: "一句話裡中英夾雜，合成語音" } },
  { name: "ML2021", href: "https://huggingface.co/datasets/ky552/ML2021_ASR_ST", what: { en: "University lectures in Mandarin and English", zh: "大學課程錄音，中英夾雜" } },
]

const PANEL = "bg-panel p-5 max-sm:px-4 md:p-6"

function Arrow() {
  return (
    <div className="flex items-center justify-center text-muted-foreground" aria-hidden="true">
      <ArrowRight className="hidden h-5 w-5 lg:block" /><ArrowDown className="h-5 w-5 lg:hidden" />
    </div>
  )
}

function Bars({ label, rows, max = 100 }: { label: string; rows: [string, number, boolean][]; max?: number }) {
  return (
    <div>
      <p className="text-sm font-semibold text-foreground">{label}</p>
      {rows.map(([name, v, ours]) => (
        <div key={name} className="mt-2">
          <div className="flex items-baseline justify-between text-sm">
            <span className={ours ? "font-semibold text-foreground" : "text-muted-foreground"}>{name}</span>
            <span className={`tabular-nums ${ours ? "font-semibold text-primary-dark dark:text-primary-light" : "text-muted-foreground"}`}>{v > 90 ? v.toFixed(1) : v}</span>
          </div>
          <div className="mt-1 h-2.5 rounded-full bg-foreground/[0.07]" aria-hidden="true">
            <div className={`h-full rounded-full ${ours ? "bg-primary" : "bg-[#f59b00]"}`} style={{ width: `${(v / max) * 100}%` }} />
          </div>
        </div>
      ))}
    </div>
  )
}

/** The paper's graphical abstract, drawn here so that it is sharp, fits a phone and speaks both languages. */
function GraphicalAbstract({ zh }: { zh: boolean }) {
  const b = (en: string, z: string) => (zh ? z : en)
  const step = "text-lg font-semibold text-foreground"
  return (
    <figure className="mt-10 max-sm:-mx-4">
      <div className="grid items-stretch gap-2 lg:grid-cols-[1fr_auto_1fr_auto_1fr]">
        <div className={PANEL}>
          <p className={step}>{b("Lack of punctuation", "缺少標點")}</p>
          <p className="mt-1 text-sm text-muted-foreground">{b("MediaTek Breeze-ASR-25 writes", "聯發科 Breeze-ASR-25 寫出")}</p>
          <ul className="mt-4 space-y-2" lang="zh-Hant">
            {SAID.map((x) => <li key={x.plain} className="border-l-4 border-[#f59b00] bg-card px-3 py-2 text-[15px] leading-7 text-foreground">{x.plain}</li>)}
          </ul>
        </div>
        <Arrow />
        <div className={PANEL}>
          <p className={step}>{b("Punctuation fine-tuning", "標點微調")}</p>
          <p className="mt-4 bg-card px-3 py-2 text-center text-[15px] text-muted-foreground">{b("The audio encoder stays frozen", "編碼器（encoder）凍結")}</p>
          <ArrowDown className="mx-auto my-1.5 h-4 w-4 text-muted-foreground" aria-hidden="true" />
          <p className="bg-primary px-3 py-2 text-center text-[15px] font-semibold text-white">{b("LoRA adapters train the decoder", "LoRA 訓練解碼器（decoder）")}</p>
          <p className="mt-5 text-sm text-foreground">{b("From 43.9 hours of public and synthetic speech:", "用了 43.9 小時的公開錄音與合成語音：")}</p>
          <div className="mt-2 flex h-3 overflow-hidden rounded-full" aria-hidden="true">
            {[["#6b3fcc", 28], ["#8c52ff", 8.2], ["#b394ff", 3.9], ["#d9c8ff", 3.8]].map(([c, h]) => <span key={c} style={{ background: c as string, width: `${(Number(h) / 43.9) * 100}%` }} />)}
          </div>
          <ul className="mt-3 space-y-1 text-sm text-muted-foreground">
            {([["#6b3fcc", "Common Voice zh-TW", "Common Voice zh-TW", "28.0"], ["#8c52ff", "FLEURS, English", "FLEURS 英文", "8.2"], ["#b394ff", "Synthetic Taiwan Mandarin", "合成臺灣華語", "3.9"], ["#d9c8ff", "Mixed with English, synthetic", "中英夾雜，合成語音", "3.8"]] as const).map(([c, en, z, h]) => (
              <li key={en} className="flex items-center gap-2"><span className="h-2.5 w-2.5 shrink-0" style={{ background: c }} aria-hidden="true" /><span className="flex-1">{b(en, z)}</span><span className="tabular-nums">{h} {b("h", "小時")}</span></li>
            ))}
          </ul>
        </div>
        <Arrow />
        <div className={PANEL}>
          <p className={step}>{b("Punctuation in the result", "結果含標點")}</p>
          <p className="mt-1 text-sm text-muted-foreground">{b("VoiceTecx-zh-TW writes", "VoiceTecx-zh-TW 寫出")}</p>
          <ul className="mt-4 space-y-2" lang="zh-Hant">
            {SAID.map((x) => (
              <li key={x.plain} className="border-l-4 border-primary bg-card px-3 py-2 text-[15px] leading-7 text-foreground">
                {x.marked.map((m, i) => (i % 2 ? <span key={i} className="bg-primary/20 font-semibold text-primary-dark dark:text-primary-light">{m}</span> : m))}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className={`${PANEL} mt-2 grid gap-8 md:grid-cols-2`}>
        <Bars label={b("Punctuation F1", "標點 F1")} rows={[["Breeze-ASR-25", 1, false], ["VoiceTecx-zh-TW", 84, true]]} />
        <Bars label={b("Word accuracy, 100 − MER", "字詞正確率，100 − MER")} rows={[["Breeze-ASR-25", 94.6, false], ["VoiceTecx-zh-TW", 95, true]]} />
      </div>
      <figcaption className="mt-3 text-sm leading-relaxed text-muted-foreground max-sm:px-4">
        {b(
          "The sentences are real outputs of both models on our own recordings. Scores out of 100 on the 349 clips of the FLEURS Mandarin test split, without a prompt. The difference in word accuracy is not significant (p = 0.17); the difference in punctuation F1 is (p < 0.001).",
          "句子是兩套模型辨識我們自己錄音的實際結果。分數滿分 100，來自 FLEURS 華語測試集的 349 段錄音，不加提示詞。字詞正確率的差異不顯著（p = 0.17），標點 F1 的差異顯著（p < 0.001）。",
        )}
      </figcaption>
    </figure>
  )
}

// Fig. 1: seven systems on the Chinese test sets, in the order of the paper. The punctuation model only adds marks to the
// output of Breeze and Whisper, so it has a row only where marks are scored. The paper's CV 300 F1 is left out: that set
// cannot measure punctuation (267 of its 300 references hold no mark).
const NAMES = ["Breeze-ASR-25", "Whisper large-v3-turbo", "Breeze + Whisper", "VoiceTecx-zh-TW", "macOS dictation", "Apple SpeechAnalyzer"]
const PANELS: { title: Bi; better: "lower" | "higher"; max: number; digits: number; values: number[]; marked?: string; three?: number }[] = [
  { title: { en: "CV 300, CER (%)", zh: "CV 300，CER（%）" }, better: "lower", max: 10, digits: 1, values: [6.0, 7.9, 6.0, 4.9, 9.1, 7.8] },
  { title: { en: "CV16 500, MER (%)", zh: "CV16 500，MER（%）" }, better: "lower", max: 10, digits: 1, values: [5.9, 7.2, 5.9, 5.5, 6.3, 7.4] },
  { title: { en: "FLEURS, MER (%)", zh: "FLEURS，MER（%）" }, better: "lower", max: 12, digits: 1, values: [5.4, 5.6, 5.4, 5.0, 11.6, 7.8] },
  { title: { en: "CSZS 500, MER (%)", zh: "CSZS 500，MER（%）" }, better: "lower", max: 52, digits: 1, values: [12.9, 21.2, 12.5, 9.7, 51.1, 36.5], marked: "†" },
  { title: { en: "FLEURS, punctuation F1", zh: "FLEURS，標點 F1" }, better: "higher", max: 100, digits: 0, values: [1, 10, 78, 84, 17, 70], three: 86 },
  { title: { en: "Author's voice, punctuation F1", zh: "作者錄音，標點 F1" }, better: "higher", max: 100, digits: 0, values: [64, 82, 84, 84, 34, 70] },
  { title: { en: "Author's voice, CER (%)", zh: "作者錄音，CER（%）" }, better: "lower", max: 16, digits: 1, values: [7.2, 9.2, 7.2, 7.7, 12.8, 15.5] },
]

function Fig1({ zh }: { zh: boolean }) {
  const b = (en: string, z: string) => (zh ? z : en)
  return (
    <ChartFigure
      title={b("Error rates and punctuation on the Chinese test sets", "中文測試集的錯誤率與標點")}
      sub={b("Author's voice after the app's text layer; all others raw output.", "作者錄音為經過 App 文字處理後的結果，其餘為原始輸出。")}
      note={b("After Fig. 1 of the paper. † In-domain for VoiceTecx-zh-TW. Without the text layer, Breeze-ASR-25 scores 9 in punctuation on the author's voice.", "依論文圖 1 繪製。† 對 VoiceTecx-zh-TW 屬於訓練領域內。未經文字處理時，Breeze-ASR-25 在作者錄音上的標點為 9 分。")}
    >
      <BarPanels
        panels={PANELS.map((p) => {
          const rows = p.values.map((value, i) => ({ name: i === 4 ? b(NAMES[i], "macOS 聽寫") : NAMES[i], value, ours: i === 3, mark: i === 3 ? p.marked : undefined }))
          if (p.three) rows.splice(3, 0, { name: b("Three-model pipeline", "三模型流程"), value: p.three, ours: false, mark: undefined })
          return { title: b(p.title.en as string, p.title.zh as string), better: p.better, max: p.max, digits: p.digits, rows }
        })}
      />
    </ChartFigure>
  )
}

// Fig. 2. `at`: the accuracy as drawn in the paper's PDF, with one more digit than its text, so that the circles stand
// where they stand in the paper. The numbers people read are the text's.
const MAKERS = { mediatek: "#f29900", openai: "hsl(var(--foreground))", tecxmate: "#8c52ff", apple: "#8a8a90" }

function Fig2({ zh }: { zh: boolean }) {
  const b = (en: string, z: string) => (zh ? z : en)
  const M = MAKERS, both: [string, string] = [M.mediatek, M.openai], none = b(", no prompt", "，無提示詞"), five = b("VoiceTecx-zh-TW, 5-bit", "VoiceTecx-zh-TW，5 位元")
  const pair = b("Breeze + Whisper (two models)", "Breeze + Whisper（兩套模型）")
  const two = (n: number) => Math.round(n * 10) / 10
  const rows: [string, string, string, string, string][] = [
    ["VoiceTecx-zh-TW", "94.8", "84.1", "83.9", "1.7 GB"],
    [five, "95.1", "84.1", "83.8", "1.1 GB"],
    ["Breeze + Whisper", "94.7", "85.5", "77.6", "2.5 GB"],
    ["Whisper large-v3-turbo", "94.0", "85.4", "10", "0.9 GB"],
    ["Breeze-ASR-25", "94.7", "14.8", "1", "1.7 GB"],
    ["Apple SpeechAnalyzer", "92.2", "69.9", "–", "0.37 GB"],
    [b("macOS dictation", "macOS 聽寫"), "88.4", "16.7", "–", "0.37 GB"],
  ]
  return (
    <ChartFigure
      title={b("Accuracy and punctuation of each system, FLEURS Mandarin", "各系統的正確率與標點，FLEURS 華語")}
      sub={b("349 clips, raw output. The upper right is best; a larger circle is a larger model.", "349 段錄音，原始輸出。越靠右上越好，圓越大代表模型越大。")}
      note={b("After Fig. 2 of the paper. Accuracy gaps under one point lie inside the 95% intervals. The prompt is the app's; the two Apple systems take none. macOS dictation (88.4%, F1 16.7) lies to the left of the chart.", "依論文圖 2 繪製。1 個百分點以內的正確率差距都落在 95% 信賴區間內。提示詞指 App 使用的提示詞，Apple 的兩套系統不接受。macOS 聽寫（88.4%，F1 16.7）在圖的左側範圍之外。")}
    >
      <ScatterChart
        label={b("Accuracy against punctuation F1 for each system; the numbers are in the table below", "各系統的正確率與標點 F1，數字列在下方表格")}
        x={{ min: 91.8, max: 95.4, ticks: [92, 93, 94, 95], title: b("Accuracy, % (100 − MER)", "正確率，%（100 − MER）") }}
        y={{ ticks: [0, 25, 50, 75, 100], title: b("Punctuation F1", "標點 F1") }}
        words={{ full: b("With prompt", "有提示詞"), hollow: b("No prompt", "無提示詞"), x: b("accuracy", "正確率"), y: b("punctuation F1", "標點 F1") }}
        legend={[{ name: "MediaTek", color: M.mediatek }, { name: "OpenAI", color: M.openai }, { name: "TECXMATE", color: M.tecxmate }, { name: "Apple", color: M.apple }]}
        dots={[
          { name: `${pair}${none}`, x: 94.58, y: 77.6, size: 2.5, color: both, hollow: true },
          { name: pair, x: 94.7, y: 85.5, size: 2.5, color: both, label: { text: pair, row: 0 } },
          { name: "Whisper large-v3-turbo", x: 94.05, y: 85.4, size: 0.9, color: M.openai, label: { text: "Whisper large-v3-turbo", place: "left" } },
          { name: `Whisper large-v3-turbo${none}`, x: 94.38, y: 10, size: 0.9, color: M.openai, hollow: true, label: { text: `Whisper${none}`, place: "left", lift: 5 } },
          { name: "Breeze-ASR-25", x: 94.67, y: 14.8, size: 1.7, color: M.mediatek, label: { text: "Breeze-ASR-25", place: "above" } },
          { name: `Breeze-ASR-25${none}`, x: 94.57, y: 1, size: 1.7, color: M.mediatek, hollow: true, label: { text: `Breeze-ASR-25${none}`, place: "left", lift: 9 } },
          { name: "Apple SpeechAnalyzer", x: 92.17, y: 69.9, size: 0.37, color: M.apple, label: { text: "Apple SpeechAnalyzer", place: "right" } },
          { name: `VoiceTecx-zh-TW${none}`, x: 94.97, y: 83.9, size: 1.7, color: M.tecxmate, hollow: true },
          { name: `${five}${none}`, x: 95.11, y: 83.8, size: 1.1, color: M.tecxmate, hollow: true },
          { name: "VoiceTecx-zh-TW", x: 94.77, y: 84.1, size: 1.7, color: M.tecxmate, label: { text: "VoiceTecx-zh-TW", row: 1, bold: true } },
          { name: five, x: 95.1, y: 84.1, size: 1.1, color: M.tecxmate, label: { text: five, row: 2, bold: true } },
        ].map((d) => ({ ...d, shown: two(d.x) }) as Dot)}
      />
      <details className="group mt-6 border-t border-border text-[13px] text-foreground/85 max-sm:-mb-3 sm:-mb-4">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between text-[15px] font-semibold text-foreground [&::-webkit-details-marker]:hidden">
          {b("All numbers", "所有數字")}
          <ChevronDown className="h-5 w-5 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
        </summary>
        <table className="w-full tabular-nums">
          <thead>
            <tr className="border-b border-border text-left">
              {[b("System", "系統"), b("Accuracy, %", "正確率 %"), "F1", b("F1, no prompt", "F1，無提示詞"), b("Size", "大小")].map((h, i) => <th key={h} scope="col" className={`py-2 align-bottom ${i ? "pl-2 text-right" : ""}`}>{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r[0]} className="border-b border-border">
                {r.map((c, i) => (i ? <td key={i} className="whitespace-nowrap py-2 pl-2 text-right">{c}</td> : <th key={i} scope="row" className="py-2 text-left font-normal">{c}</th>))}
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </ChartFigure>
  )
}

// Fig. 4. The loss is read from the drawing in the paper's PDF: [epoch, loss], every 20 steps. The other values are Table 7's.
const LOSS: [number, number][][] = [
  [[0.002,0.604],[0.042,0.521],[0.083,0.179],[0.125,0.140],[0.167,0.097],[0.208,0.092],[0.250,0.098],[0.292,0.102],[0.333,0.083],[0.375,0.110],[0.417,0.114],[0.458,0.099],[0.500,0.101],[0.542,0.093],[0.583,0.115],[0.625,0.085],[0.667,0.088],[0.708,0.100],[0.750,0.096],[0.792,0.074],[0.833,0.106],[0.875,0.073],[0.917,0.096],[0.958,0.082],[1.000,0.082]],
  [[0.002,0.604],[0.042,0.594],[0.083,0.321],[0.125,0.168],[0.167,0.112],[0.208,0.103],[0.250,0.105],[0.292,0.107],[0.333,0.088],[0.375,0.114],[0.417,0.116],[0.458,0.100],[0.500,0.103],[0.542,0.095],[0.583,0.119],[0.625,0.089],[0.667,0.092],[0.708,0.107],[0.750,0.100],[0.792,0.080],[0.833,0.113],[0.875,0.080],[0.917,0.103],[0.958,0.091],[1.000,0.092]],
  [[0.002,0.679],[0.031,0.612],[0.061,0.419],[0.092,0.265],[0.122,0.261],[0.152,0.217],[0.182,0.190],[0.213,0.171],[0.243,0.206],[0.274,0.173],[0.304,0.159],[0.335,0.192],[0.365,0.149],[0.395,0.175],[0.425,0.170],[0.456,0.196],[0.486,0.165],[0.517,0.169],[0.547,0.148],[0.578,0.144],[0.608,0.145],[0.638,0.170],[0.668,0.162],[0.699,0.145],[0.729,0.184],[0.760,0.145],[0.790,0.169],[0.821,0.149],[0.851,0.147],[0.882,0.161],[0.912,0.161],[0.942,0.146],[0.972,0.152],[1.003,0.154],[1.033,0.129],[1.064,0.115],[1.094,0.131],[1.125,0.133],[1.155,0.121],[1.185,0.139],[1.216,0.123],[1.246,0.125],[1.277,0.134],[1.307,0.155],[1.338,0.114],[1.368,0.118],[1.398,0.112],[1.428,0.132],[1.459,0.158],[1.489,0.122],[1.520,0.126],[1.550,0.131],[1.581,0.114],[1.611,0.124],[1.642,0.112],[1.672,0.143],[1.702,0.139],[1.732,0.116],[1.763,0.129],[1.793,0.114],[1.824,0.118],[1.854,0.132],[1.885,0.113],[1.915,0.107],[1.945,0.134],[1.975,0.138]],
  [[0.002,0.575],[0.035,0.632],[0.071,0.399],[0.106,0.219],[0.141,0.156],[0.176,0.161],[0.212,0.166],[0.247,0.141],[0.282,0.145],[0.318,0.169],[0.353,0.177],[0.388,0.128],[0.423,0.130],[0.458,0.137],[0.494,0.107],[0.529,0.155],[0.565,0.145],[0.600,0.140],[0.635,0.132],[0.670,0.126],[0.705,0.138],[0.741,0.123],[0.776,0.136],[0.812,0.127],[0.847,0.131],[0.882,0.126],[0.917,0.164],[0.952,0.113],[0.988,0.119],[1.023,0.122],[1.058,0.106],[1.094,0.117],[1.128,0.102],[1.164,0.097],[1.199,0.100],[1.235,0.141],[1.270,0.104],[1.305,0.101],[1.341,0.112],[1.375,0.116],[1.411,0.097],[1.446,0.105],[1.482,0.119],[1.517,0.127],[1.552,0.103],[1.587,0.108],[1.622,0.108],[1.658,0.110],[1.693,0.142],[1.728,0.108],[1.764,0.124],[1.799,0.115],[1.834,0.091],[1.869,0.105],[1.905,0.126],[1.940,0.095],[1.975,0.114]],
]

function Fig4({ zh }: { zh: boolean }) {
  const b = (en: string, z: string) => (zh ? z : en)
  const runs = [
    { name: b("Run 1", "第 1 次"), color: SERIES.grey, dashed: true },
    { name: b("Run 2", "第 2 次"), color: SERIES.orange },
    { name: b("Run 3", "第 3 次"), color: SERIES.cyan },
    { name: b("Run 4, VoiceTecx-zh-TW", "第 4 次，VoiceTecx-zh-TW"), short: b("Run 4", "第 4 次"), color: SERIES.violet },
  ]
  const kept = [undefined, undefined, 2, 1]
  const lines = (values: (number[] | null)[], mark = true): Line[] =>
    runs.flatMap((r, i) => (values[i] ? [{ ...r, points: values[i]!.map((v, e): [number, number] => [e, v]), kept: mark ? kept[i] : undefined }] : []))
  const epochs: [number, string][] = [0, 1, 2].map((e) => [e, `epoch ${e}`])
  const x = { min: 0, max: 2, ticks: epochs }
  const f1 = b("Development punctuation F1", "開發集標點 F1"), rise = b("Rise in development CER (points)", "開發集 CER 上升（百分點）"), mixed = b("Code-switched MER, CSZS 500 (%)", "中英夾雜 MER，CSZS 500（%）"), loss = b("Training loss", "訓練損失")
  return (
    <ChartFigure
      title={b("Training of the four runs", "四次訓練的過程")}
      sub={b("Epoch 0 is Breeze-ASR-25.", "epoch 0 為 Breeze-ASR-25。")}
      note={b("After Fig. 4 and Table 7 of the paper. The development sets differ between the runs, so CER is the rise over Breeze-ASR-25 on the same windows. A run stops at its limit: 0.2 points for runs 1 and 2, 0.5 for runs 3 and 4. Run 1 was not tested on CSZS 500.", "依論文圖 4 與表 7 繪製。各次的開發集不同，因此 CER 以相對於 Breeze-ASR-25 在相同視窗上的上升幅度表示。上升超過門檻就停止：第 1、2 次為 0.2 個百分點，第 3、4 次為 0.5。第 1 次沒有在 CSZS 500 上測試。")}
    >
      <LineLegend items={runs} kept={b("The epoch kept", "採用的 epoch")} />
      <div className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
        <LineChart title={loss} label={loss} digits={2} x={x} y={{ min: 0, max: 0.7, ticks: [0, 0.2, 0.4, 0.6] }} lines={runs.map((r, i) => ({ ...r, points: LOSS[i] }))} />
        <LineChart title={f1} label={f1} digits={1} x={x} y={{ min: 0, max: 100, ticks: [0, 25, 50, 75, 100] }} lines={lines([[0, 97.4], [0, 96.8], [14.4, 88.1, 88.5], [11.5, 91.3, 90.7]])} />
        <LineChart title={rise} label={rise} digits={2} x={x} y={{ min: 0, max: 1, ticks: [0, 0.2, 0.4, 0.6, 0.8, 1] }} refs={[{ at: 0.2, name: b("limit, runs 1–2", "第 1–2 次門檻"), below: true }, { at: 0.5, name: b("limit, runs 3–4", "第 3–4 次門檻") }]} lines={lines([[0, 0.89], [0, 0.43], [0, 0.1, 0.37], [0, 0.49, 0.7]])} />
        <LineChart title={mixed} label={mixed} digits={2} x={x} y={{ min: 6, max: 15, ticks: [6, 9, 12, 15] }} refs={[{ at: 12.93, name: "Breeze-ASR-25" }]} lines={lines([null, [12.93, 13.7], [12.93, 8.87, 8.6], [12.93, 9.66, 9.53]])} />
      </div>
    </ChartFigure>
  )
}

export function ZhTwPaper() {
  const { language } = useLanguage()
  const zh = language === "zh"
  const b = (en: ReactNode, z: ReactNode) => (zh ? z : en)
  return (
    <PaperPage
      paper={PAPER}
      lead={b(
        "Speech-to-text model for Taiwan Mandarin. A decoder-only LoRA fine-tune of Breeze-ASR-25 that writes the words and the punctuation in one pass.",
        "臺灣華語語音轉文字模型。以 Breeze-ASR-25 為基礎，只在解碼器上進行 LoRA 微調，一次辨識就寫出文字與標點。",
      )}
      graphicalAbstract={<GraphicalAbstract zh={zh} />}
      product={{
        button: { href: APP.href, label: { en: `${APP.name} for Mac`, zh: `${APP.name} Mac 版` } },
        title: b("Try it on your Mac", "在你的 Mac 上試試看"),
        line: b(`${APP.name} types what you say in any app, on your own computer.`, `${APP.name} 在你自己的電腦上，把你說的話打進任何 App。`),
        links: [
          { href: APP.href, label: b(`See the ${APP.name} app`, `看 ${APP.name} App`) },
          { href: "/research/voicetecx", label: b("All our test results", "所有測試結果") },
        ],
      }}
      sections={{
        abstract: (
          <>
          <P>{b(
            <>MediaTek Research&rsquo;s <a className={A} href="https://huggingface.co/MediaTek-Research/Breeze-ASR-25" target="_blank" rel="noopener noreferrer">Breeze-ASR-25</a>, fine-tuned from OpenAI Whisper large-v2, recognizes Taiwan Mandarin and Mandarin–English code-switching more accurately than general-purpose Whisper models, but it writes almost no punctuation in Chinese. VoiceTecx-zh-TW teaches it Taiwan-style punctuation by training low-rank adapters (LoRA) on the decoder only, on 43.9 hours of public and synthetic speech.</>,
            <>聯發創新基地的 <a className={A} href="https://huggingface.co/MediaTek-Research/Breeze-ASR-25" target="_blank" rel="noopener noreferrer">Breeze-ASR-25</a> 由 OpenAI Whisper large-v2 微調而來，辨識臺灣華語與中英夾雜語音比一般 Whisper 模型準確，但中文輸出幾乎沒有標點。VoiceTecx-zh-TW 只在解碼器（decoder）上訓練低秩適應（LoRA）層，以 43.9 小時的公開語音與合成語音，讓模型學會臺灣慣用的標點。</>,
          )}</P>
          <P>{b(
            "Punctuation F1 rises from 1 to 84 on FLEURS Mandarin and from 3 to 86 on the author's voice. A paired bootstrap finds no significant difference in word accuracy from Breeze-ASR-25 on any Mandarin test outside the training domain (p > 0.14). The gain in punctuation F1 is significant on every test with punctuated references (p < 0.001). One model file of 1.7 GB takes the place of three with 2.8 GB in total.",
            "標點 F1 在 FLEURS 華語測試上由 1 提高到 84，在作者本人的錄音上由 3 提高到 86。成對拔靴法（paired bootstrap）檢定顯示，在訓練領域以外的所有華語測試中，字詞正確率與 Breeze-ASR-25 沒有顯著差異（p > 0.14）；在參考文本含標點的所有測試中，標點 F1 的提升都達顯著（p < 0.001）。原本合計 2.8 GB 的三個模型檔，由一個 1.7 GB 的檔案取代。",
          )}</P>
          </>
        ),
        motivation: (
          <>
          <P>{b(
            "On one native speaker's read speech, Breeze-ASR-25 makes 22% fewer character errors than Whisper large-v3-turbo (CER 7.2% against 9.2%). Its raw punctuation F1 on the same speaker is 9 out of 100. In English, Breeze-ASR-25 punctuates as Whisper does (F1 82), so the missing Chinese marks most likely come from the unpunctuated Chinese transcripts it was fine-tuned on.",
            "在一位母語者的朗讀錄音上，Breeze-ASR-25 的字元錯誤比 Whisper large-v3-turbo 少 22%（CER 7.2% 比 9.2%），但同一批錄音的原始標點 F1 只有 9 分（滿分 100）。它的英文標點與 Whisper 相當（F1 82），因此中文缺少標點，很可能是因為微調時使用的中文文本本身沒有標點。",
          )}</P>
          <P>{b(
            "The app solved this with a pipeline of three models: Breeze-ASR-25 for the characters, Whisper large-v3-turbo on the same audio for the marks, an alignment step that merges them, and a small text model for the marks Whisper missed. That costs a second decoding pass for every utterance, 2.8 GB of files and about 1 GB more memory. The research question is whether the recognizer can learn the marks itself and keep its words.",
            "App 原本以三套模型的流程解決：Breeze-ASR-25 負責文字，Whisper large-v3-turbo 辨識同一段錄音以取得標點，再經對齊合併，最後由一套小型文字模型補上 Whisper 遺漏的標點。代價是每句話要多解碼一次、模型檔共 2.8 GB，記憶體也多用約 1 GB。本研究要探討的是：語音模型能否自己學會標點，同時保持原有的字詞正確率。",
          )}</P>
          </>
        ),
        data: (
          <>
          <P>{b(
            "All training audio is public or generated by us. No recordings from the app's users are used. Clips are joined into windows of one to six clips from one speaker, up to 28 seconds long, with 0.3 to 0.8 seconds of silence between them, so that the model learns where one sentence ends and the next begins.",
            "訓練語音全部來自公開資料或由我們合成，沒有使用任何 App 使用者的錄音。同一位說話者的一到六段錄音會接成一個訓練視窗，最長 28 秒，段落之間留 0.3 到 0.8 秒的靜音，讓模型學會一句話在哪裡結束、下一句從哪裡開始。",
          )}</P>
        <Table
          head={[b("Source", "來源"), b("Content", "內容"), b("Hours", "時數"), b("Punctuation target", "標點依據")]}
          text
          rows={[
            { cells: ["Common Voice zh-TW 27.0", b("Read Taiwan Mandarin, volunteers", "志工朗讀的臺灣華語"), "28.0", b("Marks of the prompt, aligned onto Breeze's words", "將朗讀文本的標點對齊到 Breeze 的文字")] },
            { cells: ["FLEURS en_us", b("Read English", "朗讀英文"), "8.2", b("The transcript", "原始逐字稿")] },
            { cells: [b("Synthetic speech, BreezyVoice", "合成語音，BreezyVoice"), b("Selected Taiwan Mandarin sentences", "挑選過的臺灣華語句子"), "3.9", b("The sentence itself", "合成所用的句子")] },
            { cells: ["CSZS zh-en", b("Synthetic Mandarin–English code-switching", "合成的中英夾雜語音"), "3.8", b("The transcript, with Taiwan-style marks", "逐字稿，標點改為臺灣用法")] },
          ]}
          note={b("Training windows of run 4, the released model: 43.9 hours. At least 20% of the windows are English or mixed speech.", "第 4 次訓練（發布的模型）所用的訓練視窗，共 43.9 小時。至少 20% 的視窗是英文或中英夾雜。")}
        />
          <List items={[
            [b("Filter for synthetic speech.", "合成語音篩選。"), b("A clip is kept only if Breeze-ASR-25 transcribes it with a CER of 8% or less against its text. This left 2,086 of 5,881 clips.", "Breeze-ASR-25 辨識結果與原句的 CER 在 8% 以下才保留，5,881 段中留下 2,086 段。")],
            [b("Common Voice targets.", "Common Voice 標點。"), b("Speakers do not always read a prompt exactly. The words of Breeze-ASR-25 are kept, the marks of the prompt are aligned onto them, and clips that differ by more than 10% are dropped.", "說話者不一定完全照稿朗讀，所以文字採用 Breeze-ASR-25 的結果，再把文本的標點對齊上去；兩者差異超過 10% 的錄音不採用。")],
            [b("Hold-out.", "測試資料隔離。"), b("Training text that shares a 10-character Chinese span with a test sentence is dropped, and 3% of the speakers of each source form a development set. The one exception is the later CV16 500 sample: other speakers read most of its sentences in training. On its 105 clips with unseen sentences, the gap is similar (MER 10.1 against 10.7).", "只要與測試句有連續 10 個中文字相同，該訓練文本就會刪除；每個來源保留 3% 的說話者作為開發集。唯一的例外是後來加入的 CV16 500：其中多數句子，訓練資料裡有其他人讀過。只看句子從未出現的 105 段，差距相近（MER 10.1 比 10.7）。")],
          ]} />
          </>
        ),
        method: (
          <>
          <P>{b(
            "Punctuation is a decision about which tokens to write, and the encoder already represents the audio well. So only the decoder is changed. LoRA adapters are added to the query, key, value and output projections of its self-attention and cross-attention, and to both feed-forward layers. All other weights stay frozen, which also limits how far the model can drift from the words it already knows.",
            "標點取決於要寫出哪些 token，而編碼器（encoder）原本就能充分表示聲音，因此只調整解碼器。LoRA 層加在自注意力與交叉注意力的 query、key、value、output 投影，以及兩個前饋層；其餘權重全部凍結，也藉此限制模型偏離原本已學會的文字。",
          )}</P>
        <TrainingFigure zh={zh} loss={LOSS[3]} />
        <Table
          head={[b("Setting", "設定"), b("Value", "數值")]}
          text
          rows={[
            { cells: [b("Base model", "基礎模型"), b("Breeze-ASR-25, Whisper large-v2 architecture, 1.55 B parameters", "Breeze-ASR-25，Whisper large-v2 架構，15.5 億參數")] },
            { cells: [b("Trained parameters", "訓練參數"), b("34.1 M, 2.2% of the model", "3,410 萬，占模型 2.2%")] },
            { cells: ["LoRA", b("Rank 32, α = 64, dropout 0.05", "秩 32，α = 64，dropout 0.05")] },
            { cells: [b("Optimizer", "最佳化"), b("AdamW, learning rate 3 × 10⁻⁵ (10⁻⁴ in run 1), warm-up, cosine decay", "AdamW，學習率 3 × 10⁻⁵（第 1 次為 10⁻⁴），warm-up 加 cosine decay")] },
            { cells: [b("Batch", "批次"), b("32 windows, accumulated from 4 batches of 8", "32 個視窗，由 4 批、每批 8 個累積")] },
            { cells: [b("Early stopping", "提前停止"), b("Development CER rises by more than 0.5 points (0.2 in runs 1 and 2)", "開發集 CER 上升超過 0.5 個百分點（第 1、2 次為 0.2）")] },
            { cells: [b("Hardware", "硬體"), b("1 × NVIDIA RTX 3090, 24 GB; about 1.4 hours for run 4. The whole project rented it for 13.2 hours, about NT$170", "1 張 NVIDIA RTX 3090（24 GB），第 4 次訓練約 1.4 小時；整個計畫共租用 13.2 小時，約新台幣 170 元")] },
          ]}
          note={b("After training, the adapters are merged into the base weights, and the model is converted to ggml for whisper.cpp. The app loads the 8-bit file (q8_0).", "訓練後將 LoRA 層併入基礎權重，再轉成 whisper.cpp 使用的 ggml 格式。App 載入的是 8 位元版本（q8_0）。")}
        />
          <P>{b(
            "Half of the training windows carry the app's decoding prompt and half carry none, so the model works both ways. Because the encoder is frozen, its output can be computed once for each window and cached, about 3.8 MB a window, and an epoch then runs only the decoder.",
            "訓練視窗有一半帶有 App 的解碼提示詞，一半沒有，兩種情況模型都能使用。由於編碼器凍結，每個視窗的編碼結果只需計算一次並存成快取（約 3.8 MB），之後每個 epoch 只需執行解碼器。",
          )}</P>
          <Sub>{b("Four training runs", "四次訓練")}</Sub>
          <P>{b(
            "Every run learned punctuation within its first epoch. The rise in development CER decided when to stop. Run 2, without mixed speech, sometimes translated a code-switched sentence into one language, so run 3 added 8.0 hours of code-switched speech. Run 3 then wrote amounts in Chinese characters, so run 4 dropped the 126 utterances with such numbers and halved the weight of the rest. Run 4 after its first epoch is VoiceTecx-zh-TW.",
            "每次訓練都在第一個 epoch 內學會標點，何時停止則由開發集 CER 的上升幅度決定。第 2 次訓練沒有中英夾雜語音，模型有時會把夾雜的句子整句翻成單一語言，因此第 3 次加入 8.0 小時的夾雜語音。第 3 次改用中文數字寫金額，因此第 4 次刪去 126 句含這類數字的語音，其餘權重減半。第 4 次訓練的第一個 epoch 即為 VoiceTecx-zh-TW。",
          )}</P>
        <Fig4 zh={zh} />
          </>
        ),
        setup: (
          <>
          <P>{b("One script scores every system under the same rules. No test speaker appears in the training data.", "所有系統都由同一支程式、以同一套規則計分。測試的說話者都沒有出現在訓練資料中。")}</P>
        <Table
          head={[b("Test set", "測試集"), b("Speech", "語音"), b("Size", "數量")]}
          text
          rows={[
            { cells: [<X key="f" href={DATA[0].href}>FLEURS cmn</X>, b("Read Mandarin, mostly mainland speakers, punctuated references", "朗讀華語，說話者多來自中國大陸，參考文本有標點"), b("349 clips", "349 段")] },
            { cells: [<X key="c" href={DATA[1].href}>Common Voice zh-TW</X>, b("Read Taiwan Mandarin (CV 300 and CV16 500)", "朗讀臺灣華語（CV 300 與 CV16 500）"), b("300 and 500 clips", "300 段、500 段")] },
            { cells: [<X key="m" href={DATA[3].href}>ML2021</X>, b("Spontaneous university lectures in Mandarin and English, one lecturer", "臺灣大學課程的自然口語，中英夾雜，同一位講者"), b("500 clips", "500 段")] },
            { cells: [<X key="z" href={DATA[2].href}>CSZS zh-en</X>, b("Synthetic code-switching; in-domain for our model", "合成的中英夾雜語音；對我們的模型屬於訓練領域內"), b("500 clips", "500 段")] },
            { cells: [b("FLEURS en_us", "FLEURS en_us"), b("Read English, punctuated references", "朗讀英文，參考文本有標點"), b("350 clips", "350 段")] },
            { cells: [b("Author's voice", "作者本人錄音"), b("Everyday dictation, one male native speaker", "日常聽寫，一位男性母語者"), b("25 Mandarin, 5 English sentences", "華語 25 句、英文 5 句")] },
          ]}
          note={b("Run on an Apple M5 MacBook Pro with 16 GB of memory, except CV 300, which ran on the RTX 3090 for our model.", "於 Apple M5 MacBook Pro（16 GB 記憶體）上執行；CV 300 中我們的模型則在 RTX 3090 上執行。")}
        />
          <List items={[
            ["CER, WER, MER.", b("Character error rate for Chinese, word error rate for English, and mixed error rate, which counts each Chinese character and each English word as one unit.", "中文用字元錯誤率（CER），英文用詞錯誤率（WER）；混合錯誤率（MER）把每個中文字和每個英文字各算一個單位。")],
            [b("Punctuation F1.", "標點 F1。"), b("The harmonic mean of precision and recall over ，。、？！；：, matched by position after the characters are aligned. From 0 to 100.", "先對齊文字，再依位置比對 ，。、？！；：，取精確率與召回率的調和平均，範圍 0 到 100。")],
            [b("Significance.", "顯著性。"), b("A paired bootstrap resamples the outputs of both systems on the same clips 10,000 times, for a 95% interval and a two-sided p-value.", "以成對拔靴法，將兩套系統在相同錄音上的輸出重複抽樣 10,000 次，得到 95% 信賴區間與雙尾 p 值。")],
          ]} />
          </>
        ),
        results: (
          <>
          <Sub>{b("5.1 Accuracy and punctuation", "5.1 字詞正確率與標點")}</Sub>
          <P>{b(
            "On read speech, VoiceTecx-zh-TW made the fewest errors of the systems in the figure: CER 4.9% on CV 300, against 6.0% for the pipeline of Breeze and Whisper. On FLEURS without a prompt it reached a punctuation F1 of 84, against 1 for Breeze-ASR-25 and 10 for Whisper large-v3-turbo. The full pipeline of three models is 2 points higher there (86). On the author's voice, after the app's text layer, the pipeline makes slightly fewer errors (7.2% against 7.7%), and both reach 84 in punctuation.",
            "在朗讀語音上，VoiceTecx-zh-TW 是圖中錯誤最少的系統：CV 300 的 CER 為 4.9%，Breeze 加 Whisper 的流程為 6.0%。在不加提示詞的 FLEURS 上，標點 F1 為 84，Breeze-ASR-25 為 1，Whisper large-v3-turbo 為 10；完整的三模型流程則高 2 分（86）。在作者本人的錄音上，經過 App 的文字處理後，三模型流程的錯誤略少（7.2% 比 7.7%），兩者的標點同為 84。",
          )}</P>
        <Fig1 zh={zh} />
        <Fig2 zh={zh} />

          <Sub>{b("5.2 Significance against Breeze-ASR-25", "5.2 與 Breeze-ASR-25 的顯著性檢定")}</Sub>
          <P>{b("The aim was to change the punctuation and keep the words. On every Mandarin test outside the training domain, the difference in error rate is not significant.", "本研究的目標是改變標點、保留文字。在訓練領域以外的所有華語測試中，錯誤率的差異都不顯著。")}</P>
        <Table
          head={[b("Test", "測試"), b("Error rate difference (points)", "錯誤率差異（百分點）"), "p"]}
          rows={[
            { cells: [b("FLEURS Mandarin, no prompt", "FLEURS 華語，無提示詞"), "−0.40", "0.17"] },
            { cells: [b("FLEURS Mandarin, app prompt", "FLEURS 華語，App 提示詞"), "−0.09", "0.73"] },
            { cells: ["CV16 500", "−0.38", "0.19"] },
            { cells: [b("ML2021 lectures, app prompt", "ML2021 課程，App 提示詞"), "+0.34", "0.15"] },
            { cells: [b("Author's voice", "作者本人錄音"), "+0.24", "0.79"] },
            { cells: [b("CSZS 500, in-domain", "CSZS 500，訓練領域內"), "−3.26", "< 0.001"] },
            { cells: [b("FLEURS English (WER)", "FLEURS 英文（WER）"), "−1.00", "< 0.001"] },
          ]}
          note={b("VoiceTecx-zh-TW minus Breeze-ASR-25, raw outputs; a negative number means fewer errors for VoiceTecx-zh-TW.", "VoiceTecx-zh-TW 減 Breeze-ASR-25，原始輸出；負值代表 VoiceTecx-zh-TW 的錯誤較少。")}
        />

          <Sub>{b("5.3 Punctuation by mark", "5.3 各標點符號的表現")}</Sub>
          <P>{b(
            "The comma and the full stop make up 90% of the marks in FLEURS. VoiceTecx-zh-TW is careful with the full stop: 95% of those it writes are correct, but it finds fewer of them, because it often joins two sentences with a comma. It finds more of the enumeration commas (、) than the pipeline. When any mark at the right place counts, its pooled F1 rises from 82.4 to 91.3, so about half of its errors are the wrong mark at the right place.",
            "FLEURS 的標點有 90% 是逗號與句號。VoiceTecx-zh-TW 用句號較謹慎：寫出的句號有 95% 正確，但找到的較少，因為它常以逗號連接兩句話。它找到的頓號則比兩模型流程多。若只要求位置正確、不論符號，整體 F1 由 82.4 提高到 91.3，可見約有一半的錯誤是位置對、符號不對。",
          )}</P>
        <Table
          head={[b("Mark", "符號"), b("In references", "參考文本數量"), b("Pipeline P / R", "兩模型流程 P / R"), "VoiceTecx P / R"]}
          rows={[
            { cells: [b("， comma", "， 逗號"), "474", "76.8 / 83.8", "74.4 / 82.7"] },
            { cells: [b("。 full stop", "。 句號"), "422", "89.5 / 88.6", "95.4 / 83.4"] },
            { cells: [b("、 enumeration comma", "、 頓號"), "73", "87.3 / 65.8", "74.4 / 83.6"] },
          ]}
          note={b("Precision (P) and recall (R) in %, FLEURS with the app's prompt. Pipeline: Breeze-ASR-25 + Whisper large-v3-turbo. The other marks are too rare here to judge: neither system wrote a semicolon correctly, and there is only one question.", "精確率（P）與召回率（R），單位 %，FLEURS 加 App 提示詞。兩模型流程為 Breeze-ASR-25 加 Whisper large-v3-turbo。其他符號數量太少，無法判斷：兩者都沒有寫對分號，問句也只有一句。")}
        />

          <Sub>{b("5.4 English and mixed speech", "5.4 英文與中英夾雜")}</Sub>
          <P>{b(
            "This test checks whether fine-tuning made the model forget what it knew. On real lectures, the English words are as accurate as before within the intervals. On English read speech, the model is slightly better than the one it started from.",
            "這項測試檢查微調是否讓模型忘記原有能力。在真實課程錄音中，英文字的正確率與原本相近，落在信賴區間內；在英文朗讀上，則略優於原本的模型。",
          )}</P>
        <Table
          head={[b("System", "系統"), b("English, WER", "英文 WER"), b("Lectures, MER", "課程 MER"), b("English words in lectures, WER", "課程中英文字 WER")]}
          rows={[
            { cells: ["Breeze-ASR-25", "5.7", "5.2", "20.4"] },
            { cells: ["Breeze + Whisper", "5.1 *", "5.3", "22.5"] },
            { ours: true, cells: ["VoiceTecx-zh-TW", "4.7", "5.5", "20.8"] },
          ]}
          note={b("In %, lower is better. FLEURS en_us, 350 clips; ML2021, 500 clips. * Whisper large-v3-turbo alone, as the app uses it for English.", "單位 %，越低越好。FLEURS en_us 350 段；ML2021 500 段。＊只用 Whisper large-v3-turbo，與 App 處理英文的方式相同。")}
        />

          <Sub>{b("5.5 Size and speed", "5.5 大小與速度")}</Sub>
          <P>{b("The single model needs about 1 GB less memory. The wait is about the same, because the pipeline runs its two recognizers side by side.", "單一模型少用約 1 GB 記憶體。等待時間相近，因為原本的流程是兩套語音模型同時執行。")}</P>
        <Table
          head={[b("System", "系統"), b("Files", "檔案"), b("Memory", "記憶體"), b("Wait, median", "等待時間中位數")]}
          rows={[
            { cells: [b("Pipeline of three models", "三模型流程"), "2.8 GB", "3.1 GB", b("1.07 s", "1.07 秒")] },
            { cells: ["Breeze-ASR-25", "1.7 GB", "2.1 GB", b("1.09 s", "1.09 秒")] },
            { ours: true, cells: ["VoiceTecx-zh-TW", "1.7 GB", "2.1 GB", b("1.10 s", "1.10 秒")] },
          ]}
          note={b("Apple M5 MacBook Pro, 16 GB, on battery in Low Power Mode, 25 sentences. A 5-bit version of 1.1 GB scores the same within the 95% intervals.", "Apple M5 MacBook Pro（16 GB），使用電池並開啟低耗電模式，25 句。另有 1.1 GB 的 5 位元版本，分數在 95% 信賴區間內相同。")}
        />

          <Sub>{b("5.6 Error analysis", "5.6 錯誤分析")}</Sub>
        <Table
          head={[b("Case", "類型"), b("Reference", "參考文本"), "VoiceTecx-zh-TW", b("Pipeline", "兩模型流程")]}
          text
          rows={[
            { cells: [b("Lists", "列舉"), "金、銀、銅等", "金、銀、銅等", "金銀銅等"] },
            { cells: [b("Sentence ends", "句尾"), "組成部分。通常，老師", "組成部分，通常老師", "組成部分。通常，老師"] },
            { cells: [b("English names", "英文名稱"), "Scotturb 403 路", "Skoturb 403 路", "Skoda 403 路"] },
          ]}
          note={b("Examples from FLEURS, both with the app's prompt.", "FLEURS 的實例，兩者都使用 App 提示詞。")}
        />
          <P>{b(
            "Fine-tuning did not make the model less stable. Clips with output that is empty, far too short, far too long or repeated numbered 2 of 349 on FLEURS, 4 of 500 on CV16 500 and 2 of 500 on the lectures, against 1, 5 and 1 for Breeze-ASR-25.",
            "微調沒有讓模型變得不穩定。輸出空白、過短、過長或重複的錄音，在 FLEURS 349 段中有 2 段、CV16 500 有 4 段、課程錄音 500 段中有 2 段；Breeze-ASR-25 分別是 1、5、1 段。",
          )}</P>

          <Sub>{b("5.7 Comparison with other open models", "5.7 與其他開放模型的比較")}</Sub>
          <P>{b(
            "Nine more open models ran on the same clips. The ML2021 lectures are the closest of our public tests to how people in Taiwan speak at work: spontaneous, with English inside Mandarin sentences. VoiceTecx-zh-TW is among the most accurate we tested there. No model was significantly more accurate, and seven of the nine made significantly more errors (p < 0.001), with 35 to 68% of the English words wrong, against 20.8%.",
            "另外九套開放模型以相同錄音測試。在我們使用的公開測試中，ML2021 課程錄音最接近臺灣人工作時的說話方式：自然口語，中文句子裡夾著英文。VoiceTecx-zh-TW 在這項測試中名列前茅：沒有模型顯著比它準確，九套中有七套的錯誤顯著較多（p < 0.001），英文字錯誤率為 35% 到 68%，VoiceTecx-zh-TW 為 20.8%。",
          )}</P>
        <Table
          head={[b("Model", "模型"), b("ML2021 lectures, MER (%)", "ML2021 課程 MER（%）")]}
          rows={LECTURES.map((x) => ({ ours: x.ours, cells: [x.near ? `${x.name} *` : x.name, x.errors] }))}
          note={b("Lower is better. 500 clips, one lecturer, each model in its better setting, with or without the app's prompt. The differences among the first four are not significant against VoiceTecx-zh-TW. * Trained on recordings of the same course.", "越低越好。500 段錄音，同一位講者；每套模型取較好的設定，用或不用 App 的提示詞。前四名與 VoiceTecx-zh-TW 的差異都不顯著。＊訓練時用過同一門課的錄音。")}
        />
          <P>{b(
            "On read Common Voice speech, four models were significantly more accurate: Qwen3-ASR 1.7B (by 1.90 points), TEA-ASR-1.1 (2.40) and the two helioslm models (1.10 and 1.13). That test is in-domain for TEA-ASR and likely for helioslm. On the author's voice, none of the nine was more accurate in words, and Qwen3-ASR 1.7B wrote better punctuation (F1 92 against 86).",
            "在 Common Voice 朗讀語音上，有四套模型顯著較準確：Qwen3-ASR 1.7B（少 1.90 個百分點）、TEA-ASR-1.1（2.40），以及兩套 helioslm 模型（1.10 與 1.13）。這項測試對 TEA-ASR 屬於訓練領域內，對 helioslm 也很可能是。在作者本人的錄音上，九套模型的字詞都沒有更準確，但 Qwen3-ASR 1.7B 的標點較好（F1 92 比 86）。",
          )}</P>
          </>
        ),
        limitations: (
          <>
          <List items={[
            [b("One speaker for dictation.", "聽寫只有一位說話者。"), b("The everyday-dictation figures come from one adult male speaker and 30 sentences.", "日常聽寫的數字來自一位成年男性、30 句話。")],
            [b("Synthetic training speech.", "合成訓練語音。"), b("7.7 of the 43.9 hours are synthetic, and synthetic voices pause more regularly than people do.", "43.9 小時中有 7.7 小時是合成語音，而合成語音的停頓比真人規律。")],
            [b("Small test sets.", "測試集小。"), b("With 25 to 500 sentences in a set, one sentence can move a score by several points on the smaller sets.", "每個測試集只有 25 到 500 句；在較小的測試集上，一句話就可能讓分數變動好幾分。")],
            [b("Punctuation style.", "標點風格。"), b("The references follow Taiwan office style. Other acceptable choices count as errors.", "參考文本採臺灣公文與辦公用法，其他可接受的寫法也算錯誤。")],
            [b("Short windows.", "視窗較短。"), b("Windows are at most 28 seconds. Long dictation and meetings are not tested.", "訓練視窗最長 28 秒，沒有測試長時間聽寫與會議。")],
            [b("Not measured.", "尚未測試。"), b("Noisy rooms, far microphones, children's and older voices, regional accents, Taiwanese Hokkien, and Macs other than the M5.", "吵雜環境、遠距離麥克風、兒童與長者的聲音、各地口音、台語，以及 M5 以外的 Mac。")],
          ]} />
          </>
        ),
        future: (
          <>
          <P>{b(
            "The next steps are more speakers, ages and accents with spontaneous dictation, a larger share of real speech in training, the same decoder-only recipe for number style and for Taiwanese Hokkien, and a smaller distilled model for devices with less memory.",
            "後續方向包括：加入更多說話者、年齡層與口音的自然聽寫；提高真實語音在訓練資料中的比例；將只訓練解碼器的方法用於數字寫法與台語；以及蒸餾出較小的模型，供記憶體較少的裝置使用。",
          )}</P>
          </>
        ),
        release: (
          <>
        <Facts rows={[
              [b("Paper", "論文"), <><a className={A} href={PAPER.pdf} target="_blank" rel="noopener noreferrer">PDF</a>{b(" or the ", "，或")}<a className={A} href={doiUrl(PAPER.allVersions ?? PAPER.doi)} target="_blank" rel="noopener noreferrer">{b("publication page on Zenodo", "Zenodo 發表頁")}</a>{b(". Free to share under CC BY 4.0. It uses the app's earlier name, SkyTecx.", "。採 CC BY 4.0 授權，可自由分享。文中的 App 使用舊名 SkyTecx。")}</>],
              [b("Code and results", "程式碼與結果"), <><a className={A} href={PAPER.code} target="_blank" rel="noopener noreferrer">tecxmate/voicetecx-paper</a>{b(": the scoring script and what each system wrote on the public tests, so you can check our numbers. Apache 2.0.", "：計分程式，以及各系統在公開測試上的輸出，你可以自己驗證數字。Apache 2.0 授權。")}</>],
              [b("Test sets", "測試資料"), <ul key="d" className="space-y-2">{DATA.map((d) => <li key={d.name}><a className={A} href={d.href} target="_blank" rel="noopener noreferrer">{d.name}</a><span className="block text-sm text-muted-foreground sm:inline"> {zh ? d.what.zh : d.what.en}</span></li>)}</ul>],
              [b("Model", "模型"), b(`It runs in the ${APP.name} app. The weights are not public; the author provides them for research on request.`, `已用在 ${APP.name} App 中。模型權重沒有公開，研究用途可向作者索取。`)],
            ]} />
        <Thanks>{b("With thanks to MediaTek Research for Breeze-ASR-25 and BreezyVoice, the volunteers of Mozilla Common Voice, the authors of FLEURS, and GPUtw for the training machine.", "感謝聯發創新基地公開 Breeze-ASR-25 與 BreezyVoice、Mozilla Common Voice 的志工、FLEURS 的作者，以及提供訓練主機的 GPUtw。")}</Thanks>
          </>
        ),
      }}
    />
  )
}
