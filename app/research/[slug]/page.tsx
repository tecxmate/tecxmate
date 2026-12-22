import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { ResearchStudy } from "@/components/research-study"
import { PAPER_PREFIX, findPublicStudy, publicStudies } from "@/lib/research"
import { SHARE_IMAGE, siteUrl } from "@/lib/site-url"

const baseUrl = siteUrl()

// Only the public studies have a page; anything else is a 404 (dynamicParams off).
export const dynamicParams = false

export function generateStaticParams() {
  return publicStudies().map((s) => ({ slug: s.id }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const s = findPublicStudy(slug)
  if (!s) return {}
  const url = `${baseUrl}/research/${s.id}`
  const title = `${s.title.en} | TECXMATE Research`
  return {
    title: { absolute: title },
    description: s.abstract.en,
    alternates: { canonical: url },
    openGraph: {
      title,
      description: s.abstract.en,
      url,
      siteName: "TECXMATE",
      type: "article",
      images: [{ url: `${baseUrl}${SHARE_IMAGE.path}`, width: SHARE_IMAGE.width, height: SHARE_IMAGE.height, alt: "TECXMATE" }],
    },
    twitter: { card: "summary_large_image", title, description: s.abstract.en, images: [`${baseUrl}${SHARE_IMAGE.path}`] },
  }
}

export default async function ResearchStudyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const s = findPublicStudy(slug)
  if (!s) notFound()
  const url = `${baseUrl}/research/${s.id}`
  const org = { "@type": "Organization", name: "TECXMATE COMPANY LIMITED", url: baseUrl }
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ScholarlyArticle",
    headline: s.title.en,
    alternativeHeadline: s.title.zh,
    name: s.title.en,
    abstract: s.abstract.en,
    datePublished: s.month,
    inLanguage: ["en", "zh-Hant"],
    url,
    mainEntityOfPage: url,
    image: `${baseUrl}${SHARE_IMAGE.path}`,
    author: s.authors?.length ? s.authors.map((name) => ({ "@type": "Person", name })) : org,
    publisher: org,
    isPartOf: { "@type": "Collection", name: "TECXMATE Research", url: `${baseUrl}/research` },
    about: s.topic.en,
    ...(s.pdf
      ? {
          version: s.pdf.version,
          encoding: (["en", "zh"] as const).flatMap((l) => {
            const f = s.pdf?.[l]
            return f
              ? [{ "@type": "MediaObject", encodingFormat: "application/pdf", contentUrl: `${baseUrl}${PAPER_PREFIX}${f.file}`, contentSize: `${f.bytes} B`, inLanguage: l === "zh" ? "zh-Hant" : "en" }]
              : []
          }),
        }
      : {}),
  }
  return (
    <div className="min-h-screen bg-background">
      <script
        type="application/ld+json"
        // Escape "<" so no string in the data can close the script tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Navbar />
      <main>
        <ResearchStudy study={s} base={baseUrl} />
      </main>
      <Footer />
    </div>
  )
}
