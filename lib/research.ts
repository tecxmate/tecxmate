/**
 * The TECXMATE research series on /research: every public study from each TECXMATE project, each with its own page
 * at /research/<id> (Niko, 2026-12-22: one layout for every study, read like a technical-report series).
 *
 * Facts only. Every number, abstract and caption here comes from the study itself; never invent an abstract, a
 * figure or an author. Where a study has no written abstract yet, the abstract is its finding. VoiceTecx facts come
 * from tecxmate/voicetecx docs/BENCHMARK-REPORT.md, claims its §5 marks "Ads OK" or "On the website", and from the
 * published /research/voicetecx page.
 *
 * Full papers (PDF) are kept in R2 and served by app/research/papers/[file]/route.ts: see docs/RESEARCH_PAPERS.md.
 */

export type ResearchProject = "BizMap" | "DataTecx" | "AlphaTecx" | "Voltecx" | "VoiceTecx"

export type Bi = { en: string; zh: string }

/** One PDF in R2 at research/papers/<file>; `bytes` is its exact size, for the download label. */
export type PaperFile = { file: string; bytes: number }

export type Study = {
  /** The URL slug: /research/<id>. */
  id: string
  project: ResearchProject
  /** Sentence case. */
  title: Bi
  topic: Bi
  /** Year and month published, YYYY-MM. */
  month: string
  /** Only when known; the Authors row is left out otherwise. Never invent names. */
  authors?: string[]
  /** The one-line finding, kept for reference and for cards that have no abstract. */
  finding: Bi
  /** The line under the title on the card: what the study is about, without figures. `finding` when left out. */
  subtitle?: Bi
  abstract: Bi
  method?: Bi
  /** At most 3. */
  keyFigures?: { value: string | Bi; label: Bi }[]
  figure?: { image: string | Bi; width: number; height: number; caption: Bi; source: Bi }
  /** The full paper, once it is in R2. */
  pdf?: { en?: PaperFile; zh?: PaperFile; version: string }
  /** An interactive version on another site (a map, a dashboard). */
  interactiveUrl?: string
  /** Fuller result tables on this site, linked from Results. */
  resultsUrl?: string
  /** The product built on the study: a plain detail row, not a call to action. */
  relatedProduct?: { name: string; url: string }
  /** false keeps a study out of the index, the sitemap and its own page. */
  public: boolean
}

