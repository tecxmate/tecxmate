"use client"

import { useState, type ReactNode } from "react"
import { ChevronDown } from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { ProductWordmark } from "@/components/brand/product-wordmark"
import type { Bi, ProductSpec } from "@/lib/product-specs"

/** A product page in the spec-sheet layout. Chinese for zh readers, English for everyone else. */
/** `afterHero`: a product's own section between the hero and the specifications (VoiceTecx: its test results). */
/** `heroArt`: an animated picture in place of the icon. `customHero`: a product's own hero in place of this one (VoiceTecx). */
export function ProductSpecPage({
  spec, afterHero, heroArt, customHero,
}: { spec: ProductSpec; afterHero?: ReactNode; heroArt?: ReactNode; customHero?: ReactNode }) {
  const { language } = useLanguage()
  const lang = language === "zh" ? "zh" : "en"
  const tx = (v: Bi) => v[lang]
  const ext = (href: string) => (href.startsWith("/") ? {} : { target: "_blank", rel: "noopener noreferrer" })
  const [open, setOpen] = useState<boolean[]>(() => spec.groups.map((_, i) => i === 0))
  const allOpen = open.every(Boolean)
  // A single group is shown open, with no toggle (VoiceTecx); products with several groups keep the drop-downs.
  const single = spec.groups.length === 1 // no group heading and no summary line either (Niko, 2026-11-29)
  const L = lang === "zh"
    ? { products: "產品", specs: "規格", expand: "全部展開", collapse: "全部收合" }
    : { products: "Products", specs: "Specifications", expand: "Expand all", collapse: "Collapse all" }

  return (
    <>
    {customHero ?? (
    <div className="container px-4 md:px-6 max-w-6xl pt-6 md:pt-10">
      <p className="text-sm text-muted-foreground mb-6">
        <a href="/" className="hover:underline">{L.products}</a> › <span className="font-semibold text-foreground">{spec.name}</span>
      </p>

      <section className={`grid grid-cols-1 ${heroArt ? "md:grid-cols-2" : "md:grid-cols-[5fr_7fr]"} gap-8 md:gap-14 items-center pb-12`}>
        {heroArt ? (
          <div className="w-full max-w-[460px] md:max-w-none mx-auto">{heroArt}</div>
        ) : spec.icon ? (
          // the app's own icon, as in the Mac's Dock: its mark on the app's dark rounded square (VoiceTecx:
          // Resources/AppIcon.icon); nothing around it
          <div className="w-[42%] max-w-[180px] md:w-[78%] md:max-w-[400px] md:mx-auto">
            <div className="aspect-square rounded-[22.5%] bg-[#141414] shadow-[0_12px_40px_rgba(0,0,0,0.35)] ring-1 ring-black/5 dark:ring-white/10 overflow-hidden">
              <img src={spec.icon} alt={`${spec.name} app icon`} className="block w-full h-full object-contain" />
            </div>
          </div>
        ) : (
        <div className="relative aspect-square w-full max-w-[240px] md:max-w-none bg-[#1d1d1f] dark:bg-[#1c1c1e] border border-[#3a3a3c] grid place-items-center overflow-hidden">
          <div className="absolute inset-[9%] border border-[#3a3a3c]" aria-hidden="true" />
          <div className="relative w-full min-w-0 text-center">
            <div className="px-[16%]">
              <ProductWordmark name={spec.name} className="block w-full h-auto text-white" />
            </div>
            {/* wraps onto balanced lines when long (Voltecx's tagline), so it can never push the tile wider */}
            <p className="mt-3 px-[11%] text-balance leading-snug text-[10px] sm:text-xs md:text-sm uppercase tracking-[0.04em] sm:tracking-[0.12em] text-[#a1a1a6]">{tx(spec.sub)}</p>
          </div>
          <div className="absolute left-[9%] right-[9%] bottom-[4%] flex justify-between" aria-hidden="true">
            {Array.from({ length: 14 }, (_, i) => (
              <span key={i} className="w-[3px] h-2.5 bg-[#3a3a3c]" />
            ))}
          </div>
        </div>
        )}

        <div className="min-w-0">
          <h1 className="mb-4 text-4xl md:text-5xl">
            <ProductWordmark name={spec.name} className="block h-[0.78em] w-auto max-w-full text-foreground" />
            <span className="sr-only">{spec.name}{spec.tagline ? ` – ${tx(spec.tagline)}` : ""}</span>
          </h1>
          {spec.tagline && <p className="-mt-1 mb-4 text-xl md:text-2xl font-semibold text-foreground">{tx(spec.tagline)}</p>}
          <p className="text-lg md:text-xl text-foreground max-w-[34em] mb-5">{tx(spec.line)}</p>
          {spec.statusLink ? (
            <a href={spec.statusLink.href} {...ext(spec.statusLink.href)} className="text-base md:text-lg font-semibold text-primary hover:underline">
              {tx(spec.status)}
              {spec.statusLink.joiner === "at" ? (lang === "zh" ? "：" : " at ") : " · "}
              {tx(spec.statusLink.label)} ›
            </a>
          ) : (
            <p className="text-base md:text-lg font-semibold text-primary">{tx(spec.status)}</p>
          )}
          <div className="mt-7 flex flex-wrap gap-2.5">
            {spec.ctas.map((c) => (
              <a
                key={c.href + c.label.en}
                href={c.href}
                {...ext(c.href)}
                className={
                  c.primary
                    ? "whitespace-nowrap px-6 py-3.5 font-semibold border-[1.5px] border-primary bg-primary text-white hover:bg-[#6b3fcc] hover:border-[#6b3fcc] transition-colors"
                    : "whitespace-nowrap px-6 py-3.5 font-semibold border-[1.5px] border-foreground text-foreground hover:bg-foreground hover:text-background transition-colors"
                }
              >
                {tx(c.label)}
              </a>
            ))}
          </div>
        </div>
      </section>
      </div>
    )}

      {afterHero}

      <div className="container px-4 md:px-6 max-w-6xl pb-20 md:pb-24">
      <section id="specs" className={`grid grid-cols-1 md:grid-cols-[5fr_7fr] gap-6 md:gap-14 scroll-mt-28 ${customHero ? "pt-20 md:pt-28" : ""}`}>
        <aside>
          <h2 className="text-2xl font-semibold text-foreground mb-2">{L.specs}</h2>
          {!single && <p className="text-sm text-muted-foreground">{tx(spec.summary)}</p>}
        </aside>
        <div className="min-w-0">
          {!single && <button
            type="button"
            onClick={() => setOpen(spec.groups.map(() => !allOpen))}
            className={`mb-4 px-3 py-2 text-sm font-semibold border border-foreground text-foreground ${customHero ? "rounded-full px-4" : ""}`}
          >
            {allOpen ? L.collapse : L.expand}
          </button>}
          <div className="border-b border-border">
            {spec.groups.map((g, i) => (
              <div key={g.title.en} className="border-t border-border">
                {single ? null : <button
                  type="button"
                  aria-expanded={open[i]}
                  onClick={() => setOpen(open.map((v, j) => (j === i ? !v : v)))}
                  className="w-full flex items-center justify-between py-5 text-left text-lg md:text-xl font-semibold text-foreground"
                >
                  {tx(g.title)}
                  <ChevronDown className={`h-5 w-5 shrink-0 transition-transform ${open[i] ? "rotate-180" : ""}`} aria-hidden="true" />
                </button>}
                {(single || open[i]) && (
                  <div className="pb-5">
                    <dl className="grid grid-cols-1 sm:grid-cols-[2fr_3fr] sm:gap-x-6">
                      {g.rows.map(([k, v], r) => (
                        <div key={k.en} className={`contents`}>
                          <dt className={`pt-3 sm:py-3 text-[15px] text-muted-foreground ${r ? "border-t border-border" : ""}`}>{tx(k)}</dt>
                          <dd className={`pb-3 sm:py-3 text-[15px] text-foreground tabular-nums min-w-0 ${r ? "sm:border-t sm:border-border" : ""}`}>{tx(v)}</dd>
                        </div>
                      ))}
                    </dl>
                    {g.compare && (
                      // Side by side on wider screens; on phones each row shows its two values under their names.
                      <div className="mt-6" role="table" aria-label={`${tx(g.compare.cols[0])} / ${tx(g.compare.cols[1])}`}>
                        <div role="row" className="hidden sm:grid sm:grid-cols-[2fr_1.5fr_1.5fr] sm:gap-x-6 border-b border-border pb-3">
                          <span role="columnheader" />
                          {g.compare.cols.map((c) => (
                            <span key={c.en} role="columnheader" className="text-[15px] font-semibold text-foreground">{tx(c)}</span>
                          ))}
                        </div>
                        {g.compare.rows.map(([k, a, b], r) => (
                          <div key={k.en} role="row" className={`grid grid-cols-2 sm:grid-cols-[2fr_1.5fr_1.5fr] gap-x-6 py-3 ${r ? "border-t border-border" : ""}`}>
                            <span role="rowheader" className="col-span-2 sm:col-span-1 pb-1 sm:pb-0 text-[15px] text-muted-foreground">{tx(k)}</span>
                            {[a, b].map((v, j) => (
                              <span key={j} role="cell" className="text-[15px] text-foreground min-w-0">
                                <span className="sm:hidden block text-xs font-semibold text-muted-foreground">{tx(g.compare!.cols[j])}</span>
                                {tx(v)}
                              </span>
                            ))}
                          </div>
                        ))}
                      </div>
                    )}
                    {g.note && <p className="text-sm text-muted-foreground mt-1">{tx(g.note)}</p>}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
    </>
  )
}
