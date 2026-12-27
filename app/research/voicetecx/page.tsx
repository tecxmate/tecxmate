import { siteUrl } from "@/lib/site-url"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { VoiceTecxResults } from "@/components/voicetecx-content"
import { VoiceTecxCrossLink, VoiceTecxResearchHeader } from "@/components/voicetecx-research"
import type { Metadata } from "next"

const baseUrl = siteUrl()
const title = "VoiceTecx – Speech Recognition Research for Taiwan Mandarin"
const description =
  "TECXMATE's speech models for Taiwan Mandarin and Traditional Chinese: how we test them and the results. The VoiceTecx Mac app runs on them."

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${baseUrl}/research/voicetecx` },
  openGraph: {
    title,
    description,
    url: `${baseUrl}/research/voicetecx`,
    siteName: "TECXMATE",
    type: "website",
    images: [{ url: `${baseUrl}/graphics/tecxmate-share.png`, width: 1200, height: 630 }],
  },
}

// Niko, 2026-12-20: this page is the research (the models, benchmarks, methods); the app has its own page. The
// benchmarks moved here from the product page, which links here.
export default function VoiceTecxResearchPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        <VoiceTecxResearchHeader />
        <VoiceTecxResults />
        <VoiceTecxCrossLink to="product" />
      </main>
      <Footer />
    </div>
  )
}
