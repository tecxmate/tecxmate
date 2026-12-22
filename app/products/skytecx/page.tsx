import { siteUrl } from "@/lib/site-url"
import { Navbar } from "@/components/navbar"
import { SkyTecxPricing } from "@/components/voicetecx-pricing-page"
import { Footer } from "@/components/footer"
import { VoiceTecxFooterLinks } from "@/components/voicetecx-footer-links"
import { VoiceTecxContent, VoiceTecxCta, VoiceTecxIntro } from "@/components/voicetecx-content"
import { VoiceTecxCrossLink } from "@/components/voicetecx-research"
import { SkyTecxCompare } from "@/components/skytecx-compare"
import { VoiceTecxHero } from "@/components/voicetecx-hero"
import { ProductSpecPage } from "@/components/product-spec-page"
import { productSpec } from "@/lib/product-specs"
import type { Metadata } from "next"

const baseUrl = siteUrl()
const description =
  "SkyTecx: talk with your AI and type by voice in any app, in Taiwan Mandarin, English and Traditional Chinese. Your voice never leaves your computer."

// Niko, 2026-12-23. When the picture below changes, give it a new file name: chat apps keep the old one by address.
const title = "SkyTecx – Private Assistant and Audio Intelligence"

// The link-preview picture (LINE, Facebook, X, Slack): the hero scene (MacBook screen, the person speaking,
// no shortcut keys, since people set their own), then the app icon, wordmark and tagline in both languages.
// The main parts sit in the middle, so apps that crop it to a square still show them.
const voiceTecxShareImage = {
  // The address that serves the file directly: the site URL setting points at tecxmate.com, which redirects,
  // and some link-preview apps do not follow redirects for images.
  url: "https://www.tecxmate.com/products/skytecx-share-5.png",
  width: 1200,
  height: 630,
  alt: "SkyTecx – Private Assistant and Audio Intelligence / 私人助理・語音智慧",
}

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${baseUrl}/products/skytecx` },
  openGraph: {
    title,
    description,
    url: `${baseUrl}/products/skytecx`,
    siteName: "TECXMATE",
    type: "website",
    images: [voiceTecxShareImage],
  },
  twitter: { card: "summary_large_image", title, description, images: [voiceTecxShareImage.url] },
}

// Structured data for search engines and AI answers (Niko, 2026-11-29: the invented name is what makes VoiceTecx
// uniquely findable, so give it one exact spelling, with the spaced spelling as an alternate). Only the free beta is
// listed as an offer: paid plans are added here when buying opens on Paddle.
const voiceTecxJsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "SkyTecx",
  alternateName: ["Sky Tecx", "SkyTecx by TECXMATE", "VoiceTecx"],   // the old name, so searches for it still find the app
  description,
  url: `${baseUrl}/products/skytecx`,
  image: voiceTecxShareImage.url,
  applicationCategory: "UtilitiesApplication",
  operatingSystem: "macOS 14 or later (Apple silicon); Windows 10 or 11, 64-bit (beta)",
  inLanguage: ["zh-TW", "en"],
  downloadUrl: `${baseUrl}/products/skytecx/download`,
  offers: {
    "@type": "Offer",
    name: "Free, 300 minutes a month",
    price: "0",
    priceCurrency: "TWD",
    url: `${baseUrl}/products/skytecx`,
  },
  publisher: {
    "@type": "Organization",
    name: "TECXMATE",
    legalName: "TECXMATE COMPANY LIMITED",
    alternateName: "特科盟",
    url: baseUrl,
  },
}

export default function VoiceTecxPage() {
  const spec = productSpec("voicetecx")!
  return (
    <div className="min-h-screen bg-background">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(voiceTecxJsonLd).replace(/</g, "\\u003c") }}
      />
      <Navbar />
      <main>
        {/* Niko, 2026-11-29: laid out like Apple's software pages: a centred hero, one idea per chapter, the smaller
            features as tiles, the benchmarks with the details folded away, then the specs and questions. */}
        <ProductSpecPage
          spec={spec}
          customHero={<VoiceTecxHero spec={spec} />}
          afterHero={
            <>
              <VoiceTecxIntro />
              <SkyTecxCompare />
            </>
          }
        />
        <SkyTecxPricing />
        <VoiceTecxContent />
        {/* The benchmarks live on the VoiceTecx research page (Niko, 2026-12-20: research and product separate). */}
        <VoiceTecxCrossLink to="research" />
        <VoiceTecxCta ctas={spec.ctas} />
      </main>
      <VoiceTecxFooterLinks />
      <Footer />
    </div>
  )
}
