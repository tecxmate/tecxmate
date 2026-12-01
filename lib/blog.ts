import { newsPost, newsPosts } from "./news"

/**
 * The News section's posts. They live in this repository (content/news/posts.json, read by lib/news.ts) in English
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
  coverImage: string
  /** the cover's dark-theme version, when it has one */
  coverImageDark?: string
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
