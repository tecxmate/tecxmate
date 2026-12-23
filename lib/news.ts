import type { BlogPost } from "./blog"
import { safeHtml } from "./safe-html"
import data from "@/content/news/posts.json"

/**
 * The News section's posts, kept in this repository (content/news/posts.json) in English and Chinese.
 *
 * They used to come from WordPress (tecxmate.wordpress.com), where each post existed in one language only, so
 * switching the site's language could not switch a post, and the list carried old Vietnamese briefs and empty
 * drafts. Niko (2026-12-01) asked for every post to be professional and to switch between English and Chinese like
 * the rest of the site; the posts were rewritten to docs/ANNOUNCEMENT_STYLE.md and moved here. A new post is a pull
 * request, or an edit at /cms (docs/PAGE_EDITOR.md). When this file has posts, it is the only source the section reads.
 */

type Lang = "en" | "zh"

type NewsText = { title: string; deck: string; html: string }

export type NewsPost = {
  slug: string
  date: string
  image: string
  imageDark?: string
  category: "Our Stories" | "Our Products" | "Industry News"
  /** Left out of the News list and the sitemap; the post still opens at its URL (a hidden product's post). */
  hidden?: boolean
  en: NewsText
  zh: NewsText
}

const POSTS: NewsPost[] = ([...(data as { posts: NewsPost[] }).posts]).sort(
  (a, b) => Date.parse(b.date) - Date.parse(a.date),
)

export const NEWS_FROM_REPO = POSTS.length > 0

function plainText(html: string): string {
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()
}

// English reads at about 230 words a minute; Chinese at about 400 characters.
function readTime(html: string, lang: Lang): string {
  const text = plainText(html)
  const minutes =
    lang === "zh"
      ? Math.max(1, Math.round(text.replace(/\s/g, "").length / 400))
      : Math.max(1, Math.round(text.split(" ").length / 230))
  return lang === "zh" ? `${minutes} 分鐘閱讀` : `${minutes} min read`
}

function toPost(p: NewsPost, i: number, lang: Lang): BlogPost {
  const text = p[lang]
  return {
    id: i + 1,
    slug: p.slug,
    title: text.title,
    excerpt: text.deck,
    date: p.date,
    readTime: readTime(text.html, lang),
    category: p.category,
    coverImage: p.image,
    coverImageDark: p.imageDark || undefined,
    content: safeHtml(text.html),
    tags: [],
  }
}

function pickLang(lang?: string): Lang {
  return lang?.toLowerCase().startsWith("zh") ? "zh" : "en"
}

export function newsPosts(lang?: string): BlogPost[] {
  const l = pickLang(lang)
  return POSTS.flatMap((p, i) => (p.hidden ? [] : [toPost(p, i, l)]))
}

export function newsPost(slug: string, lang?: string): BlogPost | null {
  const i = POSTS.findIndex((p) => p.slug === slug)
  return i < 0 ? null : toPost(POSTS[i], i, pickLang(lang))
}

/** Every post's slug, hidden posts included (they still open at their URL), for building the pages ahead of time. */
export function newsSlugs(): string[] {
  return POSTS.map((p) => p.slug)
}
