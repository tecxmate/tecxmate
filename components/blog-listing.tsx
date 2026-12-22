"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { ThemedImage } from "@/components/themed-image"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { ArrowRight, Search, X } from "lucide-react"
import Link from "next/link"
import { Input } from "@/components/ui/input"
import type { BlogPost } from "@/lib/blog"
import { BLOG_CATEGORY_TABS, categoryLabel, postsForTab } from "@/lib/blog-categories"
import { useLanguage } from "@/components/language-provider"

// sidebar strings that have no key in the site dictionaries
const SIDEBAR_STRINGS = {
  en: { all: "All", activeFilters: "Active filters", clearAll: "Clear all" },
  zh: { all: "全部", activeFilters: "目前篩選", clearAll: "全部清除" },
}

/** "Dec 17, 2026" / 「2026 年 12 月 17 日」, read as a calendar day (UTC) so it never shifts. */
function shortPostDate(date: string, language: string) {
  const day = new Date(`${date.slice(0, 10)}T00:00:00Z`)
  if (!/^\d{4}-\d{2}-\d{2}/.test(date) || Number.isNaN(day.getTime())) return date
  if (language === "zh") return `${day.getUTCFullYear()} 年 ${day.getUTCMonth() + 1} 月 ${day.getUTCDate()} 日`
  return day.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })
}

