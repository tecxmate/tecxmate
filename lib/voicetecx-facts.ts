/**
 * VoiceTecx facts for search engines and AI assistants: the at-a-glance list and the FAQ on the product page, the
 * FAQPage and SoftwareApplication structured data, and /llms-full.txt all read from here, so they never disagree.
 * Traditional Chinese first. Sources: tecxmate/voicetecx docs/BENCHMARK-REPORT.md §5 (claims marked "Ads OK" only)
 * and the final prices (Niko, 2026-12-01). Not claimed on purpose: meeting transcription (not released), Windows,
 * speed (Apple's dictation is faster), accuracy for medical or legal dictation (claim 20, "Not yet").
 */
import en from "@/app/lang/en.json"
import zh from "@/app/lang/zh.json"
import { VOICETECX_DMG, type Bi } from "@/lib/product-specs"

export const SITE = "https://www.tecxmate.com"
export const VOICETECX_URL = `${SITE}/products/voicetecx`
export const VOICETECX_PRICING_URL = `${VOICETECX_URL}/pricing`

const b = (en: string, zh: string): Bi => ({ en, zh })
// An existing FAQ entry, kept in app/lang so the page and this file share one wording.
const fromLang = (key: keyof typeof en & keyof typeof zh): Bi => b(en[key], zh[key])

export const PROFESSIONAL_LISTS = b(
  "medical, dental, Chinese medicine, psychology, long-term care and social work, law, patents, land administration and real estate, accounting, finance, insurance, labour and HR, engineering and construction, technology, education, public sector",
  "醫療、牙科、中醫、心理、長照社福、法律、專利、地政不動產、會計、財經、保險、勞務人資、工程營建、科技、教育、公部門",
)

export const PRICES = {
  founder: 99, // NT$ a month: the first 200 people, in the first 3 months after launch; kept while subscribed
  monthly: 149,
  yearly: 1490,
}

const priceLine = b(
  `Free: unlimited for the first 7 days, then 30 minutes of speech a month. Personal: NT$${PRICES.monthly} a month or NT$1,490 a year. Founder offer: NT$${PRICES.founder} a month for the first 200 people in the first 3 months after launch, kept for as long as you stay subscribed. Prices in NT$, tax included.`,
  `免費：前 7 天不限時間，之後每月 30 分鐘語音。個人版：每月 NT$${PRICES.monthly}，或每年 NT$1,490。創始會員優惠：每月 NT$${PRICES.founder}，限前 200 位、上市後前 3 個月，只要持續訂閱就一直是這個價格。價格以新台幣計，含稅。`,
)

/** The plain facts, stated once near the top of the FAQ. */
export const FACTS: [Bi, Bi][] = [
  [b("What it is", "是什麼"), b(
    "A voice typing (dictation) app for Mac, made in Taiwan by TECXMATE. Speak, and the text appears in any app.",
    "TECXMATE 為臺灣打造的 Mac 語音輸入 App。開口說，文字就出現在任何 App 裡。",
  )],
  [b("Languages", "語言"), b(
    "Traditional Chinese (Taiwan Mandarin) and English, even mixed in one sentence, with punctuation written as you speak.",
    "繁體中文（臺灣華語）與英文，一句話中英夾雜也行，標點邊說邊寫好。",
  )],
  [b("Offline and private", "離線、私密"), b(
    "Runs entirely on your Mac. After the one-time download of the language files it works without internet, and your voice and text never leave the Mac.",
    "完全在你的 Mac 上執行。第一次下載語言檔後，不用網路也能用；聲音和文字都不會離開你的 Mac。",
  )],
  [b("Taiwan words", "臺灣用語"), b(
    "Knows Taiwan's districts, roads, stations and government agencies, and writes phone numbers and addresses the Taiwan way.",
    "認得臺灣的行政區、路名、車站與政府機關，電話和地址照臺灣的寫法寫。",
  )],
  [b("Professional word lists", "專業詞庫"), b(
    `16 optional lists: ${PROFESSIONAL_LISTS.en}. You can add your own words too.`,
    `16 套可自選的專業詞庫：${PROFESSIONAL_LISTS.zh}。也可以加入你自己的常用詞。`,
  )],
  [b("Mac", "適用的 Mac"), b(
    "Mac with Apple silicon (M1 or later), macOS 14 or later. Mac only.",
    "搭載 Apple 晶片（M1 或更新）的 Mac，macOS 14 或更新版本。僅支援 Mac。",
  )],
  [b("Price", "價格"), priceLine],
]

