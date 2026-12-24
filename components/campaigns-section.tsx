"use client"

import { useState, useEffect } from "react"
import { ArrowRight } from "lucide-react"
import Link from "@/components/local-link"
import { useLanguage } from "@/components/language-provider"
import { POST_GRID, PostCard } from "@/components/post-card"
import { BLOG_CATEGORY_TABS, ownNewsFirst, postsForTab, type BlogCategoryTab } from "@/lib/blog-categories"
import type { BlogPost } from "@/lib/blog"

/** Posts shown per row before the visitor is sent to the full blog listing. */
const POSTS_PER_ROW = 3

/**
 * The three category rows sit in different places on the homepage but read the
 * same endpoint, so the request is shared: without this the page would fetch
 * an identical post list three times on load.
 */
const postsByLanguage = new Map<string, Promise<BlogPost[]>>()

function loadPosts(language: string): Promise<BlogPost[]> {
  const cached = postsByLanguage.get(language)
  if (cached) return cached

  const request = fetch(`/api/blog/posts?lang=${encodeURIComponent(language)}`)
    .then((res) => (res.ok ? res.json() : []))
    .catch(() => [])

  postsByLanguage.set(language, request)
  return request
}

function tabById(id: (typeof BLOG_CATEGORY_TABS)[number]["id"]): BlogCategoryTab {
  return BLOG_CATEGORY_TABS.find((tab) => tab.id === id) ?? BLOG_CATEGORY_TABS[0]
}

/** The posts marked "Keep on the home page" and the newest of the rest, three in all, newest first. */
function homeRow(list: BlogPost[]): BlogPost[] {
  const kept = list.filter((post) => post.home).slice(0, POSTS_PER_ROW)
  const chosen = new Set([...kept, ...list.filter((post) => !post.home)].slice(0, POSTS_PER_ROW))
  return list.filter((post) => chosen.has(post))
}

/** One category as a single row of posts, headed by the category name. */
function BlogCategoryRow({ tab, className }: { tab: BlogCategoryTab | null; className: string }) {
  const [posts, setPosts] = useState<BlogPost[] | null>(null)
  const { language, t } = useLanguage()

  useEffect(() => {
    let mounted = true
    loadPosts(language).then((all) => {
      // No tab: the newest of our own posts, guides only when there are too few (the home page's TecxBlogs row).
      const list = tab ? homeRow(postsForTab(all, tab)) : ownNewsFirst([...all].sort((a, b) => String(b.date).localeCompare(String(a.date))))
      if (mounted) setPosts(list.slice(0, POSTS_PER_ROW))
    })
    return () => {
      mounted = false
    }
  }, [language, tab])

  // A category with nothing published stays out of the page entirely, rather
  // than leaving an empty heading behind.
  if (posts && posts.length === 0) return null

  return (
    <section id={tab ? `blog-${tab.id}` : "news"} className={className}>
      <div className="container px-4 md:px-6 max-w-7xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <h2
            className="text-3xl font-semibold md:text-4xl tracking-tight text-foreground"
            suppressHydrationWarning
          >
            {t(tab ? tab.labelKey : "nav_news")}
          </h2>
          <Link
            href={tab ? `/blog?category=${encodeURIComponent(tab.wpCategory)}` : "/blog"}
            className="inline-flex items-center text-primary font-semibold hover:underline group"
          >
            {t("view_all_posts")}
            <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <div className={`${POST_GRID} lg:grid-cols-3`}>
          {posts === null
            ? // Reserve the row's height while loading so the sections below
              // it do not jump once the posts arrive.
              Array.from({ length: POSTS_PER_ROW }, (_, i) => (
                <div key={i} className="h-[26rem] bg-card border border-border max-sm:border-0 animate-pulse" />
              ))
            : posts.map((post) => <PostCard key={post.id} post={post} />)}
        </div>
      </div>
    </section>
  )
}

/** Our Stories, right under the hero: Harvard and Google Cloud Startups are kept, the newest story joins them (Niko, 2026-12-25). */
export function OurStoriesSection() {
  return <BlogCategoryRow tab={tabById("our-stories")} className="bg-background py-20 md:py-24" />
}

/** The three newest posts from Our Stories and Our Products (Niko, 2026-12-24). */
export function NewsSection() {
  return <BlogCategoryRow tab={null} className="bg-muted py-20 md:py-24" />
}
