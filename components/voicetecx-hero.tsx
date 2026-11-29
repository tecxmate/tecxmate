"use client"

import { useLanguage } from "@/components/language-provider"
import { ProductWordmark } from "@/components/brand/product-wordmark"
import { VoiceTecxHeroArt } from "@/components/voicetecx-hero-art"
import type { Bi, ProductSpec } from "@/lib/product-specs"

/**
 * The VoiceTecx page in the Apple style (Niko, 2026-11-29): a sticky product bar, then the hero: the dictation scene
 * beside the name, one line and two buttons.
 */
export function VoiceTecxLocalNav({ download }: { download: string }) {
  const { t } = useLanguage()
  const links: [string, Parameters<typeof t>[0]][] = [
    ["#overview", "vt_ln_overview"],
    ["#results", "vt_ln_results"],
    ["#specs", "vt_ln_specs"],
    ["/products/voicetecx/pricing", "vtf_pricing"],
    ["/products/voicetecx/enterprise", "vt_ln_enterprise"],
  ]
  return (
    <div className="sticky top-16 z-40 border-b border-border/60 bg-background/80 backdrop-blur-xl">
      <div className="container px-4 md:px-6 max-w-6xl flex h-12 items-center justify-between gap-4">
        <a href="#top" className="text-foreground" aria-label="VoiceTecx">
          <ProductWordmark name="VoiceTecx" className="block h-[1.05rem] w-auto" />
        </a>
        <nav className="flex items-center gap-5 text-xs">
          {links.map(([href, key]) => (
            <a key={href} href={href} className="hidden sm:inline text-muted-foreground hover:text-foreground">
              {t(key)}
            </a>
          ))}
          <a href={download} className="rounded-full bg-primary px-3.5 py-1.5 font-semibold text-white hover:bg-[#6b3fcc]">
            {t("vt_ln_download")}
          </a>
        </nav>
      </div>
    </div>
  )
}

export function VoiceTecxHero({ spec }: { spec: ProductSpec }) {
  const { language } = useLanguage()
  const tx = (v: Bi) => v[language === "zh" ? "zh" : "en"]
  const ctas = spec.ctas.slice(0, 2)
  return (
    <section id="top" className="scroll-mt-28 pt-10 md:pt-16 pb-16 md:pb-24 overflow-hidden">
      {/* Side by side on wider screens, the scene on the left so it is seen without scrolling (Niko, 2026-11-29);
          on phones the words come first, the scene below. */}
      <div className="container px-4 md:px-6 max-w-6xl grid grid-cols-1 md:grid-cols-[7fr_5fr] gap-10 md:gap-12 items-center">
        <div className="order-2 md:order-1 min-w-0">
          <VoiceTecxHeroArt />
        </div>
        <div className="order-1 md:order-2 text-center md:text-left">
          <h1 className="text-6xl lg:text-7xl">
            <ProductWordmark name="VoiceTecx" className="mx-auto md:mx-0 block h-[0.78em] w-auto max-w-full text-foreground" />
            <span className="sr-only">VoiceTecx{spec.tagline ? ` – ${tx(spec.tagline)}` : ""}</span>
          </h1>
          {spec.tagline && <p className="mt-4 text-2xl lg:text-3xl font-semibold tracking-tight text-foreground [text-wrap:balance]">{tx(spec.tagline)}</p>}
          <p className="mt-4 text-lg text-muted-foreground [text-wrap:balance]">{tx(spec.line)}</p>
          <div className="mt-7 flex flex-wrap justify-center md:justify-start gap-2.5">
            {ctas.map((c) => (
              <a
                key={c.href}
                href={c.href}
                className={
                  c.primary
                    ? "whitespace-nowrap rounded-full px-6 py-3 font-semibold bg-primary text-white hover:bg-[#6b3fcc] transition-colors"
                    : "whitespace-nowrap rounded-full px-6 py-3 font-semibold border border-foreground/30 text-foreground hover:border-foreground transition-colors"
                }
              >
                {tx(c.label)}
              </a>
            ))}
          </div>
          <p className="mt-4 text-sm font-medium text-primary">{tx(spec.status)}</p>
        </div>
      </div>
    </section>
  )
}
