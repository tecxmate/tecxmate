import { siteUrl } from "@/lib/site-url"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { BlogListing, BlogListingView, type BlogListingPosts } from "@/components/blog-listing"
import { NewsHeader } from "@/components/news-header"
import type { Metadata } from "next"
import Script from "next/script"
import { getAllPosts } from "@/lib/blog"
import { Suspense } from "react"
import { generateCountryKeywords } from "@/lib/keywords"
import { isSectionEnabled, readContent } from "@/lib/site-content"
import { notFound } from "next/navigation"

const baseUrl = siteUrl()

export const metadata: Metadata = {
  title: { absolute: "News | TECXMATE" },
  description: "News from TECXMATE about our products, research and company.",
  keywords: generateCountryKeywords([
    "technology blog",
    "web development",
    "business technology",
    "digital transformation",
    "startup insights",
    "SME solutions",
    "tech consultancy",
    "software development",
    "business strategy",
  ]),
  alternates: {
    canonical: `${baseUrl}/blog`,
    languages: {
      'en': `${baseUrl}/blog`,
      'en-TW': `${baseUrl}/blog`,
      'en-VN': `${baseUrl}/blog`,
      'en-CN': `${baseUrl}/blog`,
      // Note: Language routes don't exist yet - pointing to English for now
      'zh': `${baseUrl}/blog`, // Will be `${baseUrl}/zh/blog` when route exists
      'zh-TW': `${baseUrl}/blog`,
      'zh-CN': `${baseUrl}/blog`,
      'x-default': `${baseUrl}/blog`,
    },
    types: {
      'application/rss+xml': `${baseUrl}/feed.xml`,
    },
  },
  openGraph: {
    title: "News",
    description: "News from TECXMATE about our products, research and company.",
    url: `${baseUrl}/blog`,
    siteName: "TECXMATE",
    locale: "en_US",
    alternateLocale: ["en_TW", "en_VN", "en_CN", "zh_TW", "zh_CN"],
    type: "website",
    images: [
      {
        url: `${baseUrl}/graphics/tecxmate-share.png`,
        width: 1200,
        height: 630,
        alt: "TECXMATE News",
      }
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "News",
    description: "News from TECXMATE about our products, research and company.",
    images: [`${baseUrl}/graphics/tecxmate-share.png`],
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

export default async function BlogPage() {
  const content = await readContent({ revalidate: 60 })
  if (!isSectionEnabled(content, "blog")) notFound()

  const posts = await getAllPosts()
  // Both languages go to the page (the language switch lives in the browser), without the article bodies the cards
  // do not show, so the list is in the first HTML and switching language needs no request.
  const cards = (list: Awaited<ReturnType<typeof getAllPosts>>) => list.map(({ content: _content, ...card }) => card)
  const listing: BlogListingPosts = { en: cards(posts), zh: cards(await getAllPosts("zh")) }

  // Generate structured data for blog listing page
  const blogStructuredData = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${baseUrl}/blog`,
    "name": "TECXMATE News",
    "description": "News from TECXMATE about our products, research and company.",
    "url": `${baseUrl}/blog`,
    "mainEntity": {
      "@type": "ItemList",
      "numberOfItems": posts.length,
      "itemListElement": posts.slice(0, 10).map((post, index) => ({
        "@type": "ListItem",
        "position": index + 1,
        "item": {
          "@type": "BlogPosting",
          "@id": `${baseUrl}/blog/${post.slug}`,
          "headline": post.title,
          "description": post.excerpt,
          "image": post.coverImage,
          "datePublished": post.date,
        }
      }))
    }
  }

  const breadcrumbStructuredData = {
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
        "name": "News",
        "item": `${baseUrl}/blog`
      }
    ]
  }

  return (
    <>
      <Script
        id="blog-collection-structured-data"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogStructuredData).replace(/</g, "\\u003c") }}
      />
      <Script
        id="blog-breadcrumb-structured-data"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbStructuredData).replace(/</g, "\\u003c") }}
      />
      <div className="min-h-screen bg-background overflow-x-clip w-full">
        <Navbar />
        <main className="overflow-x-clip w-full">
          {/* No banner: the bar already says News (Niko, 2026-12-01). The heading stays for screen readers and search. */}
          <NewsHeader />

          <section>
            <div className="container px-4 max-sm:px-0 md:px-6 max-w-7xl">
              {/* The page is built ahead of time, when the address's ?category=/?tag=/?search= are unknown: the built
                  HTML holds the unfiltered list, and BlogListing applies the filters in the browser. */}
              <Suspense fallback={<BlogListingView posts={listing} />}>
                <BlogListing posts={listing} />
              </Suspense>
            </div>
          </section>
        </main>
        <Footer />
      </div>
    </>
  )
}
