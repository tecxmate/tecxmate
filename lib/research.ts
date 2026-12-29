/**
 * TECXMATE Research, on /research: only foundational work, the models our products are built on (Niko, 2026-12-28).
 * Studies made with a product are Case Studies in Blogs (content/news). Titles are nouns, never questions.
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
  /** The picture on its card. */
  cover?: string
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
    title: { zh: "VoiceTecx-zh-TW：臺灣華語語音轉文字模型", en: "VoiceTecx-zh-TW: speech-to-text model for Taiwan Mandarin" },
    topic: { zh: "語音辨識", en: "Speech recognition" },
    month: "2026-12",
    authors: ["Hoang-Phuong Doan"],
    finding: { zh: "一套模型就能寫出文字和標點", en: "One model writes the words and the punctuation" },
    abstract: {
      zh: "VoiceTecx-zh-TW 以聯發創新基地（MediaTek Research）的 Breeze-ASR-25 為基礎，這是一套辨識臺灣華語表現優異的開放模型。我們訓練其中負責寫字的部分，讓它也能寫標點，現在一套模型就能寫出文字和標點。",
      en: "VoiceTecx-zh-TW builds on MediaTek Research's Breeze-ASR-25, a strong open model for Taiwan Mandarin. We trained the part that writes the text to add punctuation, so one model now does both.",
    },
    cover: "/news/introducing-voicetecx-light.jpg",
    keyFigures: [{ value: "1 → 84", label: { zh: "標點分數，滿分 100（公開測試集 FLEURS）", en: "punctuation score, out of 100 (FLEURS, a public test)" } }],
    relatedProduct: { name: "VoiceTecx", url: "/products/voicetecx" },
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
