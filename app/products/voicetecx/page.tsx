import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { VoiceTecxFooterLinks } from "@/components/voicetecx-footer-links"
import { VoiceTecxAudience, VoiceTecxContent, VoiceTecxCta, VoiceTecxIntro, VoiceTecxResults } from "@/components/voicetecx-content"
import { VoiceTecxHero, VoiceTecxLocalNav } from "@/components/voicetecx-hero"
import { ProductSpecPage } from "@/components/product-spec-page"
import { productSpec, VOICETECX_DMG } from "@/lib/product-specs"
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
  const spec = productSpec("voicetecx")!
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <VoiceTecxLocalNav download={VOICETECX_DMG} />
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
        <VoiceTecxContent />
        <VoiceTecxCta ctas={spec.ctas} />
      </main>
      <VoiceTecxFooterLinks />
      <Footer />
    </div>
  )
}
