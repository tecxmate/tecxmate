import type { Metadata } from "next"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { QuoteForm } from "@/components/quote-form"
import { QuoteIntro, QuoteDirect } from "@/components/quote-intro"
import { PRODUCT_OPTIONS, SERVICE_PAGE_OPTIONS } from "@/lib/quote"
import { isShownProduct } from "@/lib/features"

export const metadata: Metadata = {
  title: { absolute: "Request a quote | TECXMATE" },
  description:
    "Tell us what you need and we will come back with scope, timeline, and a real number. First consultation is free.",
  robots: { index: true, follow: true },
}

export default async function QuotePage({
  searchParams,
}: {
  searchParams: Promise<{ chat?: string; product?: string; service?: string }>
}) {
  const { chat, product, service } = await searchParams
  // ?product=alphatecx preselects that product in the form; anything else is ignored.
  // links made before eTecx was renamed Voltecx (2026-12-01) still preselect it
  const wanted = product === "etecx" ? "voltecx" : product
  const preselected = PRODUCT_OPTIONS.find((id) => id === wanted && isShownProduct(id)) ?? SERVICE_PAGE_OPTIONS.find((id) => id === service)

  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      <section className="container mx-auto max-w-2xl px-4 pb-24 pt-28 md:px-6 md:pt-32">
        <QuoteIntro />
        <div className="mt-10">
          <QuoteForm conversationId={chat} product={preselected} />
        </div>
        <QuoteDirect />
      </section>
      <Footer />
    </main>
  )
}
