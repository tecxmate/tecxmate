"use client"

import { useState, useEffect } from "react"
import { ThemedImage } from "@/components/themed-image"
import { Search } from "lucide-react"
import Link from "@/components/local-link"
import { localPath } from "@/lib/local-path"
import type { BlogPost } from "@/lib/blog"
import { Input } from "@/components/ui/input"
import { useLanguage } from "@/components/language-provider"
import { formatPostDate } from "@/components/post-card"
import { BLOG_CATEGORY_TABS, ownNewsFirst, postsForTab, type BlogCategoryTabId } from "@/lib/blog-categories"

/**
 * The column on the left of the blog list and of each article: search, the sections as a list beside a thin line, as the
 * contents of the research pages, and recent posts (Niko, 2026-12-29). The list hands over its posts and marks the open
 * section; an article has neither, so its posts are fetched. Narrower than 1024px the list shows the sections as a row
 * above the posts instead.
 */
export function BlogSidebar({ posts, active, search, currentPostSlug }: {
  posts?: BlogPost[]
  /** the open section, "all" for the whole list */
  active?: BlogCategoryTabId | "all"
  /** what is typed filters the list at once */
  search?: { value: string; onChange: (value: string) => void }
  currentPostSlug?: string
}) {
  const { language, t } = useLanguage()
  const [fetched, setFetched] = useState<BlogPost[]>([])
  const [typed, setTyped] = useState("")
  const query = search?.value ?? typed
  const inList = posts !== undefined

  useEffect(() => {
    if (inList) return
    let gone = false
    fetch(`/api/blog/posts?lang=${encodeURIComponent(language)}`)
      .then((r) => (r.ok ? r.json() : []))
      .then((found) => { if (!gone) setFetched(Array.isArray(found) ? found : []) })
      .catch(() => {})
    return () => { gone = true }
  }, [language, inList])

  const all = posts ?? fetched
  // a section with no posts is left out; while an article's posts are on their way, every section stands
  const sections = BLOG_CATEGORY_TABS.filter((tab) => all.length === 0 || postsForTab(all, tab).length > 0)
  const recent = ownNewsFirst(all).filter((post) => post.slug !== currentPostSlug).slice(0, 3)
  const rows = [
    { id: "all", label: language === "zh" ? "全部" : "All", href: "/blog" },
    ...sections.map((tab) => ({ id: tab.id as string, label: t(tab.labelKey), href: `/blog?category=${encodeURIComponent(tab.wpCategory)}` })),
  ]

  return (
    <div className="space-y-8">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault()
          if (query.trim()) window.location.href = localPath(`/blog?search=${encodeURIComponent(query.trim())}`, language)
        }}
      >
        <div className="relative">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            type="search"
            aria-label={t("news_search")}
            placeholder={t("news_search_ph")}
            className="pl-[43px]"
            value={query}
            onChange={(e) => (search?.onChange ?? setTyped)(e.target.value)}
          />
        </div>
      </form>

      <nav aria-label={t("news_categories")} className={inList ? "max-lg:hidden" : ""}>
        <ul className="border-l border-border">
          {rows.map((row) => {
            const on = active === row.id
            return (
              <li key={row.id}>
                <Link
                  href={row.href}
                  aria-current={on ? "page" : undefined}
                  className={`-ml-px flex min-h-9 items-center border-l-2 pl-4 text-[15px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8c52ff] ${on ? "border-primary font-semibold text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"}`}
                >
                  {row.label}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      {recent.length > 0 && (
        <div>
          <h3 className="mb-4 text-base font-semibold">{t("news_recent")}</h3>
          <ul className="space-y-4">
            {recent.map((post) => (
              <li key={post.id}>
                <Link href={`/blog/${post.slug}`} className="group flex gap-3 active:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8c52ff] md:max-lg:flex-col md:max-lg:gap-2">
                  <div className="relative aspect-video w-20 shrink-0 self-start overflow-hidden md:max-lg:w-full">
                    <ThemedImage srcDark={post.coverImageDark}
                      src={post.coverImage || "/placeholder.svg?height=50&width=50"}
                      alt=""
                      fill
                      className="object-cover"
                      sizes="(min-width: 1024px) 80px, (min-width: 768px) 25vw, 80px"
                      quality={75}
                      loading="lazy"
                    />
                  </div>
                  <div className="min-w-0">
                    <h4 className="line-clamp-3 text-sm font-medium leading-5 underline-offset-2 group-hover:underline">{post.title}</h4>
                    <p className="mt-0.5 text-xs leading-[1.4] text-muted-foreground">{formatPostDate(post.date, language)}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
