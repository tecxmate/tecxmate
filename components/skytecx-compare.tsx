"use client"

import { useLanguage } from "@/components/language-provider"
import { StoryChapter } from "@/components/product-story-page"

// Voice typing apps, not computer-use agents (Niko, 2026-12-27: "now this is a voice to text app we need to compare it
// with other..."). Every cell is from the maker's own pages, read on 27 December 2026; what they don't say is "Not
// stated". Update the date when a cell changes. Prices are all in US dollars (Niko, 2026-12-27: "some buyers may be from
// Singapore or some other Southeast Asian"); ours is NT$149 a month at about 33 to the dollar.
//   Apple         support.apple.com/guide/mac-help/use-dictation-mh40584/mac, apple.com/macos/feature-availability
//   Wispr Flow    wisprflow.ai/pricing, wisprflow.ai/data-controls ("Transcription always occurs on the cloud"),
//                 docs.wisprflow.ai "Flow plans and what's included"
//   Typeless      typeless.com/pricing, typeless.com/data-controls ("Transcription is performed on the cloud")
//   Superwhisper  superwhisper.com, superwhisper.com/docs: Plans & Pricing, Voice models

type Bi = { en: string; zh: string }
const b = (en: string, zh: string): Bi => ({ en, zh })

const APPS: Bi[] = [b("SkyTecx", "SkyTecx"), b("Apple Dictation", "Apple 內建聽寫"), b("Wispr Flow", "Wispr Flow"), b("Typeless", "Typeless"), b("Superwhisper", "Superwhisper")]
const NS = b("Not stated", "未說明")
const MANY = b("One of 100+ languages", "100 多種語言之一")

const ROWS: { label: Bi; cells: Bi[] }[] = [
  {
    label: b("Where your voice is processed", "語音在哪裡處理"),
    cells: [
      b("On your computer", "你的電腦上"),
      b("Depends on the language", "依語言而定"),
      b("In the cloud", "雲端"),
      b("In the cloud", "雲端"),
      b("On your computer, or the cloud", "你的電腦上，或雲端"),
    ],
  },
  {
    label: b("Taiwan Mandarin", "臺灣華語"),
    cells: [b("Our own model, made for it", "自家專屬模型"), b("One of its languages", "支援的語言之一"), MANY, MANY, MANY],
  },
  {
    label: b("Audio files to text", "錄音檔轉文字"),
    cells: [b("Yes", "有"), NS, NS, NS, b("Paid plan", "付費方案")],
  },
  {
    label: b("Free", "免費"),
    cells: [
      b("300 minutes a month", "每月 300 分鐘"),
      b("Included with the Mac", "Mac 內建"),
      b("Limited words a week", "每週限字數"),
      b("Limited words", "限字數"),
      b("No limit, with on-device models", "不限，使用電腦上的模型"),
    ],
  },
  {
    label: b("Paid, by the month", "付費，月繳"),
    cells: [b("About US$4.50, planned", "約 US$4.50（規劃中）"), b("None", "無"), b("US$15", "US$15"), b("US$30", "US$30"), b("US$8.49", "US$8.49")],
  },
  {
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

/** How SkyTecx compares with other voice typing apps. */
export function SkyTecxCompare() {
  const { language } = useLanguage()
  const l = language === "zh" ? "zh" : "en"
  return (
    <StoryChapter
      id="compare"
      tone="muted"
      title={l === "zh" ? <>和其他<span className="whitespace-nowrap">語音輸入</span>比較</> : "How SkyTecx compares"}
    >
      {/* The table of tecxmate/design BRAND.md: one line round it, fainter lines between the rows. On phones it slides
          sideways and the first column stays. */}
      <div role="region" tabIndex={0} aria-label={l === "zh" ? "語音輸入比較表" : "Comparison of voice typing apps"} className="overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8c52ff] border border-[#b4b4b9] bg-card dark:border-[#58585d]">
        <table className="w-full min-w-[52rem] table-fixed text-left text-base leading-6">
          <colgroup>
            <col className="w-28 md:w-[17%]" />
            {APPS.map((a) => <col key={a.en} />)}
          </colgroup>
          <thead>
            <tr>
              <th scope="col" className="sticky left-0 z-10 bg-card px-4 py-2.5"><span className="sr-only">{l === "zh" ? "項目" : "What"}</span></th>
              {APPS.map((a, i) => (
                <th key={a.en} scope="col" className={`px-4 py-2.5 align-bottom text-sm font-semibold ${i ? "text-foreground" : "text-[#6b3fcc] dark:text-[#c7a8ff]"}`}>{a[l]}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r) => (
              <tr key={r.label.en} className="border-t border-border">
                <th scope="row" className="sticky left-0 z-10 bg-card px-4 py-3 align-top text-sm font-normal leading-6 text-muted-foreground">{r.label[l]}</th>
                {r.cells.map((c, i) => (
                  <td key={APPS[i].en} className={`px-4 py-3 align-top ${i ? (c === NS ? "text-muted-foreground" : "text-foreground") : "font-semibold text-foreground"}`}>{c[l]}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mx-auto mt-6 max-w-3xl text-center text-sm text-muted-foreground [text-wrap:balance]">
        {l === "zh"
          ? "依各公司官網，2026 年 12 月 27 日；「未說明」表示我們查閱的頁面沒有提到。名稱為各公司的商標，與 TECXMATE 無合作關係。"
          : "From each maker's own website, 27 December 2026. “Not stated” means the pages we read don’t say. Names are their owners' trademarks; TECXMATE is not affiliated with them."}
      </p>
    </StoryChapter>
  )
}
