import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Suspense } from "react"
import { BlogListing, BlogListingView, type BlogListingPosts } from "@/components/blog-listing"
import { BlogPostContent } from "@/components/blog-post-content"
import { Footer } from "@/components/footer"
import { Navbar } from "@/components/navbar"
import { NewsHeader } from "@/components/news-header"
import { StructuredData } from "@/components/structured-data"
import { getAllPosts, getPostBySlug } from "@/lib/blog"
import { languageLinks, localPath } from "@/lib/local-path"
import { isSectionEnabled, readContent } from "@/lib/site-content"
import { SHARE_IMAGE, siteUrl } from "@/lib/site-url"

/** The News list and a post, in English (app/blog) and Chinese (app/zh/blog). */
type Lang = "en" | "zh"
const baseUrl = siteUrl()
const url = (path: string, lang: Lang) => baseUrl + localPath(path, lang)
const LOCALE = { en: "en_US", zh: "zh_TW" }
const LANGUAGE = { en: "en", zh: "zh-Hant-TW" }
const WORDS = {
  en: { news: "TecxBlogs", home: "Home", list: "TecxBlogs | TECXMATE", suffix: "TecxBlogs", description: "News from TECXMATE about our products, research and company." },
  zh: { news: "TecxBlogs", home: "首頁", list: "TecxBlogs｜TECXMATE", suffix: "TecxBlogs", description: "TECXMATE 的產品、研究與公司最新消息。" },
}
const ROBOTS: Metadata["robots"] = {
  index: true, follow: true,
  googleBot: { index: true, follow: true, "max-video-preview": -1, "max-image-preview": "large", "max-snippet": -1 },
}
const PUBLISHER = {
  "@type": "Organization", name: "TECXMATE", url: baseUrl,
  logo: { "@type": "ImageObject", url: `${baseUrl}/graphics/tecxmate-logo-cropped.png`, width: 512, height: 512 },
}

async function newsEnabled() {
  return isSectionEnabled(await readContent({ revalidate: 60 }), "blog")
}

/** At most `max` characters, ending at a word (Chinese has no spaces, so anywhere). */
function shorten(text: string, max: number) {
  if (text.length <= max) return text
  const cut = text.slice(0, max - 1)
  return `${/\s/.test(cut) ? cut.replace(/\s+\S*$/, "") : cut}…`
}

export function newsListMetadata(lang: Lang): Metadata {
  const w = WORDS[lang]
  const images = [{ url: `${baseUrl}${SHARE_IMAGE.path}`, width: SHARE_IMAGE.width, height: SHARE_IMAGE.height, alt: w.suffix }]
  return {
    title: { absolute: w.list },
    description: w.description,
    alternates: { canonical: url("/blog", lang), languages: languageLinks(baseUrl, "/blog"), types: { "application/rss+xml": `${baseUrl}/feed.xml` } },
    openGraph: { title: w.news, description: w.description, url: url("/blog", lang), siteName: "TECXMATE", locale: LOCALE[lang], type: "website", images },
    twitter: { card: "summary_large_image", title: w.news, description: w.description, images },
    robots: ROBOTS,
  }
}

export async function NewsListPage({ lang }: { lang: Lang }) {
  if (!(await newsEnabled())) notFound()
  const w = WORDS[lang]
  // Both languages go to the page, without the article bodies the cards do not show.
  const cards = (list: Awaited<ReturnType<typeof getAllPosts>>) => list.map(({ content: _content, ...card }) => card)
  const listing: BlogListingPosts = { en: cards(await getAllPosts("en")), zh: cards(await getAllPosts("zh")) }
  const posts = listing[lang]
  return (
    <>
      <StructuredData
        data={[
          {
            "@type": "CollectionPage", "@id": url("/blog", lang), name: w.suffix, description: w.description, url: url("/blog", lang), inLanguage: LANGUAGE[lang],
            mainEntity: {
              "@type": "ItemList", numberOfItems: posts.length,
              itemListElement: posts.slice(0, 10).map((post, i) => ({
                "@type": "ListItem", position: i + 1, url: url(`/blog/${post.slug}`, lang), name: post.title,
              })),
            },
          },
          breadcrumbs(lang),
        ]}
      />
      <div className="min-h-screen bg-background overflow-x-clip w-full">
        <Navbar />
        <main className="overflow-x-clip w-full">
          {/* No banner: the bar already says TecxBlogs (Niko, 2026-12-01). The heading stays for screen readers and search. */}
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

function breadcrumbs(lang: Lang, post?: { title: string; slug: string }) {
  const w = WORDS[lang]
  return {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: w.home, item: baseUrl },
      { "@type": "ListItem", position: 2, name: w.news, item: url("/blog", lang) },
      ...(post ? [{ "@type": "ListItem", position: 3, name: post.title, item: url(`/blog/${post.slug}`, lang) }] : []),
    ],
  }
}

export async function newsPostMetadata(slug: string, lang: Lang): Promise<Metadata> {
  if (!(await newsEnabled())) return { robots: { index: false, follow: false } }
  const post = await getPostBySlug(slug, lang)
  if (!post) return { title: "Post Not Found" }
  const title = post.seoTitle || post.title
  const description = post.seoDescription || shorten(post.excerpt, lang === "zh" ? 80 : 160)
  const path = `/blog/${slug}`
  const date = new Date(post.date).toISOString()
  const cover = post.coverImage ? new URL(post.coverImage, baseUrl).href : `${baseUrl}${SHARE_IMAGE.path}`
  return {
    title: { absolute: lang === "zh" ? `${title}｜${WORDS.zh.suffix}` : `${title} | ${WORDS.en.suffix}` },
    description,
    authors: [{ name: post.author ?? "TECXMATE", url: baseUrl }],
    alternates: { canonical: url(path, lang), languages: languageLinks(baseUrl, path), types: { "application/rss+xml": `${baseUrl}/feed.xml` } },
    openGraph: {
      title, description, url: url(path, lang), siteName: "TECXMATE", locale: LOCALE[lang], type: "article",
      publishedTime: date, modifiedTime: date, authors: [post.author ?? "TECXMATE"], section: post.category,
      images: [{ url: cover, alt: post.coverAlt || post.title }],
    },
    twitter: { card: "summary_large_image", title, description, images: [cover] },
    robots: ROBOTS,
  }
}

export async function NewsPostPage({ slug, lang }: { slug: string; lang: Lang }) {
  if (!(await newsEnabled())) notFound()
  const post = await getPostBySlug(slug, lang)
  if (!post) notFound()
  const address = url(`/blog/${slug}`, lang)
  const date = new Date(post.date).toISOString()
  return (
    <>
      <StructuredData
        data={[
          {
            "@type": "BlogPosting", "@id": address, url: address, mainEntityOfPage: address, headline: post.title,
            description: post.seoDescription || shorten(post.excerpt, 160), inLanguage: LANGUAGE[lang], articleSection: post.category,
            ...(post.coverImage ? { image: [new URL(post.coverImage, baseUrl).href] } : {}),
            author: post.author ? { "@type": "Person", name: post.author, worksFor: { "@type": "Organization", name: "TECXMATE", url: baseUrl } } : PUBLISHER,
            publisher: PUBLISHER, datePublished: date, dateModified: date,
          },
          breadcrumbs(lang, { title: post.title, slug }),
        ]}
      />
      <div className="min-h-screen bg-background overflow-x-hidden w-full">
        <Navbar />
        <BlogPostContent slug={slug} posts={{ en: (await getPostBySlug(slug, "en")) ?? post, zh: (await getPostBySlug(slug, "zh")) ?? post }} />
        <Footer />
      </div>
    </>
  )
}
