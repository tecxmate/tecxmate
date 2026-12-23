"use client"

import { useState, useEffect } from "react"
import { Calendar, ArrowRight, Clock } from "lucide-react"
import Link from "next/link"
import { useLanguage } from "@/components/language-provider"
import { formatPostDate } from "@/components/related-posts"
import { BLOG_CATEGORY_TABS, postsForTab, type BlogCategoryTab } from "@/lib/blog-categories"
import { PRODUCTS, postForProduct, type Product } from "@/lib/products"
import type { BlogPost } from "@/lib/blog"
import { ThemedImg } from "@/components/themed-image"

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

function PostCard({ post, readLabel }: { post: BlogPost; readLabel: string }) {
  const { language } = useLanguage()
  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group block bg-card border border-border shadow-sm overflow-hidden hover:shadow-md hover:border-primary transition-all duration-300 h-full flex flex-col"
    >
      <div className="aspect-video w-full overflow-hidden bg-gray-100 relative">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <ThemedImg
          srcDark={post.coverImageDark}
          src={post.coverImage || "/placeholder.svg?height=200&width=400"}
          alt={post.title}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />
      </div>
      <div className="p-6 flex flex-col flex-1">
        <div className="flex items-center gap-4 text-xs text-muted-foreground mb-3">
          <div className="flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            <span className="whitespace-nowrap">{formatPostDate(post.date, language)}</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            <span>{post.readTime}</span>
          </div>
        </div>
        <h3 className="text-xl font-bold text-foreground mb-3 line-clamp-2 group-hover:text-primary transition-colors">
          {post.title}
        </h3>
        <p className="text-muted-foreground text-sm line-clamp-3 mb-6 flex-1">{post.excerpt}</p>
        <div className="inline-flex items-center text-sm font-bold text-primary group-hover:gap-2 transition-all">
          <span>{readLabel}</span>
          <ArrowRight className="h-4 w-4 ml-1" />
        </div>
      </div>
    </Link>
  )
}

/** One category as a single row of posts, headed by the category name. */
function BlogCategoryRow({ tab, className }: { tab: BlogCategoryTab | null; className: string }) {
  const [posts, setPosts] = useState<BlogPost[] | null>(null)
  const { language, t } = useLanguage()

  useEffect(() => {
    let mounted = true
    loadPosts(language).then((all) => {
      // No tab: the newest posts from every category, newest first (the home page's News row).
      const list = tab ? postsForTab(all, tab) : [...all].sort((a, b) => String(b.date).localeCompare(String(a.date)))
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

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {posts === null
            ? // Reserve the row's height while loading so the sections below
              // it do not jump once the posts arrive.
              Array.from({ length: POSTS_PER_ROW }, (_, i) => (
                <div key={i} className="h-[26rem] bg-card border border-border animate-pulse" />
              ))
            : posts.map((post) => (
                <PostCard key={post.id} post={post} readLabel={t("news_read_more")} />
              ))}
        </div>
      </div>
    </section>
  )
}

/** Our Stories, right under the hero: Claude Startups, Harvard, where we started (Niko, 2026-12-23). */
export function OurStoriesSection() {
  return <BlogCategoryRow tab={tabById("our-stories")} className="bg-background py-20 md:py-24" />
}

/** The three newest News posts from every category (Niko, 2026-12-23). */
export function NewsSection() {
  return <BlogCategoryRow tab={null} className="bg-muted py-20 md:py-24" />
}

function ProductCard({ product, post }: { product: Product; post: BlogPost | undefined }) {
  const { t } = useLanguage()

  const body = (
    <>
      <div className="aspect-video w-full overflow-hidden bg-gray-100 relative">
        {post ? (
          // eslint-disable-next-line @next/next/no-img-element
          <ThemedImg
            srcDark={post.coverImageDark}
            src={post.coverImage || "/placeholder.svg?height=200&width=400"}
            alt={post.title}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-primary/5">
            <span className="text-3xl font-bold tracking-tight text-primary/40">{product.name}</span>
          </div>
        )}
      </div>
      <div className="p-6 flex flex-col flex-1">
        <h3 className="text-xl font-bold text-foreground mb-3 group-hover:text-primary transition-colors">
          {product.name}
        </h3>
        <p className="text-muted-foreground text-sm line-clamp-3 mb-6 flex-1">
          {post?.excerpt || t(product.taglineKey)}
        </p>
        {post ? (
          <div className="inline-flex items-center text-sm font-bold text-primary group-hover:gap-2 transition-all">
            <span>{t("news_read_more")}</span>
            <ArrowRight className="h-4 w-4 ml-1" />
          </div>
        ) : (
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {t("product_coming_soon")}
          </span>
        )}
      </div>
    </>
  )

  const cardClass = "group block bg-card border border-border shadow-sm overflow-hidden h-full flex flex-col"

  if (!post) return <div className={cardClass}>{body}</div>

  return (
    <Link
      href={`/blog/${post.slug}`}
      className={`${cardClass} hover:shadow-md hover:border-primary transition-all duration-300`}
    >
      {body}
    </Link>
  )
}

/**
 * The fixed product lineup. Unlike the category rows it always renders all
 * three cards; each links to its write-up once that post is published. A
 * translation that has not been written yet falls back to the English post.
 */
export function ProductsSection() {
  const [postsByProduct, setPostsByProduct] = useState<Record<string, BlogPost | undefined> | null>(null)
  const { language, t } = useLanguage()

  useEffect(() => {
    let mounted = true
    Promise.all([loadPosts(language), loadPosts("en")]).then(([localized, english]) => {
      if (!mounted) return
      setPostsByProduct(
        Object.fromEntries(
          PRODUCTS.map((product) => [
            product.id,
            postForProduct(localized, product) ?? postForProduct(english, product),
          ]),
        ),
      )
    })
    return () => {
      mounted = false
    }
  }, [language])

  return (
    <section id="products" className="bg-muted py-20 md:py-24">
      <div className="container px-4 md:px-6 max-w-7xl">
        <h2
          className="text-3xl font-semibold md:text-4xl tracking-tight text-foreground mb-10"
          suppressHydrationWarning
        >
          {t("blog_tab_our_products")}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {PRODUCTS.map((product) =>
            postsByProduct === null ? (
              <div key={product.id} className="h-[26rem] bg-card border border-border animate-pulse" />
            ) : (
              <ProductCard key={product.id} product={product} post={postsByProduct[product.id]} />
            ),
          )}
        </div>
      </div>
    </section>
  )
}

export function CampaignsSection() {
  return <BlogCategoryRow tab={tabById("industry-news")} className="bg-muted py-20 md:py-24" />
}
