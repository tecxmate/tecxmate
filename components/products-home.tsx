"use client"

import { ArrowRight, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/components/language-provider"
import { salesDeck } from "@/lib/sales-deck"
import { useSiteContent } from "@/lib/use-site-content"
import { SHOW_PRODUCTS, isShownProduct } from "@/lib/features"
import { HeroLineup } from "@/components/hero-lineup"
import { ProductWordmark, type ProductName } from "@/components/brand/product-wordmark"

/**
 * The product-first homepage sections. They reuse the hero background, the
 * card style, the team and blog sections; the words and the order are new.
 */

type T = ReturnType<typeof useLanguage>["t"]
type Key = Parameters<T>[0]

type ProductCardData = {
  id: string
  name: ProductName
  sub: Key
  status: Key
  line: Key
  points: Key[]
  link?: { label: Key; href: string; internal?: boolean }
}

const PRODUCTS: ProductCardData[] = [
  {
    id: "tecxmap",
    name: "TecxMap",
    sub: "ph_tecxmap_sub",
    status: "ph_status_live",
    line: "ph_tecxmap_line",
    points: ["ph_tecxmap_p1", "ph_tecxmap_p2", "ph_tecxmap_p3"],
    link: { label: "ph_read_more", href: "/products/tecxmap", internal: true },
  },
  {
    id: "voltecx",
    name: "Voltecx",
    sub: "ph_voltecx_sub",
    status: "ph_status_dev",
    line: "ph_voltecx_line",
    points: ["ph_voltecx_p1", "ph_voltecx_p2"],
    link: { label: "ph_read_more", href: "/products/voltecx", internal: true },
  },
  {
    id: "voicetecx",
    name: "VoiceTecx",
    sub: "ph_voicetecx_sub",
    status: "ph_status_preview",
    line: "ph_voicetecx_line",
    points: ["ph_voicetecx_p1", "ph_voicetecx_p2"],
    link: { label: "ph_voicetecx_link", href: "/products/voicetecx", internal: true },
  },
  {
    id: "coretecx",
    name: "CoreTecx",
    sub: "ph_coretecx_sub",
    status: "ph_status_pilot",
    line: "ph_coretecx_line",
    points: ["ph_coretecx_p1", "ph_coretecx_p3"],
    link: { label: "ph_read_more", href: "/products/coretecx", internal: true },
  },
  {
    id: "alphatecx",
    name: "AlphaTecx",
    sub: "ph_alphatecx_sub",
    status: "ph_status_preview",
    line: "ph_alphatecx_line",
    points: ["ph_alphatecx_p1", "ph_alphatecx_p2"],
    link: { label: "ph_read_more", href: "/products/alphatecx", internal: true },
  },
  {
    id: "tecxwork",
    name: "TecxWork",
    sub: "ph_tecxwork_sub",
    status: "ph_status_live",
    line: "ph_tecxwork_line",
    points: ["ph_tecxwork_p1", "ph_tecxwork_p2"],
    link: { label: "ph_read_more", href: "/products/tecxwork", internal: true },
  },
]

export function ProductsHero() {
  return <HeroLineup />
}

function ProductCard({ product }: { product: ProductCardData }) {
  const { t } = useLanguage()
  return (
    <article id={`product-${product.id}`} className="bg-card border border-border shadow-sm overflow-hidden h-full flex flex-col scroll-mt-20">
      <div className="aspect-video w-full flex items-center justify-center bg-primary/5 relative">
        <ProductWordmark name={product.name} className="h-9 md:h-11 w-auto max-w-[70%] text-foreground/70" />
        <span className="absolute top-4 left-4 whitespace-nowrap text-xs font-semibold px-2.5 py-1 rounded-full border border-primary/30 bg-background/80 text-primary">
          {t(product.status)}
        </span>
      </div>
      <div className="p-6 flex flex-col flex-1">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">{t(product.sub)}</p>
        <h3 className="text-xl font-bold text-foreground mb-3">{product.name}</h3>
        <p className="text-muted-foreground leading-relaxed mb-5">{t(product.line)}</p>
        <ul className="space-y-2 mb-6 flex-1">
          {product.points.map((key) => (
            <li key={key} className="flex gap-2 text-sm text-foreground">
              <Check className="h-4 w-4 mt-0.5 shrink-0 text-primary" aria-hidden="true" />
              <span>{t(key)}</span>
            </li>
          ))}
        </ul>
        {product.link && (
          <a
            href={product.link.href}
            {...(product.link.internal ? {} : { target: "_blank", rel: "noopener noreferrer" })}
            className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:gap-2 transition-all whitespace-nowrap"
          >
            {t(product.link.label)}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        )}
      </div>
    </article>
  )
}

export function ProductsGrid() {
  const { t } = useLanguage()
  return (
    <section id="products" className="bg-muted py-20 md:py-24 scroll-mt-16">
      <div className="container px-4 md:px-6 max-w-7xl">
        <h2 className="text-3xl font-semibold md:text-4xl tracking-tight text-foreground mb-10">{t("ph_products_title")}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {PRODUCTS.filter((product) => isShownProduct(product.id)).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  )
}



export function FinalCta() {
  const { t, language } = useLanguage()
  const content = useSiteContent()
  // The heading stays admin-editable (Admin › Homepage › CTA title), as before.
  const override = content?.homepage?.cta?.title
  const title = override?.[language] || override?.en || t("ph_final_title")
  return (
    <section id="cta" className="bg-gray-950 py-24 md:py-32">
      <div className="container px-4 md:px-6 max-w-4xl text-center">
        <h2 className="text-4xl font-semibold md:text-5xl lg:text-6xl tracking-tight text-white mb-6">{title}</h2>
        <p className="text-lg md:text-xl text-gray-300 mb-10 max-w-2xl mx-auto">{t("ph_final_body")}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button
            size="lg"
            className="bg-primary hover:bg-primary/90 text-white text-base px-8 py-6 rounded-full shadow-lg whitespace-nowrap"
            asChild
          >
            {/* About tecxmate as a whole, not one product (Niko, 2026-11-29) */}
            <a href="/">{t("ph_cta_products")}</a>
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="text-base px-8 py-6 rounded-full bg-transparent text-white border-white/40 hover:bg-white/10 hover:text-white whitespace-nowrap"
            asChild
          >
            <a href={salesDeck.bookingUrl} target="_blank" rel="noopener noreferrer">
              {t("ph_cta_call")}
            </a>
          </Button>
        </div>
      </div>
    </section>
  )
}