export const STUDIES: Study[] = [
  {
    // Its page is a story of its own (app/research/voicetecx-zh-tw), not the common layout; this entry is its card.
    id: "voicetecx-zh-tw",
    project: "VoiceTecx",
    title: { zh: "教語音模型寫臺灣華語的標點", en: "Teaching a speech model to punctuate Taiwan Mandarin" },
    topic: { zh: "語音辨識", en: "Speech recognition" },
    month: "2026-12",
    authors: ["Hoang-Phuong Doan"],
    finding: { zh: "一套模型就能寫出文字和標點", en: "One model writes the words and the punctuation" },
    abstract: {
      zh: "聯發科 Breeze-ASR-25 很會聽臺灣華語，但幾乎不寫標點。我們只訓練它負責寫字的那一半，現在一套模型就能寫出文字和標點。",
      en: "MediaTek's Breeze-ASR-25 hears Taiwan Mandarin well but writes almost no punctuation. We trained only the half that writes, and one model now does both.",
    },
    keyFigures: [{ value: "1 → 84", label: { zh: "標點分數，滿分 100（公開測試集 FLEURS）", en: "punctuation score, out of 100 (FLEURS, a public test)" } }],
    relatedProduct: { name: "VoiceTecx", url: "/products/voicetecx" },
    public: true,
  },
  {
    id: "cafe-zhongxiao",
    project: "BizMap",
    title: { zh: "忠孝東路二段咖啡店位置研究", en: "Café positions on Zhongxiao East Road, Section 2" },
    topic: { zh: "商業", en: "Business" },
    month: "2026-11",
    finding: {
      zh: "辦公客人多，但咖啡店也特別密集",
      en: "Many office customers nearby, but a crowded corner for cafés",
    },
    // No written abstract yet: the abstract is the finding.
    abstract: {
      zh: "辦公客人多，但咖啡店也特別密集。",
      en: "Many office customers nearby, but a crowded corner for cafés.",
    },
    interactiveUrl: "https://map.tecxmate.com/research/cafe-zhongxiao",
    relatedProduct: { name: "BizMap", url: "/products/bizmap" },
    public: true,
  },
  {
    id: "pharmacy-access",
    project: "BizMap",
    title: { zh: "臺灣藥局可近性偏低鄉鎮研究", en: "Townships with low pharmacy access in Taiwan" },
    topic: { zh: "健康", en: "Health" },
    month: "2026-11",
    finding: {
      zh: "47 個鄉鎮沒有健保藥局，約 28 萬人住在那裡",
      en: "47 townships have no NHI pharmacy; about 284,000 people live there",
    },
    subtitle: { zh: "哪些鄉鎮沒有健保藥局，住在那裡的人有多少", en: "Which townships have no NHI pharmacy, and how many people live there" },
    abstract: {
      zh: "本研究找出臺灣藥局可近性偏低的鄉鎮。47 個鄉鎮沒有健保藥局，約 28 萬人住在那裡。",
      en: "This study identifies the townships in Taiwan with low pharmacy access. 47 townships have no NHI pharmacy; about 284,000 people live there.",
    },
    keyFigures: [
      { value: "47", label: { zh: "個鄉鎮沒有健保藥局", en: "townships with no NHI pharmacy" } },
      { value: { en: "≈284,000", zh: "約 28 萬" }, label: { zh: "人住在這些鄉鎮", en: "people living in those townships" } },
    ],
    interactiveUrl: "https://health.tecxmate.com/",
    relatedProduct: { name: "BizMap", url: "/products/bizmap" },
    public: true,
  },
  {
    id: "voltecx-accuracy",
    project: "Voltecx",
    title: { zh: "電力電子模擬器準確度報告", en: "Power electronics simulator accuracy report" },
    topic: { zh: "電力電子", en: "Power electronics" },
    month: "2026-11",
    finding: {
      zh: "338 項比對中有 322 項落在容許誤差內，對照解析解、ngspice 與規格書數值",
      en: "322 of 338 checks fall within tolerance against analytic, ngspice and data-sheet references",
    },
    abstract: {
      zh: "338 項比對中有 322 項落在容許誤差內，對照解析解、ngspice 與規格書數值。",
      en: "322 of 338 checks fall within tolerance against analytic, ngspice and data-sheet references.",
    },
    keyFigures: [{ value: "322 / 338", label: { zh: "項比對落在容許誤差內", en: "checks within tolerance" } }],
    relatedProduct: { name: "Voltecx", url: "/products/voltecx" },
    // Hidden (Niko, 2026-11-28) until the product's own site is public.
    public: false,
  },
  {
    id: "voicetecx-benchmark",
    project: "VoiceTecx",
    title: { zh: "同一批錄音，五套離線語音辨識", en: "Five offline speech tools, same recordings" },
    topic: { zh: "語音辨識", en: "Speech recognition" },
    month: "2026-11",
    finding: {
      zh: "我們 2026 年 11 月的測試，一位說話者：臺灣華語錯字比 Mac 內建聽寫少約 44%，標點也更好（85 比 34）。Apple 比較快",
      en: "Our November 2026 test, one speaker: about 44% fewer mistakes in Taiwan Mandarin than Mac dictation, and better punctuation (85 vs 34). Apple is faster",
    },
    // BENCHMARK-REPORT.md §5 claims 1 and 6 (Ads OK, On the website); system names and scores as on /research/voicetecx.
    subtitle: { zh: "VoiceTecx、Breeze、Whisper 和 Apple 的兩套聽寫，在同一台 Mac 上聽同一批錄音", en: "VoiceTecx, Breeze, Whisper and Apple's two dictation systems on the same Mac" },
    abstract: {
      zh: "我們以同一批錄音比較五套在 Mac 上離線執行的語音辨識系統：VoiceTecx、MediaTek Breeze-ASR-25（原版）、OpenAI Whisper turbo（原版）、Apple macOS 聽寫與 Apple SpeechAnalyzer（macOS 26）。在一位說話者朗讀的 25 句臺灣華語上，VoiceTecx 的 11 月版本（標準模式）錯字比 macOS 聽寫少約 44%，標點分數為 85 比 34；與 Apple SpeechAnalyzer 相比，每 100 字錯字為 7.2 比 15.5。Apple 的兩套系統邊說邊寫，因此說完後出字較快。以上結果僅來自一位說話者與我們的測試。App 目前的模型於 2026 年 12 月以同一批錄音測試，字元正確率為 92.3，標點分數為 84。",
      en: "We compared five speech recognition systems that run offline on a Mac, on the same recordings: VoiceTecx, MediaTek Breeze-ASR-25 (original), OpenAI Whisper turbo (original), Apple macOS Dictation and Apple SpeechAnalyzer (macOS 26). On 25 Taiwan Mandarin sentences read by one speaker, the November version of VoiceTecx (Standard mode) made about 44% fewer character errors than macOS Dictation and scored 85 against 34 for punctuation. Against Apple SpeechAnalyzer, it made 7.2 against 15.5 character errors per 100 characters. Both Apple systems transcribe while the speaker is talking, so they finish sooner after speech ends. These results come from one speaker on our tests. The app with its present model, tested on the same recordings in December 2026, scores 92.3 for character accuracy and 84 for punctuation.",
    },
    // As published on /research/voicetecx (vt_num_lead, vt_num_note), and BENCHMARK-REPORT.md §2.3.
    method: {
      zh: "一位說話者朗讀同一批 25 句臺灣華語，每套系統都辨識同一批錄音，並以同一套規則計分。字元正確率 = 100 減去每 100 字的錯字數；標點分數為標點位置的 F1。測試於 2026 年 11 月在 MacBook Pro M5（16 GB 統一記憶體）上進行，使用電池並開啟低耗電模式。",
      en: "One speaker read the same 25 Taiwan Mandarin sentences, and every system transcribed the same recordings, scored with the same rules. Character accuracy is 100 minus the character errors per 100 characters; the punctuation score is the F1 of the punctuation marks. The tests ran in November 2026 on a MacBook Pro M5 with 16 GB of unified memory, on battery in Low Power Mode.",
    },
    keyFigures: [
      { value: "≈44%", label: { zh: "錯字比 macOS 聽寫少（臺灣華語）", en: "fewer character errors than macOS Dictation (Taiwan Mandarin)" } },
      { value: "85 vs 34", label: { zh: "標點分數，VoiceTecx 比 macOS 聽寫", en: "punctuation score, VoiceTecx vs macOS Dictation" } },
      { value: "5", label: { zh: "套離線系統，同一批錄音", en: "offline systems on the same recordings" } },
    ],
    figure: {
      image: { en: "/research/voicetecx-benchmark-en.png", zh: "/research/voicetecx-benchmark-zh.png" },
      width: 1200,
      height: 630,
      caption: {
        zh: "各系統的字元正確率、標點分數與說完後的出字時間（節錄）。",
        en: "Character accuracy, punctuation score and time to text after speech ends, per system (excerpt).",
      },
      source: {
        zh: "來源：TECXMATE 測試，一位說話者，25 句，MacBook Pro M5 16 GB，2026 年 11 月。",
        en: "Source: TECXMATE tests, one speaker, 25 sentences, MacBook Pro M5 16 GB, November 2026.",
      },
    },
    resultsUrl: "/research/voicetecx",
    relatedProduct: { name: "VoiceTecx", url: "/products/voicetecx" },
    public: true,
  },
  {
    id: "voicetecx-taiwan-names",
    project: "VoiceTecx",
    title: { zh: "自動改對臺灣地名和機關名", en: "Fixing Taiwan place and office names" },
    topic: { zh: "語音辨識", en: "Speech recognition" },
    month: "2026-11",
    finding: {
      zh: "368 個鄉鎮市區、35,798 條路名、367 個車站、117 個政府機關。在 172,221 段本來就正確的文字上測試，名稱修正沒有改動任何一段",
      en: "368 districts, 35,798 roads, 367 stations, 117 government offices. In our test on 172,221 passages that were already correct, the name corrections changed none",
    },
    // The finding, plus BENCHMARK-REPORT.md §5 claim 8 (Ads OK for the safety; the fix rates are research only).
    subtitle: { zh: "用內建的臺灣名稱清單改正地名，也檢查會不會改錯原本正確的文字", en: "Correcting names from built-in lists, and checking that correct text is left alone" },
    abstract: {
      zh: "VoiceTecx 以內建的臺灣名稱清單修正辨識結果：368 個鄉鎮市區、35,798 條路名、367 個鐵路與捷運車站、117 個政府機關。我們在測試中把這些修正規則套用在 172,221 段本來就正確的文字上，沒有改動任何一段。這項測試只檢查規則是否會誤改正確的文字，並不衡量它修正錯誤名稱的比率。",
      en: "VoiceTecx corrects its transcripts against built-in lists of Taiwan names: 368 districts, 35,798 roads, 367 rail and MRT stations and 117 government offices. In our test, we ran these correction rules over 172,221 passages that were already correct, and they changed none of them. This test checks only that the rules leave correct text alone; it does not measure how often they fix a wrong name.",
    },
    keyFigures: [
      { value: "172,221", label: { zh: "段正確文字受測，無一被改動（我們的測試）", en: "correct passages tested, none changed (our test)" } },
      { value: "35,798", label: { zh: "條路名", en: "roads" } },
      { value: "368", label: { zh: "個鄉鎮市區", en: "districts" } },
    ],
    figure: {
      image: { en: "/research/voicetecx-taiwan-names-en.png", zh: "/research/voicetecx-taiwan-names-zh.png" },
      width: 1200,
      height: 468,
      caption: {
        zh: "修正範例：地名、機關名、電話號碼與法條。",
        en: "Examples of corrections: place names, government offices, phone numbers and law articles.",
      },
      source: { zh: "來源：TECXMATE 測試，2026 年 11 月。", en: "Source: TECXMATE tests, November 2026." },
    },
    relatedProduct: { name: "VoiceTecx", url: "/products/voicetecx#taiwan" },
    public: true,
  },
]

