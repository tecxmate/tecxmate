import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { VoiceTecxPricingPage } from "@/components/voicetecx-pricing-page"
import { VoiceTecxFooterLinks } from "@/components/voicetecx-footer-links"
import type { Metadata } from "next"

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.tecxmate.com"
const title = "VoiceTecx pricing"
const description =
  "VoiceTecx pricing: free to start, Personal NT$990 a year (about NT$83 a month) or NT$99 a month, the first 200 subscribers keep their price for life, an office version on your own server, plans and pricing on request. Prices in NT$, tax included."

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${baseUrl}/products/voicetecx/pricing` },
  openGraph: { title, description, url: `${baseUrl}/products/voicetecx/pricing`, siteName: "Tecxmate", type: "website" },
}

export default function VoiceTecxPricing() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        <VoiceTecxPricingPage />
      </main>
      <VoiceTecxFooterLinks />
      <Footer />
    </div>
  )
}
