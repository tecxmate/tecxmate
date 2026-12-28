import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { ZhTwPaper } from "@/components/research-zh-tw"
import { VOICETECX_ZH_TW as PAPER } from "@/lib/papers/voicetecx-zh-tw"
import { paperJsonLd, paperMetadata } from "@/lib/research-paper"

export const metadata = paperMetadata(PAPER)

export default function ZhTwPage() {
  return (
    <div className="min-h-screen bg-background">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(paperJsonLd(PAPER)) }} />
      <Navbar />
      <main><ZhTwPaper /></main>
      <Footer />
    </div>
  )
}
