import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { VoiceTecxFooterLinks } from "@/components/voicetecx-footer-links"
import { SkyTecxWhatsNew } from "@/components/skytecx-whats-new"
import { siteUrl } from "@/lib/site-url"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "What's New in SkyTecx",
  description: "New features and fixes in each version of SkyTecx for Mac.",
  alternates: { canonical: `${siteUrl()}/products/skytecx/whats-new` },
}

export default function Page() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        <SkyTecxWhatsNew />
      </main>
      <VoiceTecxFooterLinks />
      <Footer />
    </div>
  )
}
