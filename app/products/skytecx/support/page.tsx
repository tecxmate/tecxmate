import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { VoiceTecxFooterLinks } from "@/components/voicetecx-footer-links"
import { SkyTecxSupport } from "@/components/skytecx-support"
import { siteUrl } from "@/lib/site-url"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "SkyTecx Support",
  description: "Install SkyTecx on Mac or Windows, fix common problems, update or remove it, and ask about invoices and refunds.",
  alternates: { canonical: `${siteUrl()}/products/skytecx/support` },
}

export default function Page() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        <SkyTecxSupport />
      </main>
      <VoiceTecxFooterLinks />
      <Footer />
    </div>
  )
}
