"use client"

import { useState, useEffect } from "react"
import { Calendar, Clock, ArrowLeft, Star, Facebook, Linkedin, Link as LinkIcon, Check, Eye } from "lucide-react"
import Link from "next/link"
import type { BlogPost } from "@/lib/blog"
import React from "react"
import { useRouter } from "next/navigation"
import { RelatedPosts } from "@/components/related-posts"
import { BlogSidebar } from "@/components/blog-sidebar"
import { BlogTags } from "@/components/blog-tags"
import { BlogCitations } from "@/components/blog-citations"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { trackBlogPostView } from "@/lib/keyword-tracking"
import { useLanguage } from "@/components/language-provider"
import { categoryLabel } from "@/lib/blog-categories"

interface BlogPostContentProps {
  slug: string
}

export function BlogPostContent({ slug }: BlogPostContentProps) {
  const [post, setPost] = useState<BlogPost | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [liked, setLiked] = useState(false)
  const [likes, setLikes] = useState<number>(0)
  const [linkCopied, setLinkCopied] = useState(false)
  const [views, setViews] = useState<number>(0)
  const [isLiking, setIsLiking] = useState(false)
  const router = useRouter()
  // the post follows the site's language switch, like every other page
  const { language, t } = useLanguage()
  const { toast } = useToast()

  const getPostUrl = () => {
    if (typeof window !== 'undefined') {
      return `${window.location.origin}/blog/${slug}`
    }
    return ''
  }

  const shareToFacebook = () => {
    const postUrl = getPostUrl()
    if (!postUrl) return
    const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(postUrl)}`
    window.open(url, '_blank', 'width=600,height=400')
  }

  const shareToTwitter = () => {
    const postUrl = getPostUrl()
    if (!postUrl) return
    const postTitle = post?.title || ''
    const url = `https://twitter.com/intent/tweet?url=${encodeURIComponent(postUrl)}&text=${encodeURIComponent(postTitle)}`
    window.open(url, '_blank', 'width=600,height=400')
  }

  const shareToLinkedIn = () => {
    const postUrl = getPostUrl()
    if (!postUrl) return
    const url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(postUrl)}`
    window.open(url, '_blank', 'width=600,height=400')
  }

  const copyToClipboard = async () => {
    const postUrl = getPostUrl()
    if (!postUrl) return
    try {
      await navigator.clipboard.writeText(postUrl)
      setLinkCopied(true)
      toast({
        title: t("news_link_copied"),
        description: t("news_link_copied_desc"),
      })
      // Reset the copied state after 2 seconds
      setTimeout(() => {
        setLinkCopied(false)
      }, 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
      toast({
        title: t("news_copy_failed"),
        description: t("news_copy_manual"),
        variant: "destructive",
      })
    }
  }

  // Track view when post is loaded
  useEffect(() => {
    async function trackView() {
      try {
        const response = await fetch('/api/blog/views', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ slug }),
        })
        
        if (response.ok) {
          const data = await response.json()
          setViews(data.views || 0)
        }
      } catch (err) {
        console.error('Error tracking view:', err)
      }
    }

    // Only track view once per page load
    trackView()
  }, [slug])

  // Track blog post view for keyword analysis
  useEffect(() => {
    if (post) {
      trackBlogPostView(slug, post.title, post.category, post.tags)
    }
  }, [post, slug])

  // Fetch view count on mount
  useEffect(() => {
    async function fetchViews() {
      try {
        const response = await fetch(`/api/blog/views?slug=${encodeURIComponent(slug)}`)
        if (response.ok) {
          const data = await response.json()
          setViews(data.views || 0)
        }
      } catch (err) {
        console.error('Error fetching views:', err)
      }
    }

    fetchViews()
  }, [slug])

  // Fetch like count and check if user has liked (using localStorage)
  useEffect(() => {
    async function fetchLikes() {
      try {
        const response = await fetch(`/api/blog/likes?slug=${encodeURIComponent(slug)}`)
        if (response.ok) {
          const data = await response.json()
          setLikes(data.likes || 0)
          
          // Check if user has liked this post (stored in localStorage)
          if (typeof window !== 'undefined') {
            const likedPosts = JSON.parse(localStorage.getItem('likedPosts') || '[]')
            setLiked(likedPosts.includes(slug))
          }
        }
      } catch (err) {
        console.error('Error fetching likes:', err)
      }
    }

    fetchLikes()
  }, [slug])

  // Handle like/unlike
  const handleLike = async () => {
    if (isLiking) return
    
    setIsLiking(true)
    const action = liked ? 'unlike' : 'like'
    
    try {
      const response = await fetch('/api/blog/likes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ slug, action }),
      })
      
      if (response.ok) {
        const data = await response.json()
        setLikes(data.likes || 0)
        setLiked(data.liked)
        
        // Store liked state in localStorage
        if (typeof window !== 'undefined') {
          const likedPosts = JSON.parse(localStorage.getItem('likedPosts') || '[]')
          if (data.liked) {
            if (!likedPosts.includes(slug)) {
              likedPosts.push(slug)
            }
          } else {
            const index = likedPosts.indexOf(slug)
            if (index > -1) {
              likedPosts.splice(index, 1)
            }
          }
          localStorage.setItem('likedPosts', JSON.stringify(likedPosts))
        }
      } else {
        toast({
          title: t("news_like_failed"),
          description: t("news_try_later"),
          variant: "destructive",
        })
      }
    } catch (err) {
      console.error('Error toggling like:', err)
      toast({
        title: t("news_like_failed"),
        description: t("news_try_later"),
        variant: "destructive",
      })
    } finally {
      setIsLiking(false)
    }
  }

  useEffect(() => {
    async function fetchPost() {
      try {
        const response = await fetch(`/api/blog/post/${slug}?lang=${encodeURIComponent(language)}`)

        if (!response.ok) {
          if (response.status === 404) {
            router.push("/blog/not-found")
            return
          }
          throw new Error(`Failed to fetch post: ${response.status}`)
        }

        const data = await response.json()
        setPost(data)
      } catch (err) {
        console.error("Error fetching blog post:", err)
        setError("Failed to load blog post. Please try again later.")
      } finally {
        setLoading(false)
      }
    }

    fetchPost()
  }, [slug, router, language])

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    )
  }

  if (error || !post) {
    return (
      <div className="container px-4 py-12 md:px-6 md:py-16">
        <div className="mx-auto max-w-3xl">
          <div className="rounded-lg bg-red-50 p-6 text-center text-red-800">
            <h3 className="mb-2 text-lg font-semibold">{t("news_error")}</h3>
            <p>{t("news_load_failed")}</p>
            <Link href="/blog" className="mt-4 inline-block text-primary">
              {t("news_back")}
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <article className="overflow-x-hidden w-full">
      <div className="container px-4 py-8 md:px-6 md:py-12 w-full max-w-full">
        <div className="grid gap-10 md:grid-cols-4">
          {/* Main Content - Left side */}
          <div className="md:col-span-3">
            {/* one reading column, so lines stay short and header, cover and text share their edges */}
            <div className="mx-auto w-full max-w-[680px]">
            {/* Breadcrumb */}
            <nav aria-label="Breadcrumb" className="mb-6">
              <Link href="/blog" className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
                <ArrowLeft className="h-4 w-4" /> {t("news_back_all")}
              </Link>
            </nav>

            {/* Post header */}
            <header className="mb-8 pb-8 border-b border-border">
              {/* Category */}
              <div className="mb-4">
                <span className="inline-block rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
                  {categoryLabel(post.category, t)}
                </span>
              </div>

              {/* Title */}
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight text-foreground mb-6">
                {post.title}
              </h1>

              {/* Meta Information */}
              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  <span>{post.date}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  <span>{post.readTime}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Eye className="h-4 w-4" />
                  <span>{views.toLocaleString()} {views === 1 ? t("news_view") : t("news_views")}</span>
                </div>
              </div>
            </header>

            {/* Hero cover image */}
            {post.coverImage && (
              <figure className="mb-8 overflow-hidden rounded-xl border border-border shadow-sm">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={post.coverImage}
                  alt={post.title}
                  className={`w-full h-auto max-h-[480px] object-cover${post.coverImageDark ? " dark:hidden" : ""}`}
                  loading="eager"
                />
                {post.coverImageDark && (
                  // the cover's dark version, for dark mode
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={post.coverImageDark}
                    alt={post.title}
                    className="hidden dark:block w-full h-auto max-h-[480px] object-cover"
                    loading="eager"
                  />
                )}
              </figure>
            )}

            {/* Main Content */}
            <div className="overflow-x-hidden">
              <div
                className="wp-content prose prose-lg dark:prose-invert max-w-none text-[17px] leading-[1.65] prose-p:leading-[1.65] prose-li:leading-[1.65] prose-headings:font-semibold prose-headings:tracking-tight prose-headings:text-foreground prose-h2:text-xl md:prose-h2:text-2xl prose-h2:mt-10 prose-h2:mb-3 prose-h3:text-lg md:prose-h3:text-xl prose-h3:mt-8 prose-h3:mb-2 prose-p:text-foreground/80 prose-a:text-primary prose-a:no-underline hover:prose-a:underline prose-strong:text-foreground prose-code:text-primary prose-code:bg-muted prose-code:px-1 prose-code:py-0.5 prose-code:rounded prose-pre:bg-gray-900 prose-pre:text-gray-100 prose-img:rounded-lg prose-img:shadow-md prose-img:mx-auto prose-img:w-full prose-img:max-w-[36rem] prose-img:max-h-[28rem] prose-img:object-contain prose-li:text-foreground/80 prose-blockquote:border-primary prose-blockquote:text-foreground/90 prose-blockquote:font-normal prose-blockquote:not-italic [&_blockquote_p:first-of-type]:before:content-none [&_blockquote_p:last-of-type]:after:content-none"
                dangerouslySetInnerHTML={{ __html: post.content || "" }} 
              />
            </div>

            {/* Tags */}
            {post.tags && post.tags.length > 0 && (
              <div className="mt-8">
                <BlogTags tags={post.tags} />
              </div>
            )}

            {/* Citations Section */}
            <BlogCitations citations={post.citations} />

            {/* Like and Share Buttons */}
            <div className="mt-8 pt-8 border-t border-border">
              <div className="flex items-center gap-4 flex-wrap">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleLike}
                  disabled={isLiking}
                  className={`flex items-center gap-2 ${liked ? 'text-primary border-primary bg-primary/5' : ''}`}
                >
                  <Star className={`h-4 w-4 ${liked ? 'fill-current' : ''}`} />
                  {isLiking ? '...' : liked ? t("news_liked") : t("news_like")}
                  {likes > 0 && (
                    <span className="ml-1 text-xs">({likes.toLocaleString()})</span>
                  )}
                </Button>
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="text-sm text-muted-foreground font-medium">{t("news_share")}</span>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={shareToFacebook}
                      className="p-2 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                      aria-label="Share on Facebook"
                      title="Share on Facebook"
                    >
                      <Facebook className="h-5 w-5" />
                    </button>
                    <button
                      onClick={shareToTwitter}
                      className="p-2 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                      aria-label="Share on X"
                      title="Share on X"
                    >
                      <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5 p-0.5" aria-hidden="true">
                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                      </svg>
                    </button>
                    <button
                      onClick={shareToLinkedIn}
                      className="p-2 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                      aria-label="Share on LinkedIn"
                      title="Share on LinkedIn"
                    >
                      <Linkedin className="h-5 w-5" />
                    </button>
                    <button
                      onClick={copyToClipboard}
                      className={`p-2 rounded-full transition-all duration-300 ${
                        linkCopied 
                          ? 'bg-green-100 hover:bg-green-100' 
                          : 'hover:bg-muted'
                      }`}
                      aria-label={linkCopied ? "Link copied!" : "Copy link"}
                      title={linkCopied ? t("news_link_copied") : t("news_copy_link")}
                    >
                      <div className="relative h-5 w-5 flex items-center justify-center">
                        <Check 
                          className={`h-5 w-5 text-green-600 absolute transition-all duration-200 ${
                            linkCopied 
                              ? 'opacity-100 scale-100 rotate-0' 
                              : 'opacity-0 scale-50 rotate-90'
                          }`}
                        />
                        <LinkIcon 
                          className={`h-5 w-5 text-muted-foreground absolute transition-all duration-200 ${
                            linkCopied 
                              ? 'opacity-0 scale-50 rotate-90' 
                              : 'opacity-100 scale-100 rotate-0'
                          }`}
                        />
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            </div>
            </div>
          </div>

          {/* Sidebar - Right side; on phones it would sit between the article and the related posts */}
          <div className="hidden md:block md:col-span-1">
            <BlogSidebar currentPostSlug={post.slug} />
          </div>
        </div>
      </div>
      
      <RelatedPosts 
        currentPostSlug={post.slug} 
        currentCategory={post.category}
        currentTags={post.tags}
      />
    </article>
  )
}
