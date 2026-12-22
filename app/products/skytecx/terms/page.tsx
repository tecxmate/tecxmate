import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { VoiceTecxFooterLinks } from "@/components/voicetecx-footer-links"
import { VoiceTecxLegalContent } from "@/components/voicetecx-legal-content"
import type { Metadata } from "next"

// Live launch text (Niko, 2026-12-23: "just go live"); a lawyer's read is still recommended.
export const metadata: Metadata = {
  title: "SkyTecx Licence Agreement",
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
