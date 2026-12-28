"use client"

import Link from "@/components/local-link"
import { ArrowRight } from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { ThemedImage } from "@/components/themed-image"
import type { BlogPost } from "@/lib/blog"
import { categoryLabel } from "@/lib/blog-categories"

/** "Dec 17, 2026" / 「2026 年 12 月 17 日」, read as a calendar day (UTC) so it never shifts. */
export function formatPostDate(date: string, language: string) {
  const day = new Date(`${date.slice(0, 10)}T00:00:00Z`)
  if (!/^\d{4}-\d{2}-\d{2}/.test(date) || Number.isNaN(day.getTime())) return date
  if (language === "zh") return `${day.getUTCFullYear()} 年 ${day.getUTCMonth() + 1} 月 ${day.getUTCDate()} 日`
  return day.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })
}

/**
 * Goes on the grid around PostCards. On phones the cards run edge to edge, one straight after the other with no gap
 * (Niko, 2026-12-24), so the grid steps out of the page's 16px margin; the card's own text keeps to it.
 */
export const POST_GRID = "grid grid-cols-1 gap-6 sm:grid-cols-2 max-sm:-mx-4 max-sm:gap-0"

/**
 * Cards and pictures are sharp and have no outline; what one presses is rounded (Niko, 2026-12-27).
 *
 * The picture stays still, as on news sites: with a mouse only the headline reacts, and on a phone the card dims while
 * it is pressed (Niko, 2026-12-24: the purple border and zoom felt unnatural).
 *
 * The one post card: home page rows, the News list and related posts (Niko, 2026-12-24: "unify the blog ui").
 */
export function PostCard({ post }: { post: BlogPost }) {
  const { language, t } = useLanguage()
  return (
    <Link
      href={`/blog/${post.slug}`}
      data-post-card
      className="group flex h-full flex-col overflow-hidden bg-panel text-card-foreground transition-opacity duration-150 [-webkit-tap-highlight-color:transparent] active:opacity-60"
    >
      <div className="relative aspect-video w-full overflow-hidden">
        <ThemedImage
          srcDark={post.coverImageDark}
          src={post.coverImage || "/placeholder.svg?height=200&width=400"}
          alt={post.coverAlt || post.title}
          fill
          className="object-cover"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          quality={75}
          loading="lazy"
        />
      </div>
      <div className="flex flex-1 flex-col p-6 max-sm:px-4">
        {/* Category, date and read time on one line (Niko, 2026-12-23); no public views or likes.
            The row is one line high, so on a narrow card the read time drops out whole instead of cutting. */}
        <div
          data-card-meta
          className="mb-4 flex h-6 flex-wrap items-center gap-x-2.5 gap-y-2 overflow-hidden whitespace-nowrap text-[13px] leading-6 text-muted-foreground"
        >
          <span className="inline-block shrink-0 rounded-[6px] bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
            {categoryLabel(post.category, t)}
          </span>
          <span>{formatPostDate(post.date, language)}</span>
          <span>{post.readTime}</span>
        </div>
        <h3 className="mb-2 line-clamp-2 text-xl font-bold leading-snug tracking-tight decoration-2 underline-offset-[3px] group-hover:underline">
          {post.title}
        </h3>
        <p className="mb-6 line-clamp-3 text-muted-foreground">{post.excerpt}</p>
        <span className="mt-auto inline-flex items-center gap-1 font-medium text-primary">
          {t("news_read_more")}
          <ArrowRight className="h-4 w-4" />
        </span>
      </div>
    </Link>
  )
}

/** One card on its own, as wide as it is in the list (the preview at /cms). */
export function SinglePostCard({ post }: { post: BlogPost }) {
  return (
    <div className="mx-auto max-w-[446px] sm:py-8">
      <PostCard post={post} />
    </div>
  )
}
