"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { ThemedImage } from "@/components/themed-image"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Calendar, Clock, ArrowRight } from "lucide-react"
import Link from "next/link"
import type { BlogPost } from "@/lib/blog"
import { useLanguage } from "@/components/language-provider"
import { categoryLabel } from "@/lib/blog-categories"

interface RelatedPostsProps {
  currentPostSlug: string
  currentCategory: string
  currentTags?: string[]
}

/** "2026-12-02" as "December 2, 2026" or 「2026 年 12 月 2 日」. Read as UTC, so the day never shifts. */
export function formatPostDate(date: string, language: string) {
  const day = new Date(`${date.slice(0, 10)}T00:00:00Z`)
  if (!/^\d{4}-\d{2}-\d{2}/.test(date) || Number.isNaN(day.getTime())) return date
  if (language === "zh") return `${day.getUTCFullYear()} 年 ${day.getUTCMonth() + 1} 月 ${day.getUTCDate()} 日`
  return day.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" })
}

export function RelatedPosts({ currentPostSlug, currentCategory, currentTags }: RelatedPostsProps) {
  const [relatedPosts, setRelatedPosts] = useState<BlogPost[]>([])
  const [loading, setLoading] = useState(true)
  const { language, t } = useLanguage()

  useEffect(() => {
    async function fetchRelatedPosts() {
      try {
        const response = await fetch(`/api/blog/posts?lang=${encodeURIComponent(language)}`)
        if (response.ok) {
          const allPosts: BlogPost[] = await response.json()
          const currentPost = allPosts.find(post => post.slug === currentPostSlug)
          const currentPostTags = currentPost?.tags || currentTags || []
          
          // Prioritize posts with matching tags, then same category
          const withMatchingTags = allPosts
            .filter(post => post.slug !== currentPostSlug)
            .filter(post => 
              post.tags && post.tags.length > 0 &&
              currentPostTags.some(tag => post.tags!.includes(tag))
            )
            .slice(0, 3)
          
          // If not enough posts with matching tags, add posts from same category
          if (withMatchingTags.length < 3) {
            const sameCategory = allPosts
              .filter(post => post.slug !== currentPostSlug)
              .filter(post => !withMatchingTags.some(p => p.slug === post.slug))
              .filter(post => post.category === currentCategory)
              .slice(0, 3 - withMatchingTags.length)
            
            const combined = [...withMatchingTags, ...sameCategory]
            
            // If still not enough, add recent posts
            if (combined.length < 3) {
            const recent = allPosts
                .filter(post => post.slug !== currentPostSlug)
                .filter(post => !combined.some(p => p.slug === post.slug))
                .slice(0, 3 - combined.length)
              setRelatedPosts([...combined, ...recent])
            } else {
              setRelatedPosts(combined.slice(0, 3))
            }
          } else {
            setRelatedPosts(withMatchingTags)
          }
        }
      } catch (error) {
        console.error("Error fetching related posts:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchRelatedPosts()
  }, [currentPostSlug, currentCategory, currentTags, language])

  if (loading || relatedPosts.length === 0) {
    return null
  }

  return (
    <section className="container px-4 py-12 md:px-6 md:py-16">
      <div className="mx-auto max-w-6xl">
        <h2 className="mb-8 text-2xl font-bold">{t("news_related")}</h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {relatedPosts.map((post) => (
            <Link
              key={post.id}
              href={`/blog/${post.slug}`}
              className="group block h-full"
            >
              <Card className="h-full overflow-hidden border border-border bg-background shadow-sm hover:border-primary hover:shadow-md transition-all duration-300">
                <div className="aspect-video w-full overflow-hidden relative">
                  <ThemedImage srcDark={post.coverImageDark}
                    src={post.coverImage || "/placeholder.svg?height=200&width=400"}
                    alt={post.title}
                    fill
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                    loading="lazy"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    quality={75}
                  />
                </div>
                <CardContent className="p-6">
                  <div className="mb-2">
                    <span className="inline-block rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                      {categoryLabel(post.category, t)}
                    </span>
                  </div>
                  <div className="mb-4 flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      <span>{formatPostDate(post.date, language)}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      <span>{post.readTime}</span>
                    </div>
                  </div>
                  <h3 className="mb-2 text-xl font-bold leading-tight tracking-tight group-hover:text-primary transition-colors">{post.title}</h3>
                  <p className="mb-4 text-muted-foreground line-clamp-2">{post.excerpt}</p>
                </CardContent>
                <CardFooter className="p-6 pt-0">
                  <div className="inline-flex items-center gap-1 font-medium text-primary">
                    <span>{t("news_read_more")}</span>
                    <ArrowRight className="h-4 w-4" />
                  </div>
                </CardFooter>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

