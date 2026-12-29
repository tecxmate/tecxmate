import { siteUrl } from "@/lib/site-url"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { AboutCompany, AboutContent } from "@/components/about-content"
import { isSectionEnabled, readContent } from "@/lib/site-content"
import type { Metadata } from "next"
import Script from "next/script"
import { notFound } from "next/navigation"

const baseUrl = siteUrl()

// Read the latest editable content on each request so admin edits go live.
export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: { absolute: "About TECXMATE | AI products and services" },
  description: "TECXMATE builds frontier AI products and brings AI into companies. Its products are VoiceTecx, BizMap, Voltecx and CoreTecx. Headquartered in Ho Chi Minh City, Vietnam; operating in Taiwan, the US and Vietnam.",
  keywords: [
    "About TECXMATE",
    "AI products",
    "AI product company",
    "BizMap",
    "Voltecx",
    "VoiceTecx",
    "CoreTecx"
  ].join(", "),
  alternates: {
    canonical: `${baseUrl}/about`,
  },
  openGraph: {
    title: "About TECXMATE | AI products and services",
    description: "TECXMATE builds frontier AI products and brings AI into companies. Its products are VoiceTecx, BizMap, Voltecx and CoreTecx.",
    url: `${baseUrl}/about`,
    siteName: "TECXMATE",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: `${baseUrl}/graphics/tecxmate-share.png`,
        width: 1200,
        height: 630,
        alt: "About TECXMATE",
        type: "image/png",
      }
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "About TECXMATE | AI products and services",
    description: "TECXMATE builds frontier AI products and brings AI into companies. Its products are VoiceTecx, BizMap, Voltecx and CoreTecx.",
    images: [`${baseUrl}/graphics/tecxmate-share.png`],
  },
}

export default async function AboutPage() {
  const content = await readContent()
  if (!isSectionEnabled(content, "about")) notFound()

  const { about, company } = content

  const aboutStructuredData = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    "mainEntity": {
      "@type": "Organization",
      "name": company.name,
      "legalName": company.legalName.en,
      "foundingDate": "2025",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": company.address.street,
        "addressLocality": company.address.locality,
        "addressCountry": company.address.countryCode
      },
      "description": "TECXMATE builds frontier AI products and brings AI into companies. Its products are VoiceTecx, BizMap, Voltecx and CoreTecx.",
      "url": baseUrl,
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
        "name": "About",
        "item": `${baseUrl}/about`
      }
    ]
  }

  return (
    <>
      <Script
        id="about-jsonld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutStructuredData).replace(/</g, "\\u003c") }}
      />
      <Script
        id="about-breadcrumb-jsonld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbStructuredData).replace(/</g, "\\u003c") }}
      />
      <div className="min-h-screen bg-background">
        <Navbar />
        <main>
          <AboutContent about={about} />

          <AboutCompany company={company} />
        </main>
        <Footer />
      </div>
    </>
  )
}
