import { siteUrl } from "@/lib/site-url"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { BlogPostContent } from "@/components/blog-post-content"
import { getPostBySlug } from "@/lib/blog"
import { newsSlugs } from "@/lib/news"
import { generateCountryKeywords } from "@/lib/keywords"
import { isSectionEnabled, readContent } from "@/lib/site-content"
import type { Metadata } from "next"
import Script from "next/script"
import { notFound } from "next/navigation"

// Every post is built ahead of time (posts live in content/news, so a new post means a new deploy) and
// served from the build on Cloudflare (open-next.config.ts). An address that is not a post is rendered on request and
// answers the not-found page.
export async function generateStaticParams() {
  return newsSlugs().map((slug) => ({ slug }))
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const content = await readContent({ revalidate: 60 })
  if (!isSectionEnabled(content, "blog")) notFound()

  const { slug } = await params
  const post = await getPostBySlug(slug)
  
  if (!post) {
    notFound()
  }

  const baseUrl = siteUrl()
  
  // The post's own date; posts live in the repository (lib/news.ts)
  const postDate = new Date(post.date).toISOString()
  const rawPost = { date: postDate, modified: postDate }

  // Generate comprehensive structured data for SEO
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      "@id": `${baseUrl}/blog/${slug}`,
      "headline": post.title,
      "description": post.seoDescription || post.excerpt.slice(0, 160),
      "image": post.coverImage ? [
        {
          "@type": "ImageObject",
          "url": post.coverImage,
          "width": 1200,
          "height": 630
        }
      ] : [],
      "author": post.author
        ? { "@type": "Person", "name": post.author, "worksFor": { "@type": "Organization", "name": "TECXMATE", "url": baseUrl } }
        : {
        "@type": "Organization",
        "name": "TECXMATE",
        "url": baseUrl,
        "logo": {
          "@type": "ImageObject",
          "url": `${baseUrl}/graphics/tecxmate-logo-cropped.png`
        }
      },
      "publisher": {
        "@type": "Organization",
        "name": "TECXMATE",
        "logo": {
          "@type": "ImageObject",
          "url": `${baseUrl}/graphics/tecxmate-logo-cropped.png`,
          "width": 512,
          "height": 512
        }
      },
      "datePublished": rawPost.date,
      "dateModified": rawPost.modified || rawPost.date,
      "url": `${baseUrl}/blog/${slug}`,
      "mainEntityOfPage": {
        "@type": "WebPage",
        "@id": `${baseUrl}/blog/${slug}`
      },
      "articleSection": post.category,
      "inLanguage": "en",
      "wordCount": post.content ? post.content.replace(/<[^>]*>/g, "").split(/\s+/).length : 0,
      "keywords": generateCountryKeywords([
        post.category,
        ...(post.tags || []),
        'technology',
        'business',
        'consulting',
      ]),
      "about": post.tags && post.tags.length > 0 
        ? post.tags.map((tag: string) => ({
            "@type": "Thing",
            "name": tag
          }))
        : undefined,
      "audience": {
        "@type": "Audience",
        "audienceType": "Business",
        "geographicArea": {
          "@type": "Country",
          "name": ["Taiwan", "United States", "Vietnam"]
        }
      }
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": baseUrl
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "Blog",
          "item": `${baseUrl}/blog`
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": post.title,
          "item": `${baseUrl}/blog/${slug}`
        }
      ]
    },
    {
      "@context": "https://schema.org",
      "@type": "Article",
      "@id": `${baseUrl}/blog/${slug}`,
      "headline": post.title,
      "description": post.seoDescription || post.excerpt.slice(0, 160),
      "image": post.coverImage,
      "author": post.author ? { "@type": "Person", "name": post.author } : { "@type": "Organization", "name": "TECXMATE" },
      "publisher": {
        "@type": "Organization",
        "name": "TECXMATE",
        "logo": {
          "@type": "ImageObject",
          "url": `${baseUrl}/graphics/tecxmate-logo-cropped.png`
        }
      },
      "datePublished": rawPost.date,
      "dateModified": rawPost.modified || rawPost.date,
      "url": `${baseUrl}/blog/${slug}`,
      "keywords": generateCountryKeywords([
        post.category,
        ...(post.tags || []),
        'technology',
        'business',
        'consulting',
      ]),
      "articleSection": post.category,
      "about": post.tags && post.tags.length > 0 
        ? post.tags.map((tag: string) => ({
            "@type": "Thing",
            "name": tag
          }))
        : undefined
    },
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      "name": "TECXMATE",
      "url": baseUrl,
      "logo": {
        "@type": "ImageObject",
        "url": `${baseUrl}/graphics/tecxmate-logo-cropped.png`
      },
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "Villa Park Villa Compound, Bung Ong Thoan Street, Long Truong Ward",
        "addressLocality": "Ho Chi Minh City",
        "addressCountry": "VN"
      },
      "areaServed": [
        {
          "@type": "Country",
          "name": "Taiwan"
        },
        {
          "@type": "Country",
          "name": "United States"
        },
        {
          "@type": "Country",
          "name": "Vietnam"
        }
      ]
    }
  ]

  return (
    <>
      {structuredData && structuredData.map((data, index) => (
        <Script
          key={`structured-data-${index}`}
          id={`blog-structured-data-${index}`}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
        />
      ))}
      <div className="min-h-screen bg-background overflow-x-hidden w-full">
        <Navbar />
        <BlogPostContent slug={slug} posts={{ en: post, zh: (await getPostBySlug(slug, "zh")) ?? post }} />
        <Footer />
      </div>
    </>
  )
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const content = await readContent({ revalidate: 60 })
  if (!isSectionEnabled(content, "blog")) {
    return { robots: { index: false, follow: false } }
  }

  const { slug } = await params
  const post = await getPostBySlug(slug)

  if (!post) {
    return {
      title: 'Post Not Found',
    }
  }

  const baseUrl = siteUrl()
  const canonicalUrl = `${baseUrl}/blog/${slug}`
  const description = post.seoDescription || post.excerpt.slice(0, 160)
  const title = post.seoTitle || post.title

  const publishedDate: string | undefined = new Date(post.date).toISOString()
  const modifiedDate: string | undefined = publishedDate

  // Generate country-specific keywords
  const titleWords = post.title.toLowerCase().split(/\s+/).filter(w => w.length > 3).slice(0, 5)
  const tags = post.tags && post.tags.length > 0 ? post.tags : []
  const baseKeywords = [
    post.category,
    ...tags,
    'technology',
    'business',
    'consulting',
    ...titleWords,
    'tecxmate',
    'SME solutions',
    'startup consulting',
    'web development',
    'digital transformation',
  ]
  
  return {
    title: { absolute: `${title} | TECXMATE Blog` },
    description,
    keywords: generateCountryKeywords(baseKeywords),
    creator: 'TECXMATE',
    publisher: 'TECXMATE',
    authors: [{ name: post.author ?? 'TECXMATE', url: baseUrl }],
    applicationName: 'TECXMATE',
    category: post.category,
    classification: 'Technology Blog',
    formatDetection: {
      email: false,
      address: false,
      telephone: false,
    },
    metadataBase: new URL(baseUrl),
    alternates: {
      canonical: canonicalUrl,
      languages: {
        'en': canonicalUrl,
        'en-TW': canonicalUrl,
        'en-VN': canonicalUrl,
        'en-CN': canonicalUrl,
        // Note: Language routes (/zh/blog/) don't exist yet
        // When implemented, update these URLs to point to actual language routes
        'zh': canonicalUrl, // Will be `${baseUrl}/zh/blog/${slug}` when route exists
        'zh-TW': canonicalUrl,
        'zh-CN': canonicalUrl,
        'x-default': canonicalUrl,
      },
      types: {
        'application/rss+xml': `${baseUrl}/feed.xml`,
      },
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: 'TECXMATE',
      locale: 'en_US',
      alternateLocale: ['en_TW', 'en_VN', 'en_CN', 'zh_TW', 'zh_CN'],
      type: 'article',
      publishedTime: publishedDate,
      modifiedTime: modifiedDate || publishedDate,
      authors: [post.author ?? 'TECXMATE'],
      section: post.category,
      tags: post.tags && post.tags.length > 0 
        ? [post.category, ...post.tags, 'technology', 'business', 'consulting']
        : [post.category, 'technology', 'business', 'consulting'],
      images: post.coverImage ? [
        {
          url: post.coverImage,
          width: 1200,
          height: 630,
          alt: post.coverAlt || post.title,
          type: 'image/jpeg',
        }
      ] : [],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: post.coverImage ? [post.coverImage] : [],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
  }
}
