import { newsHtml } from "./news-markdown"

/** One lesson or recipe, as stored in content/learn/lessons/<slug>.json. Format: docs/LEARN_FORMAT.md. */
export type LearnLang = "en" | "zh"
type Bi = { en?: string; zh?: string }

export type LessonFile = {
  slug: string
  track?: string
  level?: string
  checkedOn?: string
  /** Kept off the public site until approved. */
  draft?: boolean
  title: Bi
  summary: Bi
  who?: Bi
  needs?: Bi
  body: Bi
  tryIt?: Bi
  result?: Bi
  mistake?: Bi
  sample?: string
  basics?: string[]
  sources?: { url: string; note?: string }[]
  /** For search results: title and description, and the searches the page answers (notes for writers, never shown). */
  seo?: { title?: Bi; description?: Bi; queries?: { en?: string[]; zh?: string[] } }
}

type LessonText = { title: string; summary: string; who: string; needs: string; body: string; tryIt: string; result: string; mistake: string; seoTitle: string; seoDescription: string }

/** A lesson ready to show: plain titles, and Markdown already turned into safe HTML, in both languages. */
export type Lesson = {
  slug: string
  recipe: boolean
  draft: boolean
  checkedOn: string
  sample: string
  sources: { url: string; note: string }[]
  text: Record<LearnLang, LessonText>
}

/** Also draws the preview at /cms, where a lesson can be half written: every part may be missing. */
export function toLesson(file: Partial<LessonFile>): Lesson {
  const text = (lang: LearnLang): LessonText => {
    const plain = (v?: Bi) => v?.[lang] || v?.en || ""
    const html = (v?: Bi) => (plain(v).trim() ? newsHtml(plain(v), lang) : "")
    return {
      title: plain(file.title), summary: plain(file.summary), who: plain(file.who), needs: html(file.needs),
      body: html(file.body), tryIt: html(file.tryIt), result: html(file.result), mistake: html(file.mistake),
      seoTitle: file.seo?.title?.[lang] ?? "", seoDescription: file.seo?.description?.[lang] ?? "",
    }
  }
  return {
    slug: file.slug ?? "",
    recipe: Boolean(file.track && file.track !== "basics"),
    draft: Boolean(file.draft),
    checkedOn: String(file.checkedOn ?? "").slice(0, 10),
    // only our own files are offered for download
    sample: /^\/(learn\/samples|uploads)\/[\w.\-%]+$/.test(file.sample ?? "") ? file.sample! : "",
    sources: (file.sources ?? []).filter((s) => /^https:\/\//.test(s?.url ?? "")).map((s) => ({ url: s.url, note: s.note ?? "" })),
    text: { en: text("en"), zh: text("zh") },
  }
}

export type LearnLink = { slug: string; draft: boolean; title: { en: string; zh: string }; summary: { en: string; zh: string } }
export type LearnTrack = { id: string; title: { en: string; zh: string }; audience: { en: string; zh: string }; lessons: LearnLink[] }
