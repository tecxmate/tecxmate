import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { VoiceTecxResults } from "@/components/voicetecx-content"
import { VoiceTecxCrossLink, VoiceTecxResearchHeader } from "@/components/voicetecx-research"
import type { Metadata } from "next"

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.tecxmate.com"
const title = "VoiceTecx – Speech Recognition Research for Taiwan Mandarin"
const description =
  "TECXMATE's speech models for Taiwan Mandarin and Traditional Chinese: how we test them and the results. The SkyTecx Mac app runs on them."

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${baseUrl}/research/voicetecx` },
  openGraph: { title, description, url: `${baseUrl}/research/voicetecx`, siteName: "Tecxmate", type: "website" },
}

// Niko, 2026-12-20: VoiceTecx is the research (the models, benchmarks, methods); SkyTecx is the product. The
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
