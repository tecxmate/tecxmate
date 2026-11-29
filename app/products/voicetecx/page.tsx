import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { VoiceTecxFooterLinks } from "@/components/voicetecx-footer-links"
import { VoiceTecxContent, VoiceTecxIntro, VoiceTecxResults } from "@/components/voicetecx-content"
import { ProductSpecPage } from "@/components/product-spec-page"
import { VoiceTecxHeroArt } from "@/components/voicetecx-hero-art"
import { productSpec } from "@/lib/product-specs"
import type { Metadata } from "next"

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.tecxmate.com"
const description =
  "VoiceTecx: on-device dictation for the Mac, built for Taiwan Mandarin, English and Traditional Chinese. Your voice and text never leave your Mac."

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

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${baseUrl}/products/voicetecx` },
  openGraph: {
    title,
    description,
    url: `${baseUrl}/products/voicetecx`,
    siteName: "Tecxmate",
    type: "website",
    images: [voiceTecxShareImage],
  },
  twitter: { card: "summary_large_image", title, description, images: [voiceTecxShareImage.url] },
}

export default function VoiceTecxPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        {/* Niko, 2026-11-26: the spec sheet on top, like every product page, with the test results right after its hero (Niko); the selling sections below. */}
        {/* Niko, 2026-11-29: what it is (hero), what it can do for you, the benchmarks, the specifications, then questions. */}
        <ProductSpecPage
          spec={productSpec("voicetecx")!}
          heroArt={<VoiceTecxHeroArt />}
          afterHero={
            <>
              <VoiceTecxIntro />
              <VoiceTecxResults />
            </>
          }
        />
        <VoiceTecxContent />
      </main>
      <VoiceTecxFooterLinks />
      <Footer />
    </div>
  )
}
