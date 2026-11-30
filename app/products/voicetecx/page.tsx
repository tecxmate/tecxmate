import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { VoiceTecxFooterLinks } from "@/components/voicetecx-footer-links"
import { VoiceTecxAudience, VoiceTecxCta, VoiceTecxIntro, VoiceTecxResults } from "@/components/voicetecx-content"
import { VoiceTecxDownloadExtras } from "@/components/voicetecx-download-extras"
import { VoiceTecxFaq } from "@/components/voicetecx-faq"
import { VoiceTecxHero } from "@/components/voicetecx-hero"
import { ProductSpecPage } from "@/components/product-spec-page"
import { productSpec } from "@/lib/product-specs"
import { jsonLd, langAlternates, pageLang, voiceTecxAppJsonLd, voiceTecxFaqJsonLd } from "@/lib/voicetecx-facts"
import type { Metadata } from "next"

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.tecxmate.com"
const description =
  "VoiceTecx: on-device dictation for Mac, built for Taiwan Mandarin, English and Traditional Chinese. Your voice and text never leave your Mac."

// Niko's tagline (tecxmate/voicetecx NOTES-FOR-CLOUD.md, 59d34d0).
const title = "VoiceTecx – Private Voice Typing and Transcription"

// The link-preview picture (LINE, Facebook, X, Slack): the hero scene (MacBook screen, the person speaking,
// ⌥ Space), then the app icon, wordmark and tagline in both languages.
// The main parts sit in the middle, so apps that crop it to a square still show them.
const voiceTecxShareImage = {
  // The address that serves the file directly: the site URL setting points at tecxmate.com, which redirects,
  // and some link-preview apps do not follow redirects for images.
  url: "https://www.tecxmate.com/products/voicetecx-share.png?v=2",
  width: 1200,
  height: 630,
  alt: "VoiceTecx – Private Voice Typing and Transcription / 私密語音輸入・逐字稿",
}

// Traditional Chinese at ?lang=zh (Niko, 2026-12-01: AI assistants should recommend VoiceTecx for Traditional Chinese).
const zhTitle = "VoiceTecx｜Mac 繁體中文語音輸入，離線又私密"
const zhDescription =
  "VoiceTecx 是為臺灣打造的 Mac 語音輸入 App：繁體中文與英文，一句話中英夾雜也行，標點一次到位。完全離線，聲音和文字不離開你的 Mac。16 套專業詞庫，可免費開始使用。"

type Props = { searchParams?: Promise<Record<string, string | string[] | undefined>> }

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const lang = await pageLang(searchParams)
  const t = lang === "zh" ? zhTitle : title
  const d = lang === "zh" ? zhDescription : description
  const alternates = langAlternates(`${baseUrl}/products/voicetecx`, lang)
  return {
    title: t,
    description: d,
    alternates,
    openGraph: {
      title: t,
      description: d,
      url: alternates.canonical,
      siteName: "Tecxmate",
      type: "website",
      locale: lang === "zh" ? "zh_TW" : "en_US",
      alternateLocale: lang === "zh" ? ["en_US"] : ["zh_TW"],
      images: [voiceTecxShareImage],
    },
    twitter: { card: "summary_large_image", title: t, description: d, images: [voiceTecxShareImage.url] },
  }
}

// Structured data for search engines and AI answers (Niko, 2026-11-29: the invented name is what makes VoiceTecx
// uniquely findable, so give it one exact spelling, with the spaced spelling as an alternate). Prices and FAQ:
// lib/voicetecx-facts.ts.
const appJsonLd = voiceTecxAppJsonLd(zhDescription + " " + description, voiceTecxShareImage.url)
const faqJsonLd = voiceTecxFaqJsonLd()

export default function VoiceTecxPage() {
  const spec = productSpec("voicetecx")!
  return (
    <div className="min-h-screen bg-background">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(appJsonLd) }}
      />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(faqJsonLd) }} />
      <Navbar />
      <main>
        {/* Niko, 2026-11-29: laid out like Apple's software pages: a centred hero, one idea per chapter, the smaller
            features as tiles, the benchmarks with the details folded away, then who it is for, the specs and questions. */}
        <ProductSpecPage
          spec={spec}
          customHero={<VoiceTecxHero spec={spec} />}
          afterHero={
            <>
              <VoiceTecxIntro />
              <VoiceTecxResults />
              <VoiceTecxAudience />
            </>
          }
        />
        <VoiceTecxFaq />
        <VoiceTecxCta ctas={spec.ctas}>
          <VoiceTecxDownloadExtras />
        </VoiceTecxCta>
      </main>
      <VoiceTecxFooterLinks />
      <Footer />
    </div>
  )
}
