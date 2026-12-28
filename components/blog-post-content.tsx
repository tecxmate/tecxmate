"use client"

import { useState, useEffect, useRef } from "react"
import { ArrowLeft, Facebook, Linkedin, Link as LinkIcon, Check } from "lucide-react"
import Link from "@/components/local-link"
import { localPath } from "@/lib/local-path"
import type { BlogPost } from "@/lib/blog"
import React from "react"
import { formatPostDate } from "@/components/post-card"
import { RelatedPosts } from "@/components/related-posts"
import { SideColumn } from "@/components/side-column"
import { BlogSidebar } from "@/components/blog-sidebar"
import { BlogTags } from "@/components/blog-tags"
import { BlogCitations } from "@/components/blog-citations"
import { useToast } from "@/hooks/use-toast"
import { trackBlogPostView } from "@/lib/keyword-tracking"
import { useLanguage } from "@/components/language-provider"
import { CODE_BLOCKS, useCopyButtons } from "@/components/use-copy-buttons"
import { categoryLabel } from "@/lib/blog-categories"

interface BlogPostContentProps {
  slug: string
  /** The post in English and Chinese, read on the server so its text is in the page's HTML. */
  posts: Record<"en" | "zh", BlogPost>
  /** Drawn in the editor at /cms: the visit is not counted, and the side column and related posts are left out. */
  preview?: boolean
}

export function BlogPostContent({ slug, posts, preview }: BlogPostContentProps) {
  const [linkCopied, setLinkCopied] = useState(false)
  // the post follows the site's language switch, like every other page; both languages are already here, so
  // switching needs no request
  const { language, t } = useLanguage()
  const post = posts[language === "zh" ? "zh" : "en"]
  const { toast } = useToast()
  const text = useRef<HTMLDivElement>(null)
  useCopyButtons(text, post?.content ?? "", language === "zh" ? "zh" : "en")

  const getPostUrl = () => {
    if (typeof window !== 'undefined') {
      return window.location.origin + localPath(`/blog/${slug}`, language)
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
        await fetch('/api/blog/views', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ slug }),
        })
      } catch (err) {
        console.error('Error tracking view:', err)
      }
    }

    // Only track view once per page load
    if (!preview) trackView()
  }, [slug, preview])

  // Track blog post view for keyword analysis
  useEffect(() => {
    if (post && !preview) {
      trackBlogPostView(slug, post.title, post.category, post.tags)
    }
  }, [post, slug, preview])

  return (
    <article className="overflow-x-hidden w-full">
      <div className="container px-4 py-8 md:px-6 md:py-12 w-full max-w-7xl">
        {/* grid-cols-1: a track that cannot grow past the screen, or a long line eats the right margin on phones */}
        <div className={`grid grid-cols-1 gap-10 ${preview ? "" : "md:grid-cols-[11rem_minmax(0,1fr)] lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-14"}`}>
          {/* the article, right of the side column */}
          <div className={preview ? "" : "md:col-start-2 md:row-start-1"}>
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
              {/* Title */}
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight text-foreground">
                {post.title}
              </h1>

              {/* Category, author, date and read time on one row below the title (Niko, 2026-12-23 and 24) */}
              <div data-post-meta className="mt-5 flex h-7 flex-wrap items-center gap-x-3 gap-y-2 overflow-hidden whitespace-nowrap text-sm text-muted-foreground max-sm:gap-x-2 max-sm:text-[13px]">
                <span className="inline-block rounded-[7px] bg-primary/10 px-3 py-1 font-medium text-primary max-sm:px-2">
                  {categoryLabel(post.category, t)}
                </span>
                {post.author && <span className="font-medium text-foreground/80">{post.author}</span>}
                <span>{formatPostDate(post.date, language)}</span>
                <span>{post.readTime}</span>
              </div>
            </header>

            {/* Hero cover image */}
            {post.coverImage && (
              // Pictures run edge to edge on phones and have square corners everywhere (Niko, 2026-12-24)
              <figure className="-mx-4 mb-8 overflow-hidden md:mx-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={post.coverImage}
                  alt={post.coverAlt || post.title}
                  className={`w-full h-auto max-h-[480px] object-cover${post.coverImageDark ? " dark:hidden" : ""}`}
                  loading="eager"
                />
                {post.coverImageDark && (
                  // the cover's dark version, for dark mode
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={post.coverImageDark}
                    alt={post.coverAlt || post.title}
                    className="hidden dark:block w-full h-auto max-h-[480px] object-cover"
                    loading="eager"
                  />
                )}
                {post.coverCaption && <figcaption className="px-4 pt-3 text-sm text-muted-foreground md:px-0">{post.coverCaption}</figcaption>}
              </figure>
            )}

            {/* Main Content */}
            <div>
              <div
                ref={text}
                // -mx-4 px-4: the text keeps its margin while a figure can reach the screen's edges (app/globals.css)
                className={`${CODE_BLOCKS} wp-content -mx-4 px-4 md:mx-0 md:px-0 prose prose-lg dark:prose-invert max-w-none text-[17px] leading-[1.65] prose-p:leading-[1.65] prose-li:leading-[1.65] prose-headings:font-semibold prose-headings:tracking-tight prose-headings:text-foreground prose-h2:text-xl md:prose-h2:text-2xl prose-h2:mt-10 prose-h2:mb-3 prose-h3:text-lg md:prose-h3:text-xl prose-h3:mt-8 prose-h3:mb-2 prose-p:text-foreground/80 prose-a:text-primary prose-a:no-underline hover:prose-a:underline prose-strong:text-foreground prose-img:mx-auto prose-img:w-full prose-img:max-w-none prose-img:max-h-[36rem] prose-img:object-contain prose-li:text-foreground/80 prose-blockquote:border-primary prose-blockquote:text-foreground/90 prose-blockquote:font-normal prose-blockquote:not-italic [&_blockquote_p:first-of-type]:before:content-none [&_blockquote_p:last-of-type]:after:content-none [&_table]:text-[15px] [&_td:first-child]:break-keep [&_td]:tabular-nums`}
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

            {/* Share buttons */}
            <div className="mt-8 pt-8 border-t border-border">
              <div className="flex items-center gap-4 flex-wrap">
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="text-sm text-muted-foreground font-medium">{t("news_share")}</span>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={shareToFacebook}
                      className="p-2 rounded-[10px] text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                      aria-label="Share on Facebook"
                      title="Share on Facebook"
                    >
                      <Facebook className="h-5 w-5" />
                    </button>
                    <button
                      onClick={shareToTwitter}
                      className="p-2 rounded-[10px] text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                      aria-label="Share on X"
                      title="Share on X"
                    >
                      <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5 p-0.5" aria-hidden="true">
                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                      </svg>
                    </button>
                    <button
                      onClick={shareToLinkedIn}
                      className="p-2 rounded-[10px] text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                      aria-label="Share on LinkedIn"
                      title="Share on LinkedIn"
                    >
                      <Linkedin className="h-5 w-5" />
                    </button>
                    <button
                      onClick={copyToClipboard}
                      className={`p-2 rounded-[10px] transition-all duration-300 ${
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

          {/* Side column, on the left as on the blog list; on phones it would sit between the article and the related posts */}
          <div className="hidden md:col-start-1 md:row-start-1 md:block">
            {!preview && <SideColumn from={768}><BlogSidebar currentPostSlug={post.slug} /></SideColumn>}
          </div>
        </div>
      </div>
      
      {!preview && (
        <RelatedPosts 
          currentPostSlug={post.slug} 
          currentCategory={post.category}
          currentTags={post.tags}
        />
      )}
    </article>
  )
}
