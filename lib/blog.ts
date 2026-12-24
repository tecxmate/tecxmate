import { newsPost, newsPosts } from "./news"

/**
 * The News section's posts. They live in this repository (content/news, read by lib/news.ts) in English
 * and Chinese. WordPress (tecxmate.wordpress.com) used to be the source; it was removed entirely (Niko, 2026-12-01).
 */
export type BlogPost = {
  id: number
  slug: string
  title: string
  excerpt: string
  date: string
  readTime: string
  category: string
  /** Always in its category's row on the home page. */
  home?: boolean
  coverImage: string
  /** the cover's dark-theme version, when it has one */
  coverImageDark?: string
  /** what the cover shows, for people who cannot see it; the title when absent */
  coverAlt?: string
  coverCaption?: string
  author?: string
  /** the title and description in search results and link previews, when they differ from the post's own */
  seoTitle?: string
  seoDescription?: string
  content?: string
  tags?: string[]
  citations?: string
}

export async function getAllPosts(language: string = "en"): Promise<BlogPost[]> {
  return newsPosts(language)
}

export async function getPostBySlug(slug: string, language?: string): Promise<BlogPost | null> {
  return newsPost(slug, language)
}
