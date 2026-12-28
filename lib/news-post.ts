import type { BlogPost } from "./blog"
import { newsHtml } from "./news-markdown"

/** One News post as it is stored in content/news/<slug>.json and edited at /cms. */
type NewsText = {
  title: string
  /** The summary on the card, and in Google results unless seoDescription is set. */
  deck: string
  /** Markdown (lib/news-markdown.ts) */
  body: string
  /** This language's own cover, when the shared one below has words in the other language. */
  image?: string
  imageDark?: string
  imageAlt?: string
  imageCaption?: string
  seoTitle?: string
  seoDescription?: string
}

export type NewsLang = "en" | "zh"

export type NewsPost = {
  slug: string
  date: string
  image: string
  imageDark?: string
  category: "Our Stories" | "Our Products" | "Case Studies" | "AI Guides" | "Industry News"
  /** Left out of the News list and the sitemap; the post still opens at its URL (a hidden product's post). */
  hidden?: boolean
  author?: { en?: string; zh?: string }
  /** Kept in its category's row on the home page; the newest posts fill the other places. */
  home?: boolean
  /** Which post comes first among posts of the same day: 1, then 2. */
  order?: number
  en: NewsText
  zh: NewsText
}

// English reads at about 230 words a minute; Chinese at about 400 characters.
function readTime(html: string, lang: NewsLang): string {
  const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()
  const minutes =
    lang === "zh"
      ? Math.max(1, Math.round(text.replace(/\s/g, "").length / 400))
      : Math.max(1, Math.round(text.split(" ").length / 230))
  return lang === "zh" ? `${minutes} 分鐘閱讀` : `${minutes} min read`
}

/** Also draws the preview at /cms, where a post can be half written: every part may be missing. */
export function toBlogPost(p: NewsPost, i: number, lang: NewsLang): BlogPost {
  const text: Partial<NewsText> = p[lang] ?? {}
  const html = newsHtml(text.body ?? "", lang)
  // a language's covers go together: its light one without a dark one shows in both themes, never beside the shared dark one
  const cover = text.image ? text : p
  return {
    id: i + 1,
    slug: p.slug ?? "",
    title: text.title ?? "",
    excerpt: text.deck ?? "",
    date: String(p.date ?? "").slice(0, 10),
    readTime: readTime(html, lang),
    category: p.category ?? "Our Stories",
    home: p.home || undefined,
    coverImage: cover.image ?? "",
    coverImageDark: cover.imageDark || undefined,
    coverAlt: text.imageAlt || undefined,
    coverCaption: text.imageCaption || undefined,
    author: p.author?.[lang] || p.author?.en || undefined,
    seoTitle: text.seoTitle || undefined,
    seoDescription: text.seoDescription || undefined,
    content: html,
    tags: [],
  }
}
