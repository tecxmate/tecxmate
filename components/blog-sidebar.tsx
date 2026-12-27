"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { ThemedImage } from "@/components/themed-image"
import { Search } from "lucide-react"
import Link from "@/components/local-link"
import { localPath } from "@/lib/local-path"
import type { BlogPost } from "@/lib/blog"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/components/language-provider"
import { formatPostDate } from "@/components/post-card"
import { categoryLabel, ownNewsFirst } from "@/lib/blog-categories"

interface BlogSidebarProps {
  currentPostSlug?: string
  excludeSlug?: string
}

// strings that have no key in the site dictionaries
const SIDEBAR_STRINGS = {
  en: { all: "All", noRecent: "No recent posts available." },
  zh: { all: "全部", noRecent: "目前沒有最新文章。" },
}

export function BlogSidebar({ currentPostSlug, excludeSlug }: BlogSidebarProps) {
  const [allPosts, setAllPosts] = useState<BlogPost[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [loading, setLoading] = useState(true)
  const { language, t } = useLanguage()
  const s = SIDEBAR_STRINGS[language === "zh" ? "zh" : "en"]

  useEffect(() => {
    async function fetchData() {
      try {
        const response = await fetch(`/api/blog/posts?lang=${encodeURIComponent(language)}`)
        if (response.ok) {
          const posts: BlogPost[] = await response.json()
          setAllPosts(Array.isArray(posts) ? posts : [])
        } else {
          console.error("Failed to fetch posts:", response.status)
          setAllPosts([])
        }
      } catch (error) {
        console.error("Error fetching sidebar data:", error)
        setAllPosts([])
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [language])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      window.location.href = localPath(`/blog?search=${encodeURIComponent(searchQuery.trim())}`, language)
    }
  }

  // Recent posts: three, our own news first, without the one being read
  const excludeSlugValue = currentPostSlug || excludeSlug
  const recentPosts = ownNewsFirst(allPosts)
    .filter(post => !excludeSlugValue || post.slug !== excludeSlugValue)
    .slice(0, 3)

  // Extract unique categories
  const categories = ["All", ...Array.from(new Set(allPosts.map((post) => post.category)))]

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-64 bg-muted animate-pulse rounded-lg"></div>
        <div className="h-64 bg-muted animate-pulse rounded-lg"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Search */}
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

      {/* Categories */}
      <div>
        <h3 className="mb-4 text-lg font-semibold">{t("news_categories")}</h3>
        <ul className="space-y-2">
          {categories.map((category, index) => (
            <li key={index}>
              <Link href={category === "All" ? "/blog" : `/blog?category=${encodeURIComponent(category)}`}>
                <Button
                  variant="ghost"
                  className="w-full justify-start px-2"
                >
                  {category === "All" ? s.all : categoryLabel(category, t)}
                </Button>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {/* Recent Posts */}
      <div>
        <h3 className="mb-4 text-lg font-semibold">{t("news_recent")}</h3>
        {recentPosts.length > 0 ? (
          <ul className="space-y-4">
            {recentPosts.map((post) => (
              <li key={post.id}>
                <Link href={`/blog/${post.slug}`} className="group flex gap-3 active:opacity-60 md:flex-col md:gap-2 lg:flex-row lg:gap-3">
                  <div className="relative aspect-video w-24 shrink-0 self-start overflow-hidden md:w-full lg:w-24">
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
        ) : (
          <p className="text-sm text-muted-foreground">{s.noRecent}</p>
        )}
      </div>
    </div>
  )
}

