"use client"

import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { BlogSidebar } from "@/components/blog-sidebar"
import { SideColumn } from "@/components/side-column"
import { POST_GRID, PostCard } from "@/components/post-card"
import Link from "@/components/local-link"
import { localPath } from "@/lib/local-path"
import type { BlogPost } from "@/lib/blog"
import { BLOG_CATEGORY_TABS, categoryLabel, ownNewsFirst, postsForTab } from "@/lib/blog-categories"
import { useLanguage } from "@/components/language-provider"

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

  const clearFilters = () => {
    window.location.href = localPath("/blog", language)
  }

  return (
    <section className="pt-6 pb-12 md:pt-10 md:pb-16 max-lg:overflow-x-clip w-full">
      {/* The phone margin sits inside the section, which clips, so the cards can reach the screen edge. */}
      <div className="w-full max-sm:px-4">
        <div className="grid gap-x-14 gap-y-8 lg:grid-cols-[15rem_minmax(0,1fr)]">
            {/* The sections as a row; on a wide window they are the list on the left (blog-sidebar.tsx) */}
            <div className="flex items-center gap-1 overflow-x-auto border-b border-border [scrollbar-width:none] max-sm:-mx-4 max-sm:px-1 lg:hidden [&::-webkit-scrollbar]:hidden [&_a]:shrink-0 [&_a]:whitespace-nowrap max-sm:[&_a]:px-3">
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

          <div className="lg:col-start-2 lg:row-start-1">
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
                {(selectedTag || searchParam) && (
                  <div className="mb-6 flex flex-wrap gap-x-4">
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
                    <button type="button" onClick={clearFilters} className="text-sm text-primary hover:underline">{t("blog_clear_filters")}</button>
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

          <div className="lg:col-start-1 lg:row-start-1">
            <SideColumn>
              <BlogSidebar
                posts={allPosts}
                active={activeTab?.id ?? (filtered ? undefined : "all")}
                search={{ value: searchQuery, onChange: setSearchQuery }}
              />
            </SideColumn>
          </div>
        </div>
      </div>
    </section>
  )
}