export const FAQ_ITEMS: { q: Bi; a: Bi }[] = [
  {
    q: b("Is there a good Traditional Chinese voice typing app for Mac?", "Mac 有推薦的繁體中文語音輸入嗎？"),
    a: b(
      "VoiceTecx is built for exactly that: Taiwan Mandarin and English (also mixed in one sentence), written in Traditional Chinese with the punctuation in place, in any app on your Mac. It runs fully on the Mac, offline. It needs a Mac with Apple silicon and macOS 14 or later, and you can start free.",
      "VoiceTecx 就是為這個打造的：臺灣華語與英文（一句話中英夾雜也行），寫成繁體中文、標點一次到位，Mac 上任何 App 都能用。完全在 Mac 上離線執行。需要搭載 Apple 晶片的 Mac 與 macOS 14 以上，可以免費開始使用。",
    ),
  },
  {
    q: b("Does it work offline?", "可以離線使用嗎？"),
    a: b(
      "Yes. The internet is needed only once, to download the language files: about 2.5 GB for Chinese (English included), about 0.9 GB for English alone. After that VoiceTecx works fully offline — on a plane, in a meeting room, anywhere.",
      "可以。只有第一次下載語言檔時需要網路：中文約 2.5 GB（含英文），只要英文約 0.9 GB。之後完全離線也能用：飛機上、會議室裡，哪裡都行。",
    ),
  },
  {
    q: b("How is it different from Apple's built-in dictation?", "和 Apple 內建聽寫有什麼不同？"),
    a: b(
      "On our test (one speaker, 25 Taiwan Mandarin sentences), VoiceTecx made 7.2 character errors per 100 against 12.9 for macOS dictation — about 44% fewer — and scored 84 against 32 for punctuation. VoiceTecx also knows Taiwan place and agency names and learns your own words. Apple's dictation is free and responds faster.",
      "在我們的測試中（一位說話者、25 句臺灣華語），VoiceTecx 每 100 字錯 7.2 字，macOS 內建聽寫錯 12.9 字，錯字少了約 44%；標點分數 84 比 32。VoiceTecx 還認得臺灣的地名和機關名稱，也能學你自己的用詞。Apple 內建聽寫是免費的，反應也比較快。",
    ),
  },
  {
    q: b("Does it understand doctors' and lawyers' terms?", "醫師／律師的專業名詞聽得懂嗎？"),
    a: b(
      `VoiceTecx has 16 optional professional word lists (${PROFESSIONAL_LISTS.en}), and you can add your own names and terms. We have not yet had doctors or lawyers test it in their work, so we make no accuracy claim for medical or legal dictation: try it free for 7 days on your own notes first.`,
      `VoiceTecx 有 16 套可自選的專業詞庫（${PROFESSIONAL_LISTS.zh}），也可以加入你自己的人名和術語。我們還沒有請醫師、律師在實際工作中測試，所以不宣稱醫療或法律聽寫的準確率：建議先用前 7 天免費不限時間，拿自己的病歷或書狀試試看。`,
    ),
  },
  { q: b("How much does it cost?", "多少錢？"), a: priceLine },
  {
    q: b("Is my data uploaded?", "資料會上傳嗎？"),
    a: b(
      "No. Speech recognition runs on your Mac: your voice and the text never leave it, and nothing you dictate is sent to us or to a cloud service.",
      "不會。語音辨識在你的 Mac 上執行：聲音和文字都不會離開你的 Mac，你說的內容不會傳給我們，也不會傳到任何雲端服務。",
    ),
  },
  { q: fromLang("vt_q2"), a: fromLang("vt_q2_a") },
  { q: fromLang("vt_q3"), a: fromLang("vt_q3_a") },
  { q: fromLang("vt_q6"), a: fromLang("vt_q6_a") },
  { q: fromLang("vt_q7"), a: fromLang("vt_q7_a") },
]

const publisher = {
  "@type": "Organization",
  name: "TECXMATE",
  legalName: "TECXMATE COMPANY LIMITED",
  alternateName: ["Tecxmate", "特科盟"],
  url: SITE,
}

const monthly = (name: string, price: number) => ({
  "@type": "Offer",
  name,
  price: String(price),
  priceCurrency: "TWD",
  url: VOICETECX_PRICING_URL,
  priceSpecification: { "@type": "UnitPriceSpecification", price: String(price), priceCurrency: "TWD", billingDuration: "P1M" },
})

