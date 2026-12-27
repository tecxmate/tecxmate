"use client"

import { useLanguage } from "@/components/language-provider"
import { StoryChapter } from "@/components/product-story-page"

// Voice typing apps, not computer-use agents (Niko, 2026-12-27: "now this is a voice to text app we need to compare it
// with other..."). Every cell is from the maker's own pages, read on 27 December 2026; what they don't say is "Not
// stated". Update the date when a cell changes. No price rows until our own price
// is announced (Niko, 2026-12-27); then all in US dollars, with the free plans.
//   Apple         support.apple.com/guide/mac-help/use-dictation-mh40584/mac, apple.com/macos/feature-availability
//   Wispr Flow    wisprflow.ai/pricing, wisprflow.ai/data-controls ("Transcription always occurs on the cloud"),
//                 docs.wisprflow.ai "Flow plans and what's included"
//   Typeless      typeless.com/pricing, typeless.com/data-controls ("Transcription is performed on the cloud")
//   Superwhisper  superwhisper.com, superwhisper.com/docs: Plans & Pricing, Voice models

type Bi = { en: string; zh: string }
const b = (en: string, zh: string): Bi => ({ en, zh })

// Each app its own colour, so the eye can follow a column. They tell the columns apart; they are not the makers' brand colours.
const APPS: { name: Bi; color: string }[] = [
  { name: b("VoiceTecx", "VoiceTecx"), color: "text-[#6b3fcc] dark:text-[#c7a8ff]" },
  { name: b("Apple Dictation", "Apple 內建聽寫"), color: "text-[#0060c0] dark:text-[#7db8ff]" },
  { name: b("Wispr Flow", "Wispr Flow"), color: "text-[#0f6b5f] dark:text-[#6fd3c3]" },
  { name: b("Typeless", "Typeless"), color: "text-[#b03a10] dark:text-[#ffab85]" },
  { name: b("Superwhisper", "Superwhisper"), color: "text-[#8a5a00] dark:text-[#f0c264]" },
]
const NS = b("Not stated", "未說明")
const MANY = b("One of 100+ languages", "有支援（100 多種語言）")

// rank: 2 strong (bold, in the app's colour), 1 in between, 0 weak or not stated (faint). Niko, 2026-12-20:
// "color bold means better, faint means worse", and again on 2026-12-27: "highlights the strengths".
type Rank = 0 | 1 | 2
const ROWS: { label: Bi; cells: Bi[]; rank: Rank[] }[] = [
  {
    rank: [2, 1, 0, 0, 1],
    label: b("Where your voice is processed", "語音在哪裡辨識"),
    cells: [
      b("On your computer", "自己的電腦"),
      b("Depends on the language", "看語言而定"),
      b("In the cloud", "雲端"),
      b("In the cloud", "雲端"),
      b("On your computer, or the cloud", "自己的電腦或雲端"),
    ],
  },
  {
    rank: [2, 1, 1, 1, 1],
    label: b("Taiwan Mandarin", "台灣國語"),
    cells: [b("Our own model, made for it", "有自己訓練的模型"), b("One of its languages", "有支援"), MANY, MANY, MANY],
  },
  {
    rank: [2, 0, 0, 0, 1],
    label: b("Audio files to text", "錄音檔轉文字"),
    cells: [b("Yes", "有"), NS, NS, NS, b("Paid plan", "付費方案")],
  },
  {
    rank: [1, 1, 2, 2, 2],
    label: b("Works on", "支援平台"),
    cells: [
      b("Mac; Windows soon", "Mac；Windows 即將推出"),
      b("Apple devices", "Apple 裝置"),
      b("Mac, Windows, Linux, phones", "Mac、Windows、Linux、手機"),
      b("Mac, Windows, Linux, phones", "Mac、Windows、Linux、手機"),
      b("Mac, Windows, Linux, phones", "Mac、Windows、Linux、手機"),
    ],
  },
]

/** How VoiceTecx compares with other voice typing apps. */
export function SkyTecxCompare() {
  const { language } = useLanguage()
  const l = language === "zh" ? "zh" : "en"
  return (
    <StoryChapter
      id="compare"
      tone="muted"
      title={l === "zh" ? <>和其他<span className="whitespace-nowrap">語音輸入</span>比較</> : "How VoiceTecx compares"}
    >
      {/* The table of tecxmate/design BRAND.md: one line round it, fainter lines between the rows. On phones it slides
          sideways and the first column stays. */}
      <div role="region" tabIndex={0} aria-label={l === "zh" ? "語音輸入比較表" : "Comparison of voice typing apps"} className="overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8c52ff] border border-[#b4b4b9] bg-card dark:border-[#58585d]">
        <table className="w-full min-w-[52rem] table-fixed text-left text-base leading-6">
          <colgroup>
            <col className="w-28 md:w-[17%]" />
            {APPS.map((a) => <col key={a.name.en} />)}
          </colgroup>
          <thead>
            <tr>
              <th scope="col" className="sticky left-0 z-10 bg-card px-4 py-2.5"><span className="sr-only">{l === "zh" ? "項目" : "What"}</span></th>
              {APPS.map((a) => (
                <th key={a.name.en} scope="col" className={`px-4 py-2.5 align-bottom text-sm font-semibold ${a.color}`}>{a.name[l]}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r) => (
              <tr key={r.label.en} className="border-t border-border">
                <th scope="row" className="sticky left-0 z-10 bg-card px-4 py-3 align-top text-sm font-normal leading-6 text-muted-foreground">{r.label[l]}</th>
                {r.cells.map((c, i) => (
                  <td key={APPS[i].name.en} className={`px-4 py-3 align-top ${r.rank[i] === 2 ? `font-bold ${APPS[i].color}` : r.rank[i] === 1 ? "font-medium text-foreground" : "text-muted-foreground"}`}>{c[l]}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mx-auto mt-6 max-w-3xl text-center text-sm text-muted-foreground [text-wrap:balance]">
        {l === "zh"
          ? "資料來自各公司官網（2026 年 12 月 27 日）。「未說明」是指我們看過的頁面沒有提到。名稱為各公司的商標，與 TECXMATE 無合作關係。"
          : "From each maker's own website, 27 December 2026. “Not stated” means the pages we read don’t say. Names are their owners' trademarks; TECXMATE is not affiliated with them."}
      </p>
    </StoryChapter>
  )
}
