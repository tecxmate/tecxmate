import { siteUrl } from "@/lib/site-url"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { ProductStoryPage } from "@/components/product-story-page"
import { productSpec } from "@/lib/product-specs"
import type { Metadata } from "next"

const baseUrl = siteUrl()
const spec = productSpec("alphatecx")!

// Hidden from every list on the site (lib/features.ts HIDDEN_PRODUCTS, Niko 2026-12-05); kept for old links.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: spec.name,
  description: spec.metaDescription,
  alternates: { canonical: `${baseUrl}/products/alphatecx` },
  openGraph: {
    title: `${spec.name} · ${spec.sub.en}`,
    description: spec.metaDescription,
    url: `${baseUrl}/products/alphatecx`,
    siteName: "TECXMATE",
    type: "website",
    images: [{ url: `${baseUrl}/graphics/tecxmate-share.png`, width: 1200, height: 630, alt: "TECXMATE" }],
  },
}

export default function Page() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        {/* The VoiceTecx layout for every product page (Niko, 2026-12-02) */}
        <ProductStoryPage spec={spec} />
      </main>
      <Footer />
    </div>
  )
}
