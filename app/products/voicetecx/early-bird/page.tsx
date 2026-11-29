import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { VoiceTecxFooterLinks } from "@/components/voicetecx-footer-links"
import { VoiceTecxEarlyBird } from "@/components/voicetecx-early-bird"
import type { Metadata } from "next"

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.tecxmate.com"
const title = "VoiceTecx founder offer"
const shareImage = {
  // The address that serves the file directly: the site URL setting points at tecxmate.com, which redirects,
  // and some link-preview apps do not follow redirects for images.
  url: "https://www.tecxmate.com/products/voicetecx-share.png?v=2",
  width: 1200,
  height: 630,
  alt: "VoiceTecx – Private Voice Typing and Transcription / 私密語音輸入・逐字稿",
}
const description = "Get the VoiceTecx founder price, NT$99 a month for as long as you stay subscribed: leave your email and we will send it when buying opens."

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${baseUrl}/products/voicetecx/early-bird` },
  openGraph: {
    title,
    description,
    url: `${baseUrl}/products/voicetecx/early-bird`,
    siteName: "Tecxmate",
    type: "website",
    images: [shareImage],
  },
  twitter: { card: "summary_large_image", title, description, images: [shareImage.url] },
}

export default function VoiceTecxEarlyBirdPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        <VoiceTecxEarlyBird />
      </main>
      <VoiceTecxFooterLinks />
      <Footer />
    </div>
  )
}