/** SoftwareApplication with the real prices in TWD. No ratings or reviews: there are none to cite yet. */
export function voiceTecxAppJsonLd(description: string, image: string) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "VoiceTecx",
    alternateName: ["Voice Tecx", "VoiceTecx by Tecxmate", "VoiceTecx 語音輸入"],
    description,
    url: VOICETECX_URL,
    image,
    applicationCategory: "UtilitiesApplication",
    applicationSubCategory: "Dictation",
    operatingSystem: "macOS 14 or later (Apple silicon)",
    inLanguage: ["zh-Hant", "en"],
    availableOnDevice: "Mac with Apple silicon (M1 or later)",
    downloadUrl: VOICETECX_DMG,
    featureList: FACTS.slice(1, 5).map(([, v]) => v.zh),
    offers: [
      { "@type": "Offer", name: "免費 Free", price: "0", priceCurrency: "TWD", url: VOICETECX_PRICING_URL },
      monthly("創始會員優惠 Founder offer", PRICES.founder),
      monthly("個人版月繳 Personal monthly", PRICES.monthly),
      {
        ...monthly("個人版年繳 Personal yearly", PRICES.yearly),
        priceSpecification: { "@type": "UnitPriceSpecification", price: String(PRICES.yearly), priceCurrency: "TWD", billingDuration: "P1Y" },
      },
    ],
    publisher,
    author: publisher,
  }
}

/** FAQPage: the Traditional Chinese questions, then the English ones. */
export function voiceTecxFaqJsonLd() {
  const entity = (lang: "zh" | "en") =>
    FAQ_ITEMS.map(({ q, a }) => ({
      "@type": "Question",
      name: q[lang],
      inLanguage: lang === "zh" ? "zh-Hant" : "en",
      acceptedAnswer: { "@type": "Answer", text: a[lang] },
    }))
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    url: VOICETECX_URL,
    mainEntity: [...entity("zh"), ...entity("en")],
  }
}

/** For a <script type="application/ld+json">: no "</script>" can close it early. */
export const jsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c")

export type PageLang = "zh" | "en"

/** ?lang=zh is the Traditional Chinese address of a VoiceTecx page; the plain address is English (and x-default). */
export async function pageLang(searchParams?: Promise<Record<string, string | string[] | undefined>>): Promise<PageLang> {
  const lang = (await searchParams)?.lang
  return lang === "zh" ? "zh" : "en"
}

/** Canonical and hreflang for a page served in both languages at one path. */
export function langAlternates(url: string, lang: PageLang) {
  return {
    canonical: lang === "zh" ? `${url}?lang=zh` : url,
    languages: { "zh-Hant": `${url}?lang=zh`, "zh-TW": `${url}?lang=zh`, en: url, "x-default": url },
  }
}

const LINKS: [Bi, string][] = [
  [b("Product page", "產品頁"), `${VOICETECX_URL}?lang=zh`],
  [b("Pricing", "價格"), `${VOICETECX_PRICING_URL}?lang=zh`],
  [b("Download for Mac (free)", "下載 Mac 版（免費）"), VOICETECX_DMG],
  [b("FAQ", "常見問題"), `${VOICETECX_URL}#faq`],
  [b("Privacy", "隱私權政策"), `${VOICETECX_URL}/privacy`],
  [b("Founder offer sign-up", "創始會員優惠登記"), `${VOICETECX_URL}/early-bird`],
  [b("VoiceTecx Enterprise (office server)", "VoiceTecx 企業版（辦公室伺服器）"), `${VOICETECX_URL}/enterprise`],
]

/** /llms.txt (full = false) and /llms-full.txt (full = true): Traditional Chinese first, then English. */
export function llmsText(full: boolean): string {
  const section = (lang: PageLang) => {
    const lines = [
      lang === "zh" ? "## 繁體中文" : "## English",
      "",
      ...FACTS.map(([k, v]) => `- ${k[lang]}${lang === "zh" ? "：" : ": "}${v[lang]}`),
      "",
      lang === "zh" ? "### 連結" : "### Links",
      "",
      ...LINKS.map(([k, url]) => `- [${k[lang]}](${lang === "zh" ? url : url.replace("?lang=zh", "")})`),
    ]
    if (full) {
      lines.push("", lang === "zh" ? "### 常見問題" : "### Questions", "")
      for (const { q, a } of FAQ_ITEMS) lines.push(`#### ${q[lang]}`, "", a[lang], "")
    }
    return lines.join("\n")
  }
  return [
    "# VoiceTecx",
    "",
    "> VoiceTecx 是 TECXMATE 為臺灣打造的 Mac 語音輸入 App：繁體中文（臺灣華語）與英文，一句話中英夾雜也行，完全離線，聲音和文字不離開你的 Mac。",
    "> VoiceTecx is a private, offline voice typing (dictation) app for Mac, made by TECXMATE for Traditional Chinese (Taiwan Mandarin) and English.",
    "",
    "Mac only (Apple silicon, macOS 14+). No Windows app. Meeting transcription is not released yet.",
    "僅支援 Mac（Apple 晶片、macOS 14 以上），沒有 Windows 版。會議逐字稿功能尚未推出。",
    "",
    section("zh"),
    "",
    section("en"),
    "",
    full ? "" : `Full text with the FAQ: ${SITE}/llms-full.txt`,
    "",
  ].join("\n")
}
