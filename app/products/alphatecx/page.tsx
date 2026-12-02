import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { ProductStoryPage } from "@/components/product-story-page"
import { productSpec } from "@/lib/product-specs"
import type { Metadata } from "next"

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.tecxmate.com"
const spec = productSpec("alphatecx")!

export const metadata: Metadata = {
  title: spec.name,
  description: spec.metaDescription,
  alternates: { canonical: `${baseUrl}/products/alphatecx` },
  openGraph: {
    title: `${spec.name} · ${spec.sub.en}`,
    description: spec.metaDescription,
    url: `${baseUrl}/products/alphatecx`,
    siteName: "Tecxmate",
    type: "website",
    images: [{ url: `${baseUrl}/graphics/tecxmate-logo-cropped.png`, alt: "TECXMATE" }],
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
