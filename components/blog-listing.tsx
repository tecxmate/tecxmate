"use client"

import { useState, useEffect } from "react"
import { ThemedImage } from "@/components/themed-image"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { formatPostDate, POST_GRID, PostCard } from "@/components/post-card"
import { Search, X } from "lucide-react"
import Link from "@/components/local-link"
import { localPath } from "@/lib/local-path"
import { Input } from "@/components/ui/input"
import type { BlogPost } from "@/lib/blog"
import { BLOG_CATEGORY_TABS, categoryLabel, ownNewsFirst, postsForTab } from "@/lib/blog-categories"
import { useLanguage } from "@/components/language-provider"

// sidebar strings that have no key in the site dictionaries
const SIDEBAR_STRINGS = {
  en: { all: "All", activeFilters: "Active filters", clearAll: "Clear all" },
  zh: { all: "全部", activeFilters: "目前篩選", clearAll: "全部清除" },
}

/** The posts in each language, read on the server (content/news) so the cards are in the page's HTML. */
export type BlogListingPosts = Record<"en" | "zh", BlogPost[]>

/**
 * The News list. The page passes every post in English and Chinese, so the cards are in the first HTML and a language
 * switch needs no request. Reading `?category=`, `?tag=` and `?search=` needs useSearchParams, which a page built ahead
 * of time cannot know, so the page renders `BlogListingView` with no filters as the Suspense fallback (that is what
 * the built HTML holds) and this component takes over in the browser with the address's filters.
 */
export function BlogListing({ posts }: { posts: BlogListingPosts }) {
  const searchParams = useSearchParams()
  return (
    <BlogListingView
      posts={posts}
      selectedCategory={searchParams.get("category")}
      selectedTag={searchParams.get("tag")}
      searchParam={searchParams.get("search")}
    />
  )
}

export function BlogListingView({
  posts,
  selectedCategory = null,
  selectedTag = null,
  searchParam = null,
}: {
  posts: BlogListingPosts
  selectedCategory?: string | null
  selectedTag?: string | null
  searchParam?: string | null
}) {
  const [searchQuery, setSearchQuery] = useState("")
  const { language, t } = useLanguage()
  const s = SIDEBAR_STRINGS[language === "zh" ? "zh" : "en"]
  // Chinese falls back to English when it has no posts, as /api/blog/posts does.
  const blogPosts = language === "zh" && posts.zh.length > 0 ? posts.zh : posts.en
  // No posts at all: say so, rather than "no post matches your filters".
  const unavailable = blogPosts.length === 0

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

  // the whole list puts our own news first; a section, tag or search keeps the newest first
  const filtered = Boolean((selectedCategory && selectedCategory !== "All") || selectedTag || searchQuery || searchParam)
  const displayPosts: BlogPost[] = filtered ? filteredPosts : ownNewsFirst(filteredPosts)

  // Extract unique categories
  const categories = ["All", ...Array.from(new Set(allPosts.map((post) => post.category)))]

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      window.location.href = localPath(`/blog?search=${encodeURIComponent(searchQuery.trim())}`, language)
    }
  }

  const clearFilters = () => {
    window.location.href = "/blog"
  }

  return (
    <section className="pt-6 pb-12 md:pt-10 md:pb-16 overflow-x-clip w-full">
      {/* The phone margin sits inside the section, which clips, so the cards can reach the screen edge. */}
      <div className="w-full max-sm:px-4">
        <div className="grid gap-x-10 gap-y-8 lg:grid-cols-4">
            {/* Section tabs, so a reader can see which part of the blog they are in */}
            <div className="flex items-center gap-1 overflow-x-auto border-b border-border [scrollbar-width:none] max-sm:-mx-4 max-sm:px-1 lg:col-span-3 [&::-webkit-scrollbar]:hidden [&_a]:shrink-0 [&_a]:whitespace-nowrap max-sm:[&_a]:px-3">
              {/* a section with no posts gets no tab */}
              {BLOG_CATEGORY_TABS.filter((tab) => postsForTab(allPosts, tab).length > 0).map((tab) => {
                const isActive = activeTab?.id === tab.id
                return (
                  <Link
                    key={tab.id}
                    href={`/blog?category=${encodeURIComponent(tab.wpCategory)}`}
                    className={`border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${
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
                <div className={POST_GRID}>
                  {displayPosts.map((post) => (
                    <PostCard key={post.id} post={post} />
                  ))}
                </div>
              </>
            )}
          </div>

          <div className="lg:col-span-1 lg:col-start-4 lg:row-start-2">
            <div className="space-y-6">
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
                      <div className="flex items-center gap-2 px-3 py-1.5 bg-primary/10 rounded-[8px] text-sm">
                        <span className="text-primary">{categoryLabel(selectedCategory, t)}</span>
                        <Link href="/blog" className="text-primary hover:text-primary-dark">
                          <X className="h-3 w-3" />
                        </Link>
                      </div>
                    )}
                    {selectedTag && (
                      <div className="flex items-center gap-2 px-3 py-1.5 bg-primary/10 rounded-[8px] text-sm">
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
                  {ownNewsFirst(allPosts).slice(0, 3).map((post) => (
                    <li key={post.id}>
                      <Link href={`/blog/${post.slug}`} className="group flex gap-3 active:opacity-60">
                        <div className="relative aspect-video w-24 shrink-0 self-start overflow-hidden">
                          <ThemedImage srcDark={post.coverImageDark}
                            src={post.coverImage || "/placeholder.svg?height=50&width=50"}
                            alt={post.title}
                            fill
                            className="object-cover"
                            sizes="(min-width: 1024px) 96px, (min-width: 768px) 25vw, 96px"
                            quality={75}
                            loading="lazy"
                          />
                        </div>
                        <div>
                          <h4 className="line-clamp-2 text-sm font-medium underline-offset-2 group-hover:underline">{post.title}</h4>
                          <p className="text-xs text-muted-foreground">{formatPostDate(post.date, language)}</p>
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
