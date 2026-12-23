import type { BlogPost } from "./blog"
import { toBlogPost, type NewsLang, type NewsPost } from "./news-post"

/**
 * The News section's posts, kept in this repository in English and Chinese: one file per post in content/news, edited
 * at /cms or in a pull request (docs/PAGE_EDITOR.md). Rules for the writing: docs/ANNOUNCEMENT_STYLE.md.
 * They used to come from WordPress (removed by Niko, 2026-12-01).
 */
type Context = { keys(): string[]; (key: string): NewsPost | { default: NewsPost } }
// webpack puts every file of the folder in the build, so a new post needs no list to be updated
const files = (require as unknown as { context(dir: string, deep: boolean, match: RegExp): Context }).context("../content/news", false, /\.json$/)

const POSTS: NewsPost[] = files
  .keys()
  .map((key) => {
    const file = files(key)
    return "default" in file ? file.default : file
  })
  .sort((a, b) => Date.parse(b.date) - Date.parse(a.date) || (a.order ?? 0) - (b.order ?? 0) || a.slug.localeCompare(b.slug))

const built = new Map<string, BlogPost>()
function post(i: number, lang: NewsLang): BlogPost {
  const key = `${lang}:${i}`
  if (!built.has(key)) built.set(key, toBlogPost(POSTS[i], i, lang))
  return built.get(key)!
}

function pickLang(lang?: string): NewsLang {
  return lang?.toLowerCase().startsWith("zh") ? "zh" : "en"
}

export function newsPosts(lang?: string): BlogPost[] {
  const l = pickLang(lang)
  return POSTS.flatMap((p, i) => (p.hidden ? [] : [post(i, l)]))
}

export function newsPost(slug: string, lang?: string): BlogPost | null {
  const i = POSTS.findIndex((p) => p.slug === slug)
  return i < 0 ? null : post(i, pickLang(lang))
}

/** Every post's slug, hidden posts included (they still open at their URL), for building the pages ahead of time. */
export function newsSlugs(): string[] {
  return POSTS.map((p) => p.slug)
}
