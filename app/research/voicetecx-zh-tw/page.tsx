import type { Metadata } from "next"
import { siteUrl } from "@/lib/site-url"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { PAPER, ZhTwStory } from "@/components/research-zh-tw"

const url = `${siteUrl()}/research/voicetecx-zh-tw`
const title = "VoiceTecx-zh-TW: speech-to-text model for Taiwan Mandarin"
const description = "How we taught MediaTek's Breeze-ASR-25 to write Taiwan-style punctuation, why, and how it compares. With the paper, the code and the test sets."

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: { title, description, url, siteName: "TECXMATE", type: "article", images: [{ url: `${siteUrl()}/news/introducing-voicetecx-light.jpg`, width: 2400, height: 1350 }] },
}

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ScholarlyArticle",
  headline: title,
  description,
  url,
  datePublished: "2026-12-26",
  author: { "@type": "Person", name: "Hoang-Phuong Doan", sameAs: PAPER.orcid, affiliation: { "@type": "Organization", name: "TECXMATE Company Limited" } },
  license: "https://creativecommons.org/licenses/by/4.0/",
  publisher: { "@type": "Organization", name: "TECXMATE" },
  sameAs: PAPER.doi,
}

export default function ZhTwPage() {
  return (
    <div className="min-h-screen bg-background">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Navbar />
      <main><ZhTwStory /></main>
      <Footer />
    </div>
  )
}
