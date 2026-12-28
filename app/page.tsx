import { siteUrl } from "@/lib/site-url"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import type { Metadata } from "next"
import Script from "next/script"
import dynamic from "next/dynamic"
import { AnimationPauser } from "@/components/animation-pauser"
import { ProductsHero } from "@/components/products-home"
import { CtaBlock, TextBlock } from "@/components/page-blocks"
import { HOME_BLOCKS } from "@/lib/page-blocks"

// The homepage frames TECXMATE as a product company. Its blocks, their order and their
// words come from content/pages/home.json, edited at /cms or by an agent in git.
const TeamSection = dynamic(() => import("@/components/team-section").then((mod) => ({ default: mod.TeamSection })))
const OurStoriesSection = dynamic(() =>
  import("@/components/campaigns-section").then((mod) => ({ default: mod.OurStoriesSection })),
)
const NewsSection = dynamic(() =>
  import("@/components/campaigns-section").then((mod) => ({ default: mod.NewsSection })),
)

const SITE_URL = siteUrl()
const HOME_TITLE = "TECXMATE — Frontier AI products"
const HOME_DESCRIPTION =
  "TECXMATE builds frontier AI products: VoiceTecx (voice and AI for Mac and Windows), BizMap (Taiwan Business Map), Voltecx (power electronics and PCB simulator) and CoreTecx (enterprise AI infrastructure)."

const PRODUCTS_JSONLD = [
  { name: "BizMap", alternateName: "Taiwan Business Map", url: "https://map.tecxmate.com", description: "A map of about 1.7 million businesses registered in Taiwan, with district data from government open datasets." },
  { name: "CoreTecx", description: "Enterprise AI infrastructure that runs offline on a company's own servers: the DataTecx data layer, VoiceTecx Enterprise voice input and a small open AI model." },
  { name: "Voltecx", description: "An AI-driven power electronics and PCB simulator, desktop and web, with built-in AI design help." },
]

export default function Home() {
  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      <AnimationPauser />
      <Script
        id="org-jsonld"
        type="application/ld+json"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Organization",
            "name": "TECXMATE",
            "legalName": "TECXMATE COMPANY LIMITED",
            "alternateName": ["TECXMATE CO., LTD"],
            "url": SITE_URL,
            "logo": `${SITE_URL}/graphics/tecxmate-logo-cropped.png`,
            "image": `${SITE_URL}/graphics/tecxmate-logo-cropped.png`,
            "description": HOME_DESCRIPTION,
            "address": {
              "@type": "PostalAddress",
              "streetAddress": "Villa Park Villa Compound, Bung Ong Thoan Street, Long Truong Ward",
              "addressLocality": "Ho Chi Minh City",
              "addressCountry": "VN"
            },
            // Email only: no phone numbers on the site (Niko, 2026-11-30)
            "contactPoint": [
              {
                "@type": "ContactPoint",
                "email": "official@tecxmate.com",
                "contactType": "Customer Service",
                "areaServed": ["TW", "VN", "US"],
                "availableLanguage": ["English", "Chinese"]
              }
            ],
            "sameAs": [
              // Facebook, Instagram and X are left out until we are on them (Niko, 2026-11-30)
              "https://tw.linkedin.com/company/tecxmate",
              "https://huggingface.co/tecxmate"
            ],
            "makesOffer": PRODUCTS_JSONLD.map((product) => ({
              "@type": "Offer",
              "itemOffered": { "@type": "SoftwareApplication", ...product },
            })),
          }),
        }}
      />
      <Script
        id="website-jsonld"
        type="application/ld+json"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebSite",
            "name": "tecxmate",
            "url": SITE_URL,
            "potentialAction": {
              "@type": "SearchAction",
              "target": (SITE_URL) + "/search?q={search_term_string}",
              "query-input": "required name=search_term_string"
            }
          }),
        }}
      />
      {/* The product cards section is off (Niko, 2026-11-30): the hero's lineup already shows every product. */}
      {HOME_BLOCKS.map((block, i) => {
        switch (block.type) {
          case "hero":
            return <ProductsHero key={i} />
          case "stories":
            return <OurStoriesSection key={i} />
          case "news":
            return <NewsSection key={i} />
          case "team":
            return <TeamSection key={i} />
          case "text":
            return <TextBlock key={i} block={block} />
          case "cta":
            return <CtaBlock key={i} block={block} />
          default:
            return null
        }
      })}
      <Footer />
    </main>
  )
}

export async function generateMetadata(): Promise<Metadata> {
  const baseUrl = SITE_URL
  const { generateCountryKeywords } = await import("@/lib/keywords")
  // Keywords and the Twitter handle still come from Admin > Metadata; the homepage
  // title and descriptions are fixed in code so they always describe the products.
  const { readContent } = await import("@/lib/site-content")
  const { seo } = await readContent({ revalidate: 60 })

  return {
    title: { absolute: HOME_TITLE },
    description: HOME_DESCRIPTION,
    keywords: generateCountryKeywords(seo.keywords),
    alternates: {
      canonical: baseUrl,
      languages: {
        'en': baseUrl,
        'en-TW': baseUrl,
        'en-VN': baseUrl,
        'en-CN': baseUrl,
        // Note: Language routes don't exist yet - pointing to English for now
        'zh': baseUrl, // Will be `${baseUrl}/zh` when route exists
        'zh-TW': baseUrl,
        'zh-CN': baseUrl,
        'x-default': baseUrl,
      },
    },
    openGraph: {
      title: HOME_TITLE,
      description: HOME_DESCRIPTION,
      url: baseUrl,
      siteName: "TECXMATE",
      locale: "en_US",
      alternateLocale: ["en_TW", "en_VN", "en_CN", "zh_TW", "zh_CN"],
      type: "website",
      images: [
        {
          url: `${baseUrl}/graphics/tecxmate-share.png`,
          width: 1200,
          height: 630,
          alt: HOME_TITLE,
          type: "image/png",
        }
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: HOME_TITLE,
      description: HOME_DESCRIPTION,
      images: [`${baseUrl}/graphics/tecxmate-share.png`],
      creator: seo.twitterCreator,
    },
  }
}
