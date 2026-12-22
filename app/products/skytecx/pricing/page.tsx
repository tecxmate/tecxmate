import { siteUrl } from "@/lib/site-url"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { VoiceTecxPricingPage } from "@/components/voicetecx-pricing-page"
import { VoiceTecxFooterLinks } from "@/components/voicetecx-footer-links"
import type { Metadata } from "next"

const baseUrl = siteUrl()
const title = "SkyTecx pricing"
const description =
  "SkyTecx is free during launch. Premium is planned at NT$124 a month billed yearly (NT$1,490), or NT$149 monthly; we tell you 30 days before it opens, and a free plan stays."

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${baseUrl}/products/skytecx/pricing` },
  openGraph: { title, description, url: `${baseUrl}/products/skytecx/pricing`, siteName: "TECXMATE", type: "website" },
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
