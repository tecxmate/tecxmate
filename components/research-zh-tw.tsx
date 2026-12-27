"use client"

import type { ReactNode } from "react"
import { ArrowDown, ArrowRight, ArrowUpRight, Check } from "lucide-react"
import Link from "@/components/local-link"
import { useLanguage } from "@/components/language-provider"

/**
 * The story of the VoiceTecx-zh-TW paper (Niko, 2026-12-27: "more like a blog… our graphical abstract and simple
 * explanation, where we post the link to the data sets, the code, and the PDF… why we do this and how it makes our
 * product one of the best"). Every number is the paper's own: https://doi.org/10.5281/zenodo.25640076, section or
 * figure named beside it. Every claim stands with what was tested and with where others are ahead; never "the best",
 * never "more accurate than Breeze" (tecxmate/voicetecx docs/launch/OPEN-MODEL.md).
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

// FLEURS Mandarin, 349 clips, mostly speakers from mainland China (Fig. 1), with the app's prompt, raw output (section VI-A and Fig. 2).
const SYSTEMS: { name: Bi; words: string; marks: string; ours?: boolean }[] = [
  { name: { en: "VoiceTecx-zh-TW", zh: "VoiceTecx-zh-TW" }, words: "94.8", marks: "84.1", ours: true },
  { name: { en: "Breeze and Whisper together (two models)", zh: "Breeze 加 Whisper（兩套模型）" }, words: "94.7", marks: "85.5" },
  { name: { en: "MediaTek Breeze-ASR-25", zh: "聯發科 Breeze-ASR-25" }, words: "94.7", marks: "14.8" },
  { name: { en: "OpenAI Whisper large-v3-turbo", zh: "OpenAI Whisper large-v3-turbo" }, words: "94.0", marks: "85.4" },
  { name: { en: "Apple SpeechAnalyzer", zh: "Apple SpeechAnalyzer" }, words: "92.2", marks: "69.9" },
  { name: { en: "Apple macOS Dictation", zh: "Apple macOS 內建聽寫" }, words: "88.4", marks: "16.7" },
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
const PANEL = "bg-panel p-5 md:p-6"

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
    <figure className="mt-10 md:mt-14">
      <div className="grid items-stretch gap-2 lg:grid-cols-[1fr_auto_1fr_auto_1fr]">
        <div className={PANEL}>
          <p className={step}>{b("Before: no punctuation", "原本：沒有標點")}</p>
          <p className="mt-1 text-sm text-muted-foreground">{b("MediaTek Breeze-ASR-25 writes", "聯發科 Breeze-ASR-25 寫出")}</p>
          <ul className="mt-4 space-y-2" lang="zh-Hant">
            {SAID.map((x) => <li key={x.plain} className="border-l-4 border-[#f59b00] bg-card px-3 py-2 text-[15px] leading-7 text-foreground">{x.plain}</li>)}
          </ul>
        </div>
        <Arrow />
        <div className={PANEL}>
          <p className={step}>{b("Training: the writing half only", "訓練：只訓練寫字的那一半")}</p>
          <p className="mt-4 bg-card px-3 py-2 text-center text-[15px] text-muted-foreground">{b("The listening half stays as it was", "負責聽的那一半維持原樣")}</p>
          <ArrowDown className="mx-auto my-1.5 h-4 w-4 text-muted-foreground" aria-hidden="true" />
          <p className="bg-primary px-3 py-2 text-center text-[15px] font-semibold text-white">{b("The writing half learns the marks", "負責寫字的那一半學會標點")}</p>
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
          <p className={step}>{b("After: words and punctuation", "之後：文字和標點")}</p>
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
        <Bars label={b("Punctuation, out of 100", "標點分數，滿分 100")} rows={[["Breeze-ASR-25", 1, false], ["VoiceTecx-zh-TW", 84, true]]} />
        <Bars label={b("Words written right, out of 100", "寫對的字詞，滿分 100")} rows={[["Breeze-ASR-25", 94.6, false], ["VoiceTecx-zh-TW", 95, true]]} />
      </div>
      <figcaption className="mt-3 text-sm leading-relaxed text-muted-foreground">
        {b(
          "The sentences are real outputs of both models on our own recordings. Scores: 349 clips from FLEURS, a public test set, without a prompt. The difference in words is too small to count; the difference in punctuation is not.",
          "句子是兩套模型辨識我們自己錄音的實際結果。分數來自公開測試集 FLEURS 的 349 段錄音，不加提示詞。字詞的差距很小，統計上不算有差別；標點的差距則很明顯。",
        )}
      </figcaption>
    </figure>
  )
}

/** A plain table: names on the left, scores on the right, ours marked. */
function Table({ head, rows, note }: { head: ReactNode[]; rows: { ours?: boolean; cells: ReactNode[] }[]; note: ReactNode }) {
  return (
    <div className="mx-auto mt-8 max-w-3xl">
      <table className="w-full border border-[#b4b4b9] bg-card text-left text-base dark:border-[#58585d]">
        <thead>
          <tr className="text-sm font-semibold">{head.map((h, i) => <th key={i} scope="col" className={`px-4 py-3 ${i ? "text-right" : ""}`}>{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((x, i) => (
            <tr key={i} className={`border-t border-border ${x.ours ? "bg-primary/10 font-semibold text-foreground" : "text-foreground/90"}`}>
              {x.cells.map((c, k) => k
                ? <td key={k} className="px-4 py-2.5 text-right tabular-nums">{c}</td>
                : <th key={k} scope="row" className={`px-4 py-2.5 ${x.ours ? "font-semibold" : "font-normal"}`}>{c}</th>)}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{note}</p>
    </div>
  )
}

function Arrow() {
  return (
    <div className="flex items-center justify-center text-muted-foreground" aria-hidden="true">
      <ArrowRight className="hidden h-5 w-5 lg:block" /><ArrowDown className="h-5 w-5 lg:hidden" />
    </div>
  )
}

function H({ children }: { children: ReactNode }) {
  return <h2 className="mt-16 text-3xl font-semibold tracking-tight text-foreground md:text-4xl [text-wrap:balance]">{children}</h2>
}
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
              `One model now writes the words and the punctuation. It is the model inside the ${APP.name} app.`,
              `現在一套模型就能寫出文字和標點。${APP.name} App 用的就是這套模型。`,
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

        <div className={read}>
          <H>{b("Motivation", "研究動機")}</H>
          <P>{b(
            <>MediaTek Research published <a className={A} href="https://huggingface.co/MediaTek-Research/Breeze-ASR-25" target="_blank" rel="noopener noreferrer">Breeze-ASR-25</a>, an open model that hears Taiwan Mandarin very well, also with English mixed in. But it writes almost no punctuation. You speak a whole paragraph and get one long line. Then you add the commas by hand, and most of the time you saved is gone.</>,
            <>聯發創新基地公開了 <a className={A} href="https://huggingface.co/MediaTek-Research/Breeze-ASR-25" target="_blank" rel="noopener noreferrer">Breeze-ASR-25</a>，這套開放模型很會聽臺灣華語，夾雜英文也沒問題。但它幾乎不寫標點。你講完一整段，得到的是一長串字，還要自己補逗號和句號，省下的時間又花回去了。</>,
          )}</P>
          <P>{b(
            "Our app used to solve this with a second model. Both models listened to the same recording, and we took the words from one and the marks from the other. It worked, but it needed about 2.8 GB of files, more memory, and every sentence was recognised twice. We wanted one model to do both.",
            "我們的 App 以前靠第二套模型解決：兩套模型聽同一段錄音，文字取自一套，標點取自另一套。這個做法可行，但檔案要約 2.8 GB，記憶體用得更多，每句話還得辨識兩次。我們希望一套模型就能做完。",
          )}</P>

          <H>{b("Method", "方法")}</H>
          <P>{b(
            "A speech model like this has two halves. One listens, the other writes. Breeze already listens well, so we left that half alone. We trained only the half that writes, with small add-on layers called LoRA.",
            "這類語音模型分成兩半，一半負責聽，一半負責寫。Breeze 已經聽得很好，所以那一半我們沒有動，只訓練負責寫的那一半，方法是加上稱為 LoRA 的小型附加層。",
          )}</P>
          <P>{b(
            "The training speech is public or synthetic. The part that mixes Mandarin and English is a public synthetic set; its authors made the sentences and the voices with other tools (section III-G of the paper). The whole study took about 13 hours on one graphics card, which cost about NT$170. A small team can do this.",
            "訓練用的語音不是公開資料，就是合成語音。中英夾雜的部分是一套公開的合成資料，句子和聲音由該資料的作者用其他工具產生（見論文 III-G 節）。整個研究在一張顯示卡上跑了約 13 小時，運算費用約新台幣 170 元。小團隊也做得到。",
          )}</P>

          <H>{b("Results", "結果")}</H>
          <ul className="mt-6 space-y-4">
            {([
              ["Punctuation went from 1 to 84 out of 100 on a public test, and from 3 to 86 on our own recordings.", "標點分數在公開測試上從 1 分進步到 84 分，在我們自己的錄音上從 3 分進步到 86 分。"],
              ["The words stayed as accurate as Breeze's. We found no real difference on any Mandarin test that isn't close to the training data.", "文字和 Breeze 一樣準。在和訓練資料不相近的華語測試中，兩者沒有統計上的差別。"],
              ["One model file of 1.7 GB replaces three files of 2.8 GB, and dictation uses about 1 GB less memory.", "原本三個模型檔共 2.8 GB，現在只要一個 1.7 GB 的檔案，聽寫時也少用約 1 GB 記憶體。"],
            ] as const).map(([en, z]) => (
              <li key={en} className="flex gap-3 text-lg leading-relaxed text-foreground/90"><Check className="mt-1.5 h-5 w-5 shrink-0 text-primary" strokeWidth={2.5} aria-hidden="true" />{b(en, z)}</li>
            ))}
          </ul>

          <H>{b("Comparison with other open models", "與其他開放模型的比較")}</H>
          <P>{b(
            "People in Taiwan put English words into Mandarin sentences all the time. So the test we care about most is real lectures from a university course in Taiwan, given in both languages at once. We ran our model, Breeze and nine more open models on 500 clips.",
            "在臺灣，講中文時夾幾個英文字很平常。所以我們最看重的測試，是臺灣一門大學課程的真實錄音，老師邊講中文邊夾英文。我們拿 500 段錄音，測了自己的模型、Breeze，以及另外九套開放模型。",
          )}</P>
          <P>{b(
            "VoiceTecx-zh-TW is among the most accurate we tested. None of the nine was clearly more accurate than ours, and seven made clearly more errors. Those seven got 35 to 68 of every 100 English words wrong. Ours got 21 wrong.",
            "VoiceTecx-zh-TW 在我們測試的模型中名列前茅。九套模型沒有一套明顯比我們的準，有七套的錯誤明顯更多。那七套每 100 個英文字會錯 35 到 68 個，我們的是 21 個。",
          )}</P>
        </div>

        <Table
          head={[b("Lectures in Mandarin and English", "中英夾雜的課程錄音"), b("Errors per 100", "每 100 字的錯誤")]}
          rows={LECTURES.map((x) => ({ ours: x.ours, cells: [x.near ? `${x.name} *` : x.name, x.errors] }))}
          note={b("Lower is better. ML2021, 500 clips, one lecturer; each model in its better setting, with or without the app's prompt. None of the first four is clearly ahead of ours or behind it. * Trained on recordings of the same course.", "越低越好。ML2021，500 段錄音，同一位老師；每套模型取較好的設定，用或不用 App 的提示詞。前四名和我們的差距都不明顯，分不出高下。＊訓練時用過同一門課的錄音。")}
        />

        <div className={read}>
          <P>{b("We also compared it with what is built into every Mac. On FLEURS, a second public test, it was ahead of both of Apple's systems on words and on punctuation.", "我們也和 Mac 內建的辨識比較。在另一個公開測試集 FLEURS 上，它的文字和標點都領先 Apple 的兩套系統。")}</P>
        </div>

        <Table
          head={[b("System", "系統"), b("Words", "字詞"), b("Punctuation", "標點")]}
          rows={SYSTEMS.map((x) => ({ ours: x.ours, cells: [zh ? x.name.zh : x.name.en, x.words, x.marks] }))}
          note={b("Out of 100, higher is better. FLEURS Mandarin, 349 clips, on one MacBook Pro M5; the open models ran with the app's prompt. Most of these speakers are from mainland China, so this test says little about Taiwan's accent. The first four systems are too close in words to say which one is ahead.", "滿分 100，越高越好。FLEURS 華語 349 段錄音，在同一台 MacBook Pro M5 上測試；開放模型使用 App 的提示詞。說話者大多來自中國大陸，所以這個測試看不出臺灣口音的表現。前四套系統的字詞分數太接近，分不出高下。")}
        />

        <div className={read}>
          <P>{b("Other results, good and bad:", "其他結果，好壞都列出來：")}</P>
          <ul className="mt-4 list-disc space-y-3 pl-6 text-lg leading-relaxed text-foreground/90 marker:text-muted-foreground">
            <li>{b("On everyday dictation by our author, none of the nine wrote the words more accurately. One, Qwen3-ASR 1.7B, wrote better punctuation there (92 against 86).", "在作者本人的日常聽寫錄音上，九套模型沒有一套的文字比它準。其中 Qwen3-ASR 1.7B 的標點寫得更好（92 比 86）。")}</li>
            <li>{b("On sentences read aloud from Common Voice, four were more accurate: Qwen3-ASR 1.7B, TEA-ASR-1.1 and two helioslm models. For three of them, that data is close to what they were trained on, or probably is.", "在 Common Voice 的朗讀句子上，有四套比它準：Qwen3-ASR 1.7B、TEA-ASR-1.1，以及兩套 helioslm 模型。其中三套的訓練資料與這個測試相近，或很可能相近。")}</li>
          </ul>

          <H>{b("Limitations", "限制")}</H>
          <P>{b(
            "Our dictation test is one person reading 25 sentences in Mandarin and 5 in English. We have not tested noisy rooms, long meetings, children, older voices, regional accents or Taiwanese. More speakers come next.",
            "我們的聽寫測試只有一個人，華語 25 句、英文 5 句。吵雜的環境、長時間會議、小孩與長輩的聲音、各地口音和台語，都還沒有測過。下一步是加入更多說話者。",
          )}</P>

          <H>{b("Paper, code and data", "論文、程式碼與資料")}</H>
          <dl className="mt-6 divide-y divide-border border-y border-border text-base">
            {([
              [b("Paper", "論文"), <><a className={A} href={PAPER.pdf} target="_blank" rel="noopener noreferrer">PDF</a>{b(" or the ", "，或")}<a className={A} href={PAPER.page} target="_blank" rel="noopener noreferrer">{b("publication page on Zenodo", "Zenodo 發表頁")}</a>{b(". Free to share under CC BY 4.0. It uses the app's earlier name, SkyTecx.", "。採 CC BY 4.0 授權，可自由分享。文中的 App 使用舊名 SkyTecx。")}</>],
              [b("Code and results", "程式碼與結果"), <><a className={A} href={PAPER.code} target="_blank" rel="noopener noreferrer">tecxmate/voicetecx-paper</a>{b(": the scoring script and what each system wrote on the public tests, so you can check our numbers. Apache 2.0.", "：計分程式，以及各系統在公開測試上的輸出，你可以自己驗證數字。Apache 2.0 授權。")}</>],
              [b("Test sets", "測試資料"), <ul key="d" className="space-y-2">{DATA.map((d) => <li key={d.name}><a className={A} href={d.href} target="_blank" rel="noopener noreferrer">{d.name}</a><span className="block text-sm text-muted-foreground sm:inline"> {zh ? d.what.zh : d.what.en}</span></li>)}</ul>],
              [b("Model", "模型"), b(`It runs in the ${APP.name} app. The model file is not public.`, `已用在 ${APP.name} App 中。模型檔沒有公開。`)],
            ] as [ReactNode, ReactNode][]).map(([k, v], i) => (
              <div key={i} className="grid gap-1 py-4 sm:grid-cols-[9rem_1fr] sm:gap-6">
                <dt className="font-semibold text-foreground">{k}</dt><dd className="leading-relaxed text-foreground/90">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 text-base leading-relaxed text-muted-foreground">
            {b("With thanks to MediaTek Research for Breeze-ASR-25 and BreezyVoice, the volunteers of Mozilla Common Voice, the authors of FLEURS, and GPUtw for the training machine.", "感謝聯發創新基地公開 Breeze-ASR-25 與 BreezyVoice、Mozilla Common Voice 的志工、FLEURS 的作者，以及提供訓練主機的 GPUtw。")}
          </p>

          <H>{b("Citation", "引用格式")}</H>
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
    </article>
  )
}
