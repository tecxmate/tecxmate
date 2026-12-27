"use client"

import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react"
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react"
import Link from "@/components/local-link"
import { useLanguage } from "@/components/language-provider"

/**
 * The VoiceTecx-zh-TW paper as a page, in the paper's own order and terms (Niko, 2026-12-28: "it doesn't reflect how
 * complex the paper is… get into more technical because this is a research"; headings are nouns, never questions).
 * Every number is the paper's own: https://doi.org/10.5281/zenodo.25640076. Every claim stands with what was tested and
 * with where others are ahead; never "the best", never "more accurate than Breeze" (tecxmate/voicetecx
 * docs/launch/OPEN-MODEL.md).
 */
const DOI = "10.5281/zenodo.25640076"
export const PAPER = {
  doi: `https://doi.org/${DOI}`,
  /** All versions: it always opens the newest one. The citation keeps the DOI of the version we quote. */
  page: "https://doi.org/10.5281/zenodo.25640075",
  orcid: "https://orcid.org/0009-0000-5265-7918",
  pdf: "https://zenodo.org/records/25640076/files/doan-2026-voicetecx-zh-tw.pdf?download=1",
  code: "https://github.com/tecxmate/voicetecx-paper",
}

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
  { name: "MediaTek Breeze-ASR-25", errors: "5.20" },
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

const CITATION = `H.-P. Doan, "VoiceTecx: Fine-Tuning MediaTek Breeze-ASR-25 to Punctuate Taiwan Mandarin with a Decoder-Only LoRA," preprint, Zenodo, Dec. 2026, doi: ${DOI}.`
const BIBTEX = `@misc{doan2026voicetecx,
  title  = {VoiceTecx: Fine-Tuning MediaTek Breeze-ASR-25 to Punctuate Taiwan Mandarin with a Decoder-Only LoRA},
  author = {Doan, Hoang-Phuong},
  year   = {2026},
  month  = dec,
  publisher = {Zenodo},
  doi    = {${DOI}},
  url    = {${PAPER.doi}}
}`

const A = "font-semibold text-primary-dark underline-offset-4 hover:underline dark:text-primary-light"
const PANEL = "bg-panel p-5 max-sm:px-4 md:p-6"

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
    <figure className="mt-10 max-sm:-mx-4 md:mt-14">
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

