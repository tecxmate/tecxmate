"use client"

import { useState, useEffect } from "react"
import { POST_GRID, PostCard } from "@/components/post-card"
import type { BlogPost } from "@/lib/blog"
import { useLanguage } from "@/components/language-provider"

interface RelatedPostsProps {
  currentPostSlug: string
  currentCategory: string
  currentTags?: string[]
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
        <div className={`${POST_GRID} lg:grid-cols-3`}>
          {relatedPosts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      </div>
    </section>
  )
}

