import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { VoiceTecxEarlyBird } from "@/components/voicetecx-early-bird"
import type { Metadata } from "next"

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.tecxmate.com"
const title = "VoiceTecx early-bird list"
const shareImage = {
  url: `${baseUrl}/products/voicetecx-og.png`,
  width: 1200,
  height: 630,
  alt: "VoiceTecx – Private Voice Typing and Transcription / 私密語音輸入・逐字稿",
}
const description = "Join the VoiceTecx early-bird list: an early-bird price and an email when version 1.0 is out."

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
      <Footer />
    </div>
  )
}
