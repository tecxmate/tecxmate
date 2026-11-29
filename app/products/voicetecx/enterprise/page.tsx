import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { VoiceTecxFooterLinks } from "@/components/voicetecx-footer-links"
import { VoiceTecxEnterprise } from "@/components/voicetecx-enterprise"
import type { Metadata } from "next"

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.tecxmate.com"
const title = "VoiceTecx Enterprise – Dictation on your own office server"
const description =
  "VoiceTecx Enterprise: your office server does the speech recognition for every Mac in the office. Speech and text stay in the building, nothing is kept. The voice input for DataTecx. Now looking for pilot firms."
// The address that serves the file directly (the site URL setting points at a host that redirects).
const shareImage = {
  url: "https://www.tecxmate.com/products/voicetecx-share.png?v=2",
  width: 1200,
  height: 630,
  alt: "VoiceTecx – Private Voice Typing and Transcription / 私密語音輸入・逐字稿",
}

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${baseUrl}/products/voicetecx/enterprise` },
  openGraph: {
    title,
    description,
    url: `${baseUrl}/products/voicetecx/enterprise`,
    siteName: "Tecxmate",
    type: "website",
    images: [shareImage],
  },
  twitter: { card: "summary_large_image", title, description, images: [shareImage.url] },
}

export default function VoiceTecxEnterprisePage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        <VoiceTecxEnterprise />
      </main>
      <VoiceTecxFooterLinks />
      <Footer />
    </div>
  )
}