export const PROJECTS: ResearchProject[] = ["BizMap", "DataTecx", "AlphaTecx", "Voltecx", "VoiceTecx"]

/** Public studies, newest first. */
export function publicStudies(): Study[] {
  return STUDIES.filter((s) => s.public).sort((a, b) => b.month.localeCompare(a.month))
}

export function findPublicStudy(id: string): Study | undefined {
  return STUDIES.find((s) => s.public && s.id === id)
}

export const pick = (v: string | Bi, lang: "en" | "zh") => (typeof v === "string" ? v : v[lang])

export function monthLabel(month: string, lang: "en" | "zh", style: "short" | "long" = "short") {
  const [y, m] = month.split("-").map(Number)
  if (lang === "zh") return `${y} 年 ${m} 月`
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString("en-US", { month: style, year: "numeric", timeZone: "UTC" })
}

/** Size for a download label: "1.2 MB", "840 KB". */
export function fileSize(bytes: number) {
  if (bytes >= 1_000_000) return `${(bytes / 1_000_000).toFixed(1)} MB`
  return `${Math.max(1, Math.round(bytes / 1000))} KB`
}

export const PAPER_PREFIX = "/research/papers/"

const BIB_MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"]

/** The plain citation and the BibTeX entry for a study, in English (citations follow the English title). */
export function citation(s: Study, base: string) {
  const year = s.month.slice(0, 4)
  const month = BIB_MONTHS[Number(s.month.slice(5, 7)) - 1]
  const url = `${base}/research/${s.id}`
  const author = s.authors?.length ? s.authors.join(", ") : "TECXMATE"
  const plain = `${author} (${year}). ${s.title.en}. TECXMATE Research. ${url}`
  const bibtex = [
    `@techreport{tecxmate-${s.id}-${year},`,
    `  title = {${s.title.en}},`,
    `  author = {${s.authors?.length ? s.authors.join(" and ") : "TECXMATE"}},`,
    `  institution = {TECXMATE COMPANY LIMITED},`,
    `  year = {${year}},`,
    `  month = ${month},`,
    `  url = {${url}}`,
    `}`,
  ].join("\n")
  return { plain, bibtex }
}
