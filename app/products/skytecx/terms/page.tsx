import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { VoiceTecxFooterLinks } from "@/components/voicetecx-footer-links"
import { VoiceTecxLegalContent } from "@/components/voicetecx-legal-content"
import type { Metadata } from "next"

// Draft: the effective date and a lawyer's read are pending, so it stays out of search for now. Linked from the
// VoiceTecx pages for Paddle's domain review (business/PADDLE-FIRST.md).
export const metadata: Metadata = {
  title: "VoiceTecx Licence Agreement",
  robots: { index: false, follow: false },
}

export default function Page() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        <VoiceTecxLegalContent doc="terms" />
      </main>
      <VoiceTecxFooterLinks />
      <Footer />
    </div>
  )
}