export function BlogListing() {
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<"blog_load_failed" | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  // The route sets X-Blog-Source: unavailable when it has no posts to serve at
  // all, which an empty array cannot distinguish from "no filter matches".
  const [unavailable, setUnavailable] = useState(false)
  const searchParams = useSearchParams()
  const selectedCategory = searchParams.get("category")
  const selectedTag = searchParams.get("tag")
  const searchParam = searchParams.get("search")
  const { language, t } = useLanguage()
  const s = SIDEBAR_STRINGS[language === "zh" ? "zh" : "en"]

  useEffect(() => {
    async function fetchPosts() {
      setLoading(true)
      setError(null)
      try {
        // const response = await fetch(`/api/blog/posts?category=${encodeURIComponent(language)}`)
        const response = await fetch(`/api/blog/posts?lang=${encodeURIComponent(language)}`)


        if (!response.ok) {
          throw new Error(`Failed to fetch posts: ${response.status}`)
        }

        const data = await response.json()
        setUnavailable(response.headers.get("X-Blog-Source") === "unavailable")
        setBlogPosts(data)
      } catch (err) {
        console.error("Error fetching blog posts:", err)
        setError("blog_load_failed")
      } finally {
        setLoading(false)
      }
    }

    fetchPosts()
  }, [language])

  useEffect(() => {
    if (searchParam) {
      setSearchQuery(searchParam)
    }
  }, [searchParam])

  // No placeholder posts. This component used to substitute six invented
  // articles whenever the API returned nothing — every one with slug "#", so the
  // page looked populated and every card was a dead link. An empty list now stays
  // empty and the notice below explains why.
  const allPosts: BlogPost[] = blogPosts


  // Filter posts based on category, tag, or search
  let filteredPosts: BlogPost[] = allPosts

  // A section tab matches the same way the homepage rows do — by category name,
  // its aliases, or a marker tag — so a post cannot appear in a homepage row
  // and then be missing from the same section here.
  const activeTab = BLOG_CATEGORY_TABS.find(
    (tab) => tab.wpCategory.toLowerCase() === (selectedCategory ?? "").trim().toLowerCase(),
  )

  if (activeTab) {
    filteredPosts = postsForTab(filteredPosts, activeTab)
  } else if (selectedCategory && selectedCategory !== "All") {
    filteredPosts = filteredPosts.filter(post => post.category === selectedCategory)
  }

  if (selectedTag) {
    filteredPosts = filteredPosts.filter(post => 
      post.tags && post.tags.length > 0 && post.tags.includes(selectedTag)
    )
  }

  if (searchQuery || searchParam) {
    const query = searchQuery || searchParam || ""
    filteredPosts = filteredPosts.filter(post =>
      post.title.toLowerCase().includes(query.toLowerCase()) ||
      post.excerpt.toLowerCase().includes(query.toLowerCase()) ||
      (post.tags && post.tags.length > 0 && post.tags.some((tag: string) => tag.toLowerCase().includes(query.toLowerCase())))
    )
  }

  const displayPosts: BlogPost[] = filteredPosts

  // Extract unique categories
  const categories = ["All", ...Array.from(new Set(allPosts.map((post) => post.category)))]

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      window.location.href = `/blog?search=${encodeURIComponent(searchQuery.trim())}`
    }
  }

  const clearFilters = () => {
    window.location.href = "/blog"
  }

  if (loading) {
    return (
      <section className="py-12 md:py-16">
        <div className="container px-4 md:px-6">
          <div className="flex justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          </div>
        </div>
      </section>
    )
  }

  if (error) {
    return (
      <section className="py-12 md:py-16">
        <div className="container px-4 md:px-6">
          <div className="rounded-lg bg-red-50 p-6 text-center text-red-800">
            <h3 className="mb-2 text-lg font-semibold">{t("news_error")}</h3>
            <p>{t(error)}</p>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="pt-6 pb-12 md:pt-10 md:pb-16 overflow-x-clip w-full">
      <div className="container px-4 md:px-6 w-full max-w-full">
        <div className="grid gap-x-10 gap-y-8 lg:grid-cols-4">
            {/* Section tabs, so a reader can see which part of the blog they are in */}
            <div className="flex flex-wrap items-center gap-1 border-b border-border lg:col-span-3">
              {/* a section with no posts gets no tab */}
              {BLOG_CATEGORY_TABS.filter((tab) => postsForTab(allPosts, tab).length > 0).map((tab) => {
                const isActive = activeTab?.id === tab.id
                return (
                  <Link
                    key={tab.id}
                    href={`/blog?category=${encodeURIComponent(tab.wpCategory)}`}
                    className={`-mb-px border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${
                      isActive
                        ? "border-primary text-primary"
                        : "border-transparent text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <span suppressHydrationWarning>{t(tab.labelKey)}</span>
                  </Link>
                )
              })}
              <Link
                href="/blog"
                className={`ml-auto px-4 py-3 text-sm transition-colors ${
                  activeTab ? "text-muted-foreground hover:text-foreground" : "font-semibold text-foreground"
                }`}
              >
                {t("view_all_posts")}
              </Link>
            </div>

          <div className="lg:col-span-3 lg:col-start-1">
            {displayPosts.length === 0 ? (
              <div className="text-center py-12">
                {unavailable ? (
                  // Nothing to show at all, so "clear filters" would be a dead end.
                  <p className="text-muted-foreground">{t("blog_unavailable")}</p>
                ) : (
                  <>
                    <p className="text-muted-foreground mb-4">{t("blog_no_match")}</p>
                    <Button onClick={clearFilters} variant="outline">
                      {t("blog_clear_filters")}
                    </Button>
                  </>
                )}
              </div>
            ) : (
              <>
                {(selectedCategory || selectedTag || searchParam) && (
                  <div className="mb-6">
                    <p className="text-sm text-muted-foreground">
                      {[
                        t(displayPosts.length === 1 ? "blog_found_one" : "blog_found_many").replace("{n}", String(displayPosts.length)),
                        selectedTag && t("blog_tagged").replace("{x}", () => selectedTag),
                        selectedCategory && selectedCategory !== "All" && t("blog_in_category").replace("{x}", () => categoryLabel(selectedCategory, t)),
                        searchParam && t("blog_matching").replace("{x}", () => searchParam),
                      ]
                        .filter(Boolean)
                        .join(language === "zh" ? "，" : " ")}
                    </p>
                        </div>
                )}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {displayPosts.map((post) => (
                <Card key={post.id} className="flex h-full flex-col overflow-hidden border border-border bg-card shadow-sm hover:border-primary hover:shadow-md transition-all duration-300 group">
                  <Link
                    href={blogPosts.length > 0 ? `/blog/${post.slug}` : "/blog"}
                    className="block"
                  >
                    <div className="aspect-video w-full overflow-hidden relative">
                      <ThemedImage srcDark={post.coverImageDark}
                        src={post.coverImage || "/placeholder.svg?height=200&width=400"}
                        alt={post.title}
                        fill
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        quality={75}
                        loading="lazy"
                      />
                    </div>
                  </Link>
                  <CardContent className="flex-1 p-6">
                    {/* Category, date and read time on one line (Niko, 2026-12-23); no public views or likes.
                        The row is one line high, so on a narrow card the read time drops out whole instead of cutting. */}
                    <div data-card-meta className="mb-4 flex h-6 flex-wrap items-center gap-x-2.5 gap-y-2 overflow-hidden whitespace-nowrap text-[13px] leading-6 text-muted-foreground">
                      <span className="inline-block shrink-0 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                        {categoryLabel(post.category, t)}
                      </span>
                      <span>{shortPostDate(post.date, language)}</span>
                      <span>{post.readTime}</span>
                    </div>
                    <Link
                      href={blogPosts.length > 0 ? `/blog/${post.slug}` : "/blog"}
                      className="block"
                    >
                      <h3 className="mb-2 text-xl font-bold leading-tight tracking-tight line-clamp-2 group-hover:text-primary transition-colors">{post.title}</h3>
                    </Link>
                    <p className="mb-4 text-muted-foreground line-clamp-3">{post.excerpt}</p>
                    {post.tags && post.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-4">
                        {post.tags.slice(0, 3).map((tag: string) => (
                          <Link
                            key={tag}
                            href={`/blog?tag=${encodeURIComponent(tag)}`}
                            className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-muted text-foreground/80 hover:bg-primary/10 hover:text-primary transition-colors"
                          >
                            {tag}
                          </Link>
                        ))}
                      </div>
                    )}
                  </CardContent>
                  <CardFooter className="p-6 pt-0">
                    <Link
                      href={blogPosts.length > 0 ? `/blog/${post.slug}` : "/blog"}
                      className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                    >
                      <span>{t("news_read_more")}</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </CardFooter>
                </Card>
              ))}
                </div>
              </>
            )}
          </div>

          <div className="lg:col-span-1 lg:col-start-4 lg:row-start-2">
            <div className="sticky top-24 space-y-6">
              <div>
                <h3 className="mb-4 text-lg font-semibold">{t("news_search")}</h3>
                <form onSubmit={handleSearch}>
                  <div className="relative">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input 
                      type="search" 
                      placeholder={t("news_search_ph")} 
                      className="w-full bg-background pl-9" 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                </form>
              </div>

              {(selectedCategory || selectedTag || searchParam) && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-semibold text-foreground/80">{s.activeFilters}</h3>
                    <button
                      onClick={clearFilters}
                      className="text-xs text-primary hover:underline"
                    >
                      {s.clearAll}
                    </button>
                  </div>
                  <div className="space-y-2">
                    {selectedCategory && selectedCategory !== "All" && (
                      <div className="flex items-center gap-2 px-3 py-1.5 bg-primary/10 rounded-full text-sm">
                        <span className="text-primary">{categoryLabel(selectedCategory, t)}</span>
                        <Link href="/blog" className="text-primary hover:text-primary-dark">
                          <X className="h-3 w-3" />
                        </Link>
                      </div>
                    )}
                    {selectedTag && (
                      <div className="flex items-center gap-2 px-3 py-1.5 bg-primary/10 rounded-full text-sm">
                        <span className="text-primary">{selectedTag}</span>
                        <Link href="/blog" className="text-primary hover:text-primary-dark">
                          <X className="h-3 w-3" />
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div>
                <h3 className="mb-4 text-lg font-semibold">{t("news_categories")}</h3>
                <ul className="space-y-2">
                  {categories.map((category, index) => (
                    <li key={index}>
                      <Link href={category === "All" ? "/blog" : `/blog?category=${encodeURIComponent(category)}`}>
                        <Button
                          variant="ghost"
                          className={`w-full justify-start px-2 ${
                            selectedCategory === category ? "bg-primary/10 text-primary" : ""
                          }`}
                        >
                          {category === "All" ? s.all : categoryLabel(category, t)}
                        </Button>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="mb-4 text-lg font-semibold">{t("news_recent")}</h3>
                <ul className="space-y-4">
                  {displayPosts.slice(0, 3).map((post) => (
                    <li key={post.id}>
                      <Link href={`/blog/${post.slug}`} className="group flex gap-3">
                        <div className="relative aspect-video w-24 shrink-0 self-start overflow-hidden rounded-md">
                          <ThemedImage srcDark={post.coverImageDark}
                            src={post.coverImage || "/placeholder.svg?height=50&width=50"}
                            alt={post.title}
                            fill
                            className="object-cover transition-transform duration-300 group-hover:scale-105"
                            sizes="(min-width: 1024px) 96px, (min-width: 768px) 25vw, 96px"
                            quality={75}
                            loading="lazy"
                          />
                        </div>
                        <div>
                          <h4 className="line-clamp-2 text-sm font-medium group-hover:text-primary">{post.title}</h4>
                          <p className="text-xs text-muted-foreground">{shortPostDate(post.date, language)}</p>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