/** A table: numbers on the right, or `text` for cells of words. On a phone it scrolls sideways inside its own box. */
function Table({ head, rows, note, text = false }: { head: ReactNode[]; rows: { ours?: boolean; cells: ReactNode[] }[]; note: ReactNode; text?: boolean }) {
  const side = text ? "text-left" : "text-right tabular-nums"
  return (
    <div className="mx-auto mt-8 max-w-4xl max-sm:-mx-4">
      <div className="overflow-x-auto" tabIndex={0} role="group">
        <table className={`w-full border border-[#b4b4b9] bg-card text-left text-[15px] leading-6 dark:border-[#58585d] max-sm:border-x-0 ${head.length > 3 ? "min-w-[38rem]" : ""}`}>
          <thead>
            <tr className="text-sm font-semibold">{head.map((h, i) => <th key={i} scope="col" className={`px-4 py-3 align-bottom ${i ? side : ""}`}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((x, i) => (
              <tr key={i} className={`border-t border-border ${x.ours ? "bg-primary/10 font-semibold text-foreground" : "text-foreground/90"}`}>
                {x.cells.map((c, k) => k
                  ? <td key={k} className={`px-4 py-2.5 align-top ${side}`}>{c}</td>
                  : <th key={k} scope="row" className={`px-4 py-2.5 align-top ${x.ours ? "font-semibold" : text ? "font-medium" : "font-normal"}`}>{c}</th>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground max-sm:px-4">{note}</p>
    </div>
  )
}

/** A figure of the paper itself, on white as printed; a press opens it at full size. On a phone figures and tables run
 *  edge to edge, as in Blogs (Niko, 2026-12-28); their words keep the margin. */
function Figure({ src, w, h, alt, children }: { src: string; w: number; h: number; alt: string; children: ReactNode }) {
  return (
    <figure className="mx-auto mt-10 max-w-4xl max-sm:-mx-4">
      <a href={src} target="_blank" rel="noopener noreferrer" className="block border border-border bg-white max-sm:border-x-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} width={w} height={h} alt={alt} loading="lazy" className="block h-auto w-full" />
      </a>
      <figcaption className="mt-3 text-sm leading-relaxed text-muted-foreground max-sm:px-4">{children}</figcaption>
    </figure>
  )
}

/** Points with a lead-in, as the paper lists them. */
function List({ items }: { items: [ReactNode, ReactNode][] }) {
  return (
    <ul className="mt-6 list-disc space-y-3 pl-6 text-lg leading-relaxed text-foreground/90 marker:text-muted-foreground">
      {items.map(([k, v], i) => <li key={i}><strong className="font-semibold text-foreground">{k}</strong> {v}</li>)}
    </ul>
  )
}

function X({ href, children }: { href: string; children: ReactNode }) {
  return <a className={A} href={href} target="_blank" rel="noopener noreferrer">{children}</a>
}

const CONTENTS: { id: string; en: string; zh: string }[] = [
  { id: "abstract", en: "Abstract", zh: "摘要" },
  { id: "motivation", en: "Motivation", zh: "研究動機" },
  { id: "data", en: "Training data", zh: "訓練資料" },
  { id: "method", en: "Method", zh: "方法" },
  { id: "setup", en: "Evaluation setup", zh: "評估設定" },
  { id: "results", en: "Results", zh: "結果" },
  { id: "limitations", en: "Limitations", zh: "限制" },
  { id: "future", en: "Future work", zh: "未來研究" },
  { id: "release", en: "Release", zh: "發布" },
  { id: "citation", en: "Citation", zh: "引用格式" },
]

/**
 * The page's contents, beside the text and always in sight (Niko, 2026-12-28: "keep this menu bar on the left… 10 to
 * 15% of the left"). The section being read is marked. On a phone or a narrow window they are a row in the page, and
 * once that has passed, the same row under the top bar. That one is fixed to the window as the bar itself is: a sticky
 * row shivers against the bar on an iPhone (Niko, 2026-12-28).
 */
function Contents({ zh }: { zh: boolean }) {
  const [here, setHere] = useState("")
  const [passed, setPassed] = useState(false)
  const nav = useRef<HTMLElement>(null)
  useEffect(() => {
    let raf = 0
    const look = () => {
      raf = 0
      const line = window.innerHeight * 0.35
      const heads = CONTENTS.map((x) => document.getElementById(x.id)).filter((x) => x !== null)
      const end = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4
      setHere(end ? "citation" : heads.findLast((x) => x.getBoundingClientRect().top <= line)?.id ?? "")
      const all = nav.current?.parentElement?.getBoundingClientRect()
      setPassed(!!all && all.top < 48 && all.bottom > 140)
    }
    const soon = () => { if (!raf) raf = requestAnimationFrame(look) }
    look()
    window.addEventListener("scroll", soon, { passive: true })
    window.addEventListener("resize", soon)
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", soon); window.removeEventListener("resize", soon) }
  }, [])
  const label = zh ? "目錄" : "Contents"
  return (
    <>
      <nav ref={nav} aria-label={label} className="border-b border-border max-lg:-mx-4 lg:sticky lg:top-24 lg:self-start lg:border-0">
        <ContentsList zh={zh} here={here} />
      </nav>
      <nav
        aria-label={label}
        inert={!passed}
        className={`fixed inset-x-0 top-12 z-40 border-b border-border bg-background transition-opacity duration-150 lg:hidden ${passed ? "opacity-100" : "pointer-events-none opacity-0"}`}
      >
        <ContentsList zh={zh} here={here} />
      </nav>
    </>
  )
}

function ContentsList({ zh, here }: { zh: boolean; here: string }) {
  const row = useRef<HTMLUListElement>(null)
  // in the row, the marked name is kept in sight; only the row moves, never the page
  useEffect(() => {
    const ul = row.current, a = ul?.querySelector<HTMLElement>("[aria-current]")
    if (ul && a && ul.scrollWidth > ul.clientWidth) ul.scrollTo({ left: a.offsetLeft - (ul.clientWidth - a.offsetWidth) / 2, behavior: "smooth" })
  }, [here])
  const go = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    const to = document.getElementById(id)
    if (!to || e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    to.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" })
    history.replaceState(history.state, "", `#${id}`)
  }
  return (
    <ul ref={row} className="relative flex overflow-x-auto overscroll-x-contain px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:block lg:border-l lg:border-border lg:px-0">
      {CONTENTS.map((x) => {
        const on = here === x.id
        return (
          <li key={x.id} className="shrink-0">
            <a
              href={`#${x.id}`}
              onClick={(e) => go(e, x.id)}
              aria-current={on ? "location" : undefined}
              className={`flex min-h-11 items-center whitespace-nowrap border-b-2 px-3 text-[15px] transition-colors lg:-ml-px lg:min-h-9 lg:border-b-0 lg:border-l-2 lg:pl-4 lg:pr-0 ${on ? "border-primary font-semibold text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"}`}
            >
              {zh ? x.zh : x.en}
            </a>
          </li>
        )
      })}
    </ul>
  )
}

function Arrow() {
  return (
    <div className="flex items-center justify-center text-muted-foreground" aria-hidden="true">
      <ArrowRight className="hidden h-5 w-5 lg:block" /><ArrowDown className="h-5 w-5 lg:hidden" />
    </div>
  )
}

function H({ id, children }: { id: string; children: ReactNode }) {
  return <h2 id={id} className="mt-16 scroll-mt-32 lg:scroll-mt-24 text-3xl font-semibold tracking-tight text-foreground md:text-4xl [text-wrap:balance]">{children}</h2>
}
const Sub = ({ children }: { children: ReactNode }) => <h3 className="mt-12 text-xl font-semibold tracking-tight text-foreground md:text-2xl">{children}</h3>
const P = ({ children }: { children: ReactNode }) => <p className="mt-5 text-lg leading-relaxed text-foreground/90">{children}</p>

export function ZhTwStory() {
  const { language } = useLanguage()
  const zh = language === "zh"
  const b = (en: ReactNode, z: ReactNode) => (zh ? z : en)
  const out = (href: string, en: string, z: string, main = false) => (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-12 items-center justify-center gap-1.5 rounded-lg px-5 text-base font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8c52ff] ${main ? "bg-[#8c52ff] text-white hover:bg-foreground hover:text-background" : "bg-[#ebebee] text-foreground hover:bg-foreground hover:text-background dark:bg-[#303030]"}`}>
      {b(en, z)}<ArrowUpRight className="h-4 w-4" aria-hidden="true" />
    </a>
  )
  const read = "mx-auto max-w-[44rem]"
  return (
    <article className="pb-20 pt-28 md:pb-28 md:pt-36">
      <div className="container max-w-6xl px-4 md:px-6">
        <header className="mx-auto max-w-4xl text-center">
          <p className="text-sm font-semibold text-primary-dark dark:text-primary-light">{b("TECXMATE Research · December 2026", "TECXMATE 研究 · 2026 年 12 月")}</p>
          <h1 className="mt-4 text-4xl font-semibold leading-[1.1] tracking-tight text-foreground md:text-6xl [text-wrap:balance]">
            <span className="flex items-center justify-center gap-[0.35em] whitespace-nowrap max-sm:text-[2rem]">
              {/* The model's own mark, as in the announcement (Niko, 2026-12-28). It is white, so it stands on the brand purple. */}
              <span className="inline-flex h-[1.35em] w-[1.35em] shrink-0 items-center justify-center rounded-[0.3em] bg-[#7c3aed]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/products/voicetecx-mark.svg" alt="" width={64} height={64} className="h-[1.1em] w-[1.1em]" />
              </span>
              VoiceTecx-zh-TW
            </span>
          </h1>
          <p className="mt-5 text-2xl font-semibold tracking-tight text-foreground md:text-3xl [text-wrap:balance]">{b("Speech-to-text model for Taiwan Mandarin", "臺灣華語語音轉文字模型")}</p>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground md:text-xl [text-wrap:pretty]">
            {b(
              `A decoder-only LoRA fine-tune of MediaTek Breeze-ASR-25 that writes the words and Taiwan-style punctuation in one pass. It runs in the ${APP.name} app.`,
              `以聯發科 Breeze-ASR-25 為基礎，只在解碼器上進行 LoRA 微調，一次辨識就寫出文字與臺灣慣用標點。${APP.name} App 使用的就是這套模型。`,
            )}
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row sm:flex-wrap">
            {out(PAPER.pdf, "Read the paper (PDF)", "閱讀論文（PDF）", true)}
            {out(PAPER.page, "Publication page", "論文發表頁")}
            {out(PAPER.code, "Code and results", "程式碼與結果")}
          </div>
          <p className="mt-4 text-sm text-muted-foreground">{b("By ", "作者：")}<a className="underline underline-offset-2 hover:text-foreground" href={PAPER.orcid} target="_blank" rel="noopener noreferrer">{b("Hoang-Phuong Doan", "段皇方")}</a>{b(". Preprint. DOI", "。預印本。DOI")} {DOI}</p>
        </header>

        <GraphicalAbstract zh={zh} />

        <div className="mt-10 lg:mt-16 lg:grid lg:grid-cols-[10rem_minmax(0,1fr)] lg:gap-10">
          <Contents zh={zh} />
          <div className="min-w-0 [&>div:first-child>h2:first-child]:mt-10 lg:[&>div:first-child>h2:first-child]:mt-0">
        <div className={read}>
          <H id="abstract">{b("Abstract", "摘要")}</H>
          <P>{b(
            <>MediaTek Research&rsquo;s <a className={A} href="https://huggingface.co/MediaTek-Research/Breeze-ASR-25" target="_blank" rel="noopener noreferrer">Breeze-ASR-25</a>, fine-tuned from OpenAI Whisper large-v2, recognizes Taiwan Mandarin and Mandarin–English code-switching more accurately than general-purpose Whisper models, but it writes almost no punctuation in Chinese. VoiceTecx-zh-TW teaches it Taiwan-style punctuation by training low-rank adapters (LoRA) on the decoder only, on 43.9 hours of public and synthetic speech.</>,
            <>聯發創新基地的 <a className={A} href="https://huggingface.co/MediaTek-Research/Breeze-ASR-25" target="_blank" rel="noopener noreferrer">Breeze-ASR-25</a> 由 OpenAI Whisper large-v2 微調而來，辨識臺灣華語與中英夾雜語音比一般 Whisper 模型準確，但中文輸出幾乎沒有標點。VoiceTecx-zh-TW 只在解碼器（decoder）上訓練低秩適應（LoRA）層，以 43.9 小時的公開語音與合成語音，讓模型學會臺灣慣用的標點。</>,
          )}</P>
          <P>{b(
            "Punctuation F1 rises from 1 to 84 on FLEURS Mandarin and from 3 to 86 on the author's voice. A paired bootstrap finds no significant difference in word accuracy from Breeze-ASR-25 on any Mandarin test outside the training domain (p > 0.14). The gain in punctuation F1 is significant on every test with punctuated references (p < 0.001). One model file of 1.7 GB takes the place of three with 2.8 GB in total.",
            "標點 F1 在 FLEURS 華語測試上由 1 提高到 84，在作者本人的錄音上由 3 提高到 86。成對拔靴法（paired bootstrap）檢定顯示，在訓練領域以外的所有華語測試中，字詞正確率與 Breeze-ASR-25 沒有顯著差異（p > 0.14）；在參考文本含標點的所有測試中，標點 F1 的提升都達顯著（p < 0.001）。原本合計 2.8 GB 的三個模型檔，由一個 1.7 GB 的檔案取代。",
          )}</P>

          <H id="motivation">{b("1. Motivation", "1. 研究動機")}</H>
          <P>{b(
            "On one native speaker's read speech, Breeze-ASR-25 makes 22% fewer character errors than Whisper large-v3-turbo (CER 7.2% against 9.2%). Its raw punctuation F1 on the same speaker is 9 out of 100. In English, Breeze-ASR-25 punctuates as Whisper does (F1 82), so the missing Chinese marks most likely come from the unpunctuated Chinese transcripts it was fine-tuned on.",
            "在一位母語者的朗讀錄音上，Breeze-ASR-25 的字元錯誤比 Whisper large-v3-turbo 少 22%（CER 7.2% 比 9.2%），但同一批錄音的原始標點 F1 只有 9 分（滿分 100）。它的英文標點與 Whisper 相當（F1 82），因此中文缺少標點，很可能是因為微調時使用的中文文本本身沒有標點。",
          )}</P>
          <P>{b(
            "The app solved this with a pipeline of three models: Breeze-ASR-25 for the characters, Whisper large-v3-turbo on the same audio for the marks, an alignment step that merges them, and a small text model for the marks Whisper missed. That costs a second decoding pass for every utterance, 2.8 GB of files and about 1 GB more memory. The research question is whether the recognizer can learn the marks itself and keep its words.",
            "App 原本以三套模型的流程解決：Breeze-ASR-25 負責文字，Whisper large-v3-turbo 辨識同一段錄音以取得標點，再經對齊合併，最後由一套小型文字模型補上 Whisper 遺漏的標點。代價是每句話要多解碼一次、模型檔共 2.8 GB，記憶體也多用約 1 GB。本研究要探討的是：語音模型能否自己學會標點，同時保持原有的字詞正確率。",
          )}</P>

          <H id="data">{b("2. Training data", "2. 訓練資料")}</H>
          <P>{b(
            "All training audio is public or generated by us. No recordings from the app's users are used. Clips are joined into windows of one to six clips from one speaker, up to 28 seconds long, with 0.3 to 0.8 seconds of silence between them, so that the model learns where one sentence ends and the next begins.",
            "訓練語音全部來自公開資料或由我們合成，沒有使用任何 App 使用者的錄音。同一位說話者的一到六段錄音會接成一個訓練視窗，最長 28 秒，段落之間留 0.3 到 0.8 秒的靜音，讓模型學會一句話在哪裡結束、下一句從哪裡開始。",
          )}</P>
        </div>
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
        <div className={read}>
          <List items={[
            [b("Filter for synthetic speech.", "合成語音篩選。"), b("A clip is kept only if Breeze-ASR-25 transcribes it with a CER of 8% or less against its text. This left 2,086 of 5,881 clips.", "Breeze-ASR-25 辨識結果與原句的 CER 在 8% 以下才保留，5,881 段中留下 2,086 段。")],
            [b("Common Voice targets.", "Common Voice 標點。"), b("Speakers do not always read a prompt exactly. The words of Breeze-ASR-25 are kept, the marks of the prompt are aligned onto them, and clips that differ by more than 10% are dropped.", "說話者不一定完全照稿朗讀，所以文字採用 Breeze-ASR-25 的結果，再把文本的標點對齊上去；兩者差異超過 10% 的錄音不採用。")],
            [b("Hold-out.", "測試資料隔離。"), b("Training text that shares a 10-character Chinese span with a test sentence is dropped, and 3% of the speakers of each source form a development set. The one exception is the later CV16 500 sample: other speakers read most of its sentences in training. On its 105 clips with unseen sentences, the gap is similar (MER 10.1 against 10.7).", "只要與測試句有連續 10 個中文字相同，該訓練文本就會刪除；每個來源保留 3% 的說話者作為開發集。唯一的例外是後來加入的 CV16 500：其中多數句子，訓練資料裡有其他人讀過。只看句子從未出現的 105 段，差距相近（MER 10.1 比 10.7）。")],
          ]} />

          <H id="method">{b("3. Method", "3. 方法")}</H>
          <P>{b(
            "Punctuation is a decision about which tokens to write, and the encoder already represents the audio well. So only the decoder is changed. LoRA adapters are added to the query, key, value and output projections of its self-attention and cross-attention, and to both feed-forward layers. All other weights stay frozen, which also limits how far the model can drift from the words it already knows.",
            "標點取決於要寫出哪些 token，而編碼器（encoder）原本就能充分表示聲音，因此只調整解碼器。LoRA 層加在自注意力與交叉注意力的 query、key、value、output 投影，以及兩個前饋層；其餘權重全部凍結，也藉此限制模型偏離原本已學會的文字。",
          )}</P>
        </div>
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
            { cells: [b("Hardware", "硬體"), b("1 × NVIDIA RTX 3090, 24 GB; 13.2 hours, about NT$170", "1 張 NVIDIA RTX 3090（24 GB），13.2 小時，約新台幣 170 元")] },
          ]}
          note={b("After training, the adapters are merged into the base weights, and the model is converted to ggml for whisper.cpp. The app loads the 8-bit file (q8_0).", "訓練後將 LoRA 層併入基礎權重，再轉成 whisper.cpp 使用的 ggml 格式。App 載入的是 8 位元版本（q8_0）。")}
        />
        <div className={read}>
          <P>{b(
            "Half of the training windows carry the app's decoding prompt and half carry none, so the model works both ways. Because the encoder is frozen, its output can be computed once for each window and cached, about 3.8 MB a window, and an epoch then runs only the decoder.",
            "訓練視窗有一半帶有 App 的解碼提示詞，一半沒有，兩種情況模型都能使用。由於編碼器凍結，每個視窗的編碼結果只需計算一次並存成快取（約 3.8 MB），之後每個 epoch 只需執行解碼器。",
          )}</P>
          <Sub>{b("Four training runs", "四次訓練")}</Sub>
          <P>{b(
            "Every run learned punctuation within its first epoch. The rise in development CER decided when to stop. Run 2, without mixed speech, sometimes translated a code-switched sentence into one language, so run 3 added 8.0 hours of code-switched speech. Run 3 then wrote amounts in Chinese characters, so run 4 dropped the 126 utterances with such numbers and halved the weight of the rest. Run 4 after its first epoch is VoiceTecx-zh-TW.",
            "每次訓練都在第一個 epoch 內學會標點，何時停止則由開發集 CER 的上升幅度決定。第 2 次訓練沒有中英夾雜語音，模型有時會把夾雜的句子整句翻成單一語言，因此第 3 次加入 8.0 小時的夾雜語音。第 3 次改用中文數字寫金額，因此第 4 次刪去 126 句含這類數字的語音，其餘權重減半。第 4 次訓練的第一個 epoch 即為 VoiceTecx-zh-TW。",
          )}</P>
        </div>
        <Figure src="/research/zh-tw-fig4.webp" w={2065} h={1642} alt={zh ? "四次訓練的損失、開發集標點 F1、開發集 CER 上升幅度與中英夾雜錯誤率" : "Training loss, development punctuation F1, development CER rise and code-switched error rate of the four runs"}>
          {b("Training of all four runs (Fig. 4 of the paper). Epoch 0 is Breeze-ASR-25. The development sets differ between the runs, so CER is shown as the rise over Breeze-ASR-25 on the same windows.", "四次訓練的過程（論文圖 4）。epoch 0 為 Breeze-ASR-25。各次的開發集不同，因此 CER 以相對於 Breeze-ASR-25 在相同視窗上的上升幅度表示。")}
        </Figure>

        <div className={read}>
          <H id="setup">{b("4. Evaluation setup", "4. 評估設定")}</H>
          <P>{b("One script scores every system under the same rules. No test speaker appears in the training data.", "所有系統都由同一支程式、以同一套規則計分。測試的說話者都沒有出現在訓練資料中。")}</P>
        </div>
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
        <div className={read}>
          <List items={[
            ["CER, WER, MER.", b("Character error rate for Chinese, word error rate for English, and mixed error rate, which counts each Chinese character and each English word as one unit.", "中文用字元錯誤率（CER），英文用詞錯誤率（WER）；混合錯誤率（MER）把每個中文字和每個英文字各算一個單位。")],
            [b("Punctuation F1.", "標點 F1。"), b("The harmonic mean of precision and recall over ，。、？！；：, matched by position after the characters are aligned. From 0 to 100.", "先對齊文字，再依位置比對 ，。、？！；：，取精確率與召回率的調和平均，範圍 0 到 100。")],
            [b("Significance.", "顯著性。"), b("A paired bootstrap resamples the outputs of both systems on the same clips 10,000 times, for a 95% interval and a two-sided p-value.", "以成對拔靴法，將兩套系統在相同錄音上的輸出重複抽樣 10,000 次，得到 95% 信賴區間與雙尾 p 值。")],
          ]} />

          <H id="results">{b("5. Results", "5. 結果")}</H>
          <Sub>{b("5.1 Accuracy and punctuation", "5.1 字詞正確率與標點")}</Sub>
          <P>{b(
            "On read speech, VoiceTecx-zh-TW made the fewest errors of the systems in the figure: CER 4.9% on CV 300, against 6.0% for the pipeline of Breeze and Whisper. On FLEURS without a prompt it reached a punctuation F1 of 84, against 1 for Breeze-ASR-25 and 10 for Whisper large-v3-turbo. The full pipeline of three models is 2 points higher there (86). On the author's voice, after the app's text layer, the pipeline makes slightly fewer errors (7.2% against 7.7%), and both reach 84 in punctuation.",
            "在朗讀語音上，VoiceTecx-zh-TW 是圖中錯誤最少的系統：CV 300 的 CER 為 4.9%，Breeze 加 Whisper 的流程為 6.0%。在不加提示詞的 FLEURS 上，標點 F1 為 84，Breeze-ASR-25 為 1，Whisper large-v3-turbo 為 10；完整的三模型流程則高 2 分（86）。在作者本人的錄音上，經過 App 的文字處理後，三模型流程的錯誤略少（7.2% 比 7.7%），兩者的標點同為 84。",
          )}</P>
        </div>
        <Figure src="/research/zh-tw-fig1.webp" w={2110} h={1936} alt={zh ? "七套系統在中文測試集上的錯誤率與標點 F1" : "Error rates and punctuation F1 of seven systems on the Chinese test sets"}>
          {b("Chinese test sets (Fig. 1 of the paper). † In-domain for VoiceTecx-zh-TW. ‡ CV 300 cannot measure punctuation, because 267 of its 300 references hold no mark.", "中文測試集（論文圖 1）。† 對 VoiceTecx-zh-TW 屬於訓練領域內。‡ CV 300 的 300 句參考文本有 267 句沒有標點，因此無法用來評估標點。")}
        </Figure>
        <Figure src="/research/zh-tw-fig2.webp" w={2150} h={1480} alt={zh ? "FLEURS 上的正確率與標點 F1，圓的面積代表模型大小" : "Accuracy against punctuation F1 on FLEURS, with circle area showing model size"}>
          {b("Accuracy (100 − MER) and punctuation F1 on FLEURS (Fig. 2 of the paper). Accuracy gaps under one point lie inside the 95% intervals. Without the prompt, the marks of Breeze-ASR-25 and Whisper almost disappear, and those of VoiceTecx-zh-TW stay (83.9).", "FLEURS 上的正確率（100 − MER）與標點 F1（論文圖 2）。1 個百分點以內的正確率差距都落在 95% 信賴區間內。不加提示詞時，Breeze-ASR-25 與 Whisper 幾乎不寫標點，VoiceTecx-zh-TW 則維持 83.9。")}
        </Figure>

        <div className={read}>
          <Sub>{b("5.2 Significance against Breeze-ASR-25", "5.2 與 Breeze-ASR-25 的顯著性檢定")}</Sub>
          <P>{b("The aim was to change the punctuation and keep the words. On every Mandarin test outside the training domain, the difference in error rate is not significant.", "本研究的目標是改變標點、保留文字。在訓練領域以外的所有華語測試中，錯誤率的差異都不顯著。")}</P>
        </div>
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

        <div className={read}>
          <Sub>{b("5.3 Punctuation by mark", "5.3 各標點符號的表現")}</Sub>
          <P>{b(
            "The comma and the full stop make up 90% of the marks in FLEURS. VoiceTecx-zh-TW is careful with the full stop: 95% of those it writes are correct, but it finds fewer of them, because it often joins two sentences with a comma. It finds more of the enumeration commas (、) than the pipeline. When any mark at the right place counts, its pooled F1 rises from 82.4 to 91.3, so about half of its errors are the wrong mark at the right place.",
            "FLEURS 的標點有 90% 是逗號與句號。VoiceTecx-zh-TW 用句號較謹慎：寫出的句號有 95% 正確，但找到的較少，因為它常以逗號連接兩句話。它找到的頓號則比兩模型流程多。若只要求位置正確、不論符號，整體 F1 由 82.4 提高到 91.3，可見約有一半的錯誤是位置對、符號不對。",
          )}</P>
        </div>
        <Table
          head={[b("Mark", "符號"), b("In references", "參考文本數量"), b("Pipeline P / R", "兩模型流程 P / R"), "VoiceTecx P / R"]}
          rows={[
            { cells: [b("， comma", "， 逗號"), "474", "76.8 / 83.8", "74.4 / 82.7"] },
            { cells: [b("。 full stop", "。 句號"), "422", "89.5 / 88.6", "95.4 / 83.4"] },
            { cells: [b("、 enumeration comma", "、 頓號"), "73", "87.3 / 65.8", "74.4 / 83.6"] },
          ]}
          note={b("Precision (P) and recall (R) in %, FLEURS with the app's prompt. Pipeline: Breeze-ASR-25 + Whisper large-v3-turbo. The other marks are too rare here to judge: neither system wrote a semicolon correctly, and there is only one question.", "精確率（P）與召回率（R），單位 %，FLEURS 加 App 提示詞。兩模型流程為 Breeze-ASR-25 加 Whisper large-v3-turbo。其他符號數量太少，無法判斷：兩者都沒有寫對分號，問句也只有一句。")}
        />

        <div className={read}>
          <Sub>{b("5.4 English and mixed speech", "5.4 英文與中英夾雜")}</Sub>
          <P>{b(
            "This test checks whether fine-tuning made the model forget what it knew. On real lectures, the English words are as accurate as before within the intervals. On English read speech, the model is slightly better than the one it started from.",
            "這項測試檢查微調是否讓模型忘記原有能力。在真實課程錄音中，英文字的正確率與原本相近，落在信賴區間內；在英文朗讀上，則略優於原本的模型。",
          )}</P>
        </div>
        <Table
          head={[b("System", "系統"), b("English, WER", "英文 WER"), b("Lectures, MER", "課程 MER"), b("English words in lectures, WER", "課程中英文字 WER")]}
          rows={[
            { cells: ["Breeze-ASR-25", "5.7", "5.2", "20.4"] },
            { cells: ["Breeze + Whisper", "5.1 *", "5.3", "22.5"] },
            { ours: true, cells: ["VoiceTecx-zh-TW", "4.7", "5.5", "20.8"] },
          ]}
          note={b("In %, lower is better. FLEURS en_us, 350 clips; ML2021, 500 clips. * Whisper large-v3-turbo alone, as the app uses it for English.", "單位 %，越低越好。FLEURS en_us 350 段；ML2021 500 段。＊只用 Whisper large-v3-turbo，與 App 處理英文的方式相同。")}
        />

        <div className={read}>
          <Sub>{b("5.5 Size and speed", "5.5 大小與速度")}</Sub>
          <P>{b("The single model needs about 1 GB less memory. The wait is about the same, because the pipeline runs its two recognizers side by side.", "單一模型少用約 1 GB 記憶體。等待時間相近，因為原本的流程是兩套語音模型同時執行。")}</P>
        </div>
        <Table
          head={[b("System", "系統"), b("Files", "檔案"), b("Memory", "記憶體"), b("Wait, median", "等待時間中位數")]}
          rows={[
            { cells: [b("Pipeline of three models", "三模型流程"), "2.8 GB", "3.1 GB", b("1.07 s", "1.07 秒")] },
            { cells: ["Breeze-ASR-25", "1.7 GB", "2.1 GB", b("1.09 s", "1.09 秒")] },
            { ours: true, cells: ["VoiceTecx-zh-TW", "1.7 GB", "2.1 GB", b("1.10 s", "1.10 秒")] },
          ]}
          note={b("Apple M5 MacBook Pro, 16 GB, on battery in Low Power Mode, 25 sentences. A 5-bit version of 1.1 GB scores the same within the 95% intervals.", "Apple M5 MacBook Pro（16 GB），使用電池並開啟低耗電模式，25 句。另有 1.1 GB 的 5 位元版本，分數在 95% 信賴區間內相同。")}
        />

        <div className={read}>
          <Sub>{b("5.6 Error analysis", "5.6 錯誤分析")}</Sub>
        </div>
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
        <div className={read}>
          <P>{b(
            "Fine-tuning did not make the model less stable. Clips with output that is empty, far too short, far too long or repeated numbered 2 of 349 on FLEURS, 4 of 500 on CV16 500 and 2 of 500 on the lectures, against 1, 5 and 1 for Breeze-ASR-25.",
            "微調沒有讓模型變得不穩定。輸出空白、過短、過長或重複的錄音，在 FLEURS 349 段中有 2 段、CV16 500 有 4 段、課程錄音 500 段中有 2 段；Breeze-ASR-25 分別是 1、5、1 段。",
          )}</P>

          <Sub>{b("5.7 Comparison with other open models", "5.7 與其他開放模型的比較")}</Sub>
          <P>{b(
            "Nine more open models ran on the same clips. The ML2021 lectures are the closest of our public tests to how people in Taiwan speak at work: spontaneous, with English inside Mandarin sentences. VoiceTecx-zh-TW is among the most accurate we tested there. No model was significantly more accurate, and seven of the nine made significantly more errors (p < 0.001), with 35 to 68% of the English words wrong, against 20.8%.",
            "另外九套開放模型以相同錄音測試。在我們使用的公開測試中，ML2021 課程錄音最接近臺灣人工作時的說話方式：自然口語，中文句子裡夾著英文。VoiceTecx-zh-TW 在這項測試中名列前茅：沒有模型顯著比它準確，九套中有七套的錯誤顯著較多（p < 0.001），英文字錯誤率為 35% 到 68%，VoiceTecx-zh-TW 為 20.8%。",
          )}</P>
        </div>
        <Table
          head={[b("Model", "模型"), b("ML2021 lectures, MER (%)", "ML2021 課程 MER（%）")]}
          rows={LECTURES.map((x) => ({ ours: x.ours, cells: [x.near ? `${x.name} *` : x.name, x.errors] }))}
          note={b("Lower is better. 500 clips, one lecturer, each model in its better setting, with or without the app's prompt. The differences among the first four are not significant against VoiceTecx-zh-TW. * Trained on recordings of the same course.", "越低越好。500 段錄音，同一位講者；每套模型取較好的設定，用或不用 App 的提示詞。前四名與 VoiceTecx-zh-TW 的差異都不顯著。＊訓練時用過同一門課的錄音。")}
        />
        <div className={read}>
          <P>{b(
            "On read Common Voice speech, four models were significantly more accurate: Qwen3-ASR 1.7B (by 1.90 points), TEA-ASR-1.1 (2.40) and the two helioslm models (1.10 and 1.13). That test is in-domain for TEA-ASR and likely for helioslm. On the author's voice, none of the nine was more accurate in words, and Qwen3-ASR 1.7B wrote better punctuation (F1 92 against 86).",
            "在 Common Voice 朗讀語音上，有四套模型顯著較準確：Qwen3-ASR 1.7B（少 1.90 個百分點）、TEA-ASR-1.1（2.40），以及兩套 helioslm 模型（1.10 與 1.13）。這項測試對 TEA-ASR 屬於訓練領域內，對 helioslm 也很可能是。在作者本人的錄音上，九套模型的字詞都沒有更準確，但 Qwen3-ASR 1.7B 的標點較好（F1 92 比 86）。",
          )}</P>

          <H id="limitations">{b("6. Limitations", "6. 限制")}</H>
          <List items={[
            [b("One speaker for dictation.", "聽寫只有一位說話者。"), b("The everyday-dictation figures come from one adult male speaker and 30 sentences.", "日常聽寫的數字來自一位成年男性、30 句話。")],
            [b("Synthetic training speech.", "合成訓練語音。"), b("7.7 of the 43.9 hours are synthetic, and synthetic voices pause more regularly than people do.", "43.9 小時中有 7.7 小時是合成語音，而合成語音的停頓比真人規律。")],
            [b("Small test sets.", "測試集小。"), b("With 25 to 500 sentences in a set, one sentence can move a score by several points on the smaller sets.", "每個測試集只有 25 到 500 句；在較小的測試集上，一句話就可能讓分數變動好幾分。")],
            [b("Punctuation style.", "標點風格。"), b("The references follow Taiwan office style. Other acceptable choices count as errors.", "參考文本採臺灣公文與辦公用法，其他可接受的寫法也算錯誤。")],
            [b("Short windows.", "視窗較短。"), b("Windows are at most 28 seconds. Long dictation and meetings are not tested.", "訓練視窗最長 28 秒，沒有測試長時間聽寫與會議。")],
            [b("Not measured.", "尚未測試。"), b("Noisy rooms, far microphones, children's and older voices, regional accents, Taiwanese Hokkien, and Macs other than the M5.", "吵雜環境、遠距離麥克風、兒童與長者的聲音、各地口音、台語，以及 M5 以外的 Mac。")],
          ]} />

          <H id="future">{b("7. Future work", "7. 未來研究")}</H>
          <P>{b(
            "The next steps are more speakers, ages and accents with spontaneous dictation, a larger share of real speech in training, the same decoder-only recipe for number style and for Taiwanese Hokkien, and a smaller distilled model for devices with less memory.",
            "後續方向包括：加入更多說話者、年齡層與口音的自然聽寫；提高真實語音在訓練資料中的比例；將只訓練解碼器的方法用於數字寫法與台語；以及蒸餾出較小的模型，供記憶體較少的裝置使用。",
          )}</P>

          <H id="release">{b("8. Release and reproducibility", "8. 發布與可重現性")}</H>
          <dl className="mt-6 divide-y divide-border border-y border-border text-base">
            {([
              [b("Paper", "論文"), <><a className={A} href={PAPER.pdf} target="_blank" rel="noopener noreferrer">PDF</a>{b(" or the ", "，或")}<a className={A} href={PAPER.page} target="_blank" rel="noopener noreferrer">{b("publication page on Zenodo", "Zenodo 發表頁")}</a>{b(". Free to share under CC BY 4.0. It uses the app's earlier name, SkyTecx.", "。採 CC BY 4.0 授權，可自由分享。文中的 App 使用舊名 SkyTecx。")}</>],
              [b("Code and results", "程式碼與結果"), <><a className={A} href={PAPER.code} target="_blank" rel="noopener noreferrer">tecxmate/voicetecx-paper</a>{b(": the scoring script and what each system wrote on the public tests, so you can check our numbers. Apache 2.0.", "：計分程式，以及各系統在公開測試上的輸出，你可以自己驗證數字。Apache 2.0 授權。")}</>],
              [b("Test sets", "測試資料"), <ul key="d" className="space-y-2">{DATA.map((d) => <li key={d.name}><a className={A} href={d.href} target="_blank" rel="noopener noreferrer">{d.name}</a><span className="block text-sm text-muted-foreground sm:inline"> {zh ? d.what.zh : d.what.en}</span></li>)}</ul>],
              [b("Model", "模型"), b(`It runs in the ${APP.name} app. The weights are not public; the author provides them for research on request.`, `已用在 ${APP.name} App 中。模型權重沒有公開，研究用途可向作者索取。`)],
            ] as [ReactNode, ReactNode][]).map(([k, v], i) => (
              <div key={i} className="grid gap-1 py-4 sm:grid-cols-[9rem_1fr] sm:gap-6">
                <dt className="font-semibold text-foreground">{k}</dt><dd className="leading-relaxed text-foreground/90">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 text-base leading-relaxed text-muted-foreground">
            {b("With thanks to MediaTek Research for Breeze-ASR-25 and BreezyVoice, the volunteers of Mozilla Common Voice, the authors of FLEURS, and GPUtw for the training machine.", "感謝聯發創新基地公開 Breeze-ASR-25 與 BreezyVoice、Mozilla Common Voice 的志工、FLEURS 的作者，以及提供訓練主機的 GPUtw。")}
          </p>

          <H id="citation">{b("Citation", "引用格式")}</H>
          <p className="mt-5 text-lg leading-relaxed text-foreground/90 [overflow-wrap:anywhere]" lang="en">{CITATION}</p>
          <pre className="mt-5 overflow-x-auto bg-panel px-5 py-4 font-mono text-[13px] leading-relaxed text-foreground" tabIndex={0}>{BIBTEX}</pre>

          <div className="mt-16 bg-panel p-6 text-center md:p-8">
            <p className="text-2xl font-semibold tracking-tight text-foreground">{b("Try it on your Mac", "在你的 Mac 上試試看")}</p>
            <p className="mt-2 text-base text-muted-foreground">{b(`${APP.name} types what you say in any app, on your own computer.`, `${APP.name} 在你自己的電腦上，把你說的話打進任何 App。`)}</p>
            <p className="mt-5 flex flex-wrap justify-center gap-x-6 gap-y-2">
              <Link href={APP.href} className={A}>{b(`See the ${APP.name} app`, `看 ${APP.name} App`)}</Link>
              <Link href="/research/voicetecx" className={A}>{b("All our test results", "所有測試結果")}</Link>
            </p>
          </div>
        </div>
          </div>
        </div>
      </div>
    </article>
  )
}
