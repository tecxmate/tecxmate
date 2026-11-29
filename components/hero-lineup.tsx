"use client"

import dynamic from "next/dynamic"
import { useCallback, useEffect, useRef, useState, type ComponentType } from "react"
import { useLanguage } from "@/components/language-provider"
import { ProductWordmark, type ProductName } from "@/components/brand/product-wordmark"
import { NAV_PRODUCTS } from "@/lib/products-nav"
import { PRODUCT_SPECS } from "@/lib/product-specs"
import { salesDeck } from "@/lib/sales-deck"

/**
 * The home page hero (Niko, 2026-11-29): the product lineup. One product is featured at a time, its own picture
 * behind the hero; it moves on every few seconds, a tap features a row and a second tap opens it. Names, lines and
 * hrefs come from lib/products-nav.ts, statuses from lib/product-specs.ts, so a rename is one change.
 */

const STEP_MS = 4500

// Each background loads the first time its product is featured.
const BACKGROUNDS: Record<string, ComponentType> = {
  tecxmap: dynamic(() => import("@/components/hero-bg/tecxmap"), { ssr: false }),
  datatecx: dynamic(() => import("@/components/hero-bg/datatecx"), { ssr: false }),
  alphatecx: dynamic(() => import("@/components/hero-bg/alphatecx"), { ssr: false }),
  etecx: dynamic(() => import("@/components/hero-bg/etecx"), { ssr: false }),
  voicetecx: dynamic(() => import("@/components/hero-bg/voicetecx"), { ssr: false }),
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const update = () => setReduced(mq.matches)
    update()
    mq.addEventListener("change", update)
    return () => mq.removeEventListener("change", update)
  }, [])
  return reduced
}

export function HeroLineup() {
  const { t, language } = useLanguage()
  const lang = language === "zh" ? "zh" : "en"
  const products = NAV_PRODUCTS
  const reduced = usePrefersReducedMotion()

  const [active, setActive] = useState(0)
  const [stopped, setStopped] = useState(false) // a tap or click took over
  const [held, setHeld] = useState(false) // pointer or focus inside the list
  const [hidden, setHidden] = useState(false)
  const [loaded, setLoaded] = useState<Set<string>>(() => new Set([products[0]?.id]))
  const listRef = useRef<HTMLUListElement>(null)

  const paused = reduced || stopped || held || hidden

  useEffect(() => {
    const onVis = () => setHidden(document.hidden)
    onVis()
    document.addEventListener("visibilitychange", onVis)
    return () => document.removeEventListener("visibilitychange", onVis)
  }, [])

  useEffect(() => {
    if (paused) return
    const id = window.setTimeout(() => setActive((i) => (i + 1) % products.length), STEP_MS)
    return () => window.clearTimeout(id)
  }, [active, paused, products.length])

  useEffect(() => {
    const id = products[active]?.id
    if (id && !loaded.has(id)) setLoaded((s) => new Set(s).add(id))
  }, [active, products, loaded])

  const feature = useCallback((i: number) => setActive(i), [])

  const status = (id: string) => {
    const s = PRODUCT_SPECS.find((p) => p.id === id)?.status
    return s ? s[lang].split(" · ")[0] : null
  }

  return (
    <section className="relative isolate overflow-hidden bg-[#07070c] text-white min-h-[calc(100svh-4rem)] md:min-h-[600px] md:h-[calc(100svh-4rem)] md:max-h-[880px]">
      {/* backgrounds, cross-fading; on desktop the picture sits on the right */}
      <div className="absolute inset-0 md:right-[32%] -z-10" aria-hidden="true">
        {products.map((p, i) => {
          const Bg = BACKGROUNDS[p.id]
          if (!Bg || !loaded.has(p.id)) return null
          return (
            <div
              key={p.id}
              className="absolute inset-0 transition-opacity duration-[600ms] ease-out"
              style={{ opacity: i === active ? 1 : 0 }}
            >
              {/* remount when featured again, so its drawing animation replays */}
              <Bg key={i === active ? `on-${active}` : "off"} />
            </div>
          )
        })}
      </div>
      {/* keep white text readable: stronger behind the text */}
      <div
        className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_120%_75%_at_100%_100%,rgba(7,7,12,0.92)_0%,rgba(7,7,12,0.7)_40%,rgba(7,7,12,0.15)_75%,transparent_100%)] md:bg-[radial-gradient(ellipse_70%_80%_at_100%_100%,rgba(7,7,12,0.95)_0%,rgba(7,7,12,0.75)_45%,transparent_80%)]"
        aria-hidden="true"
      />

      <div className="container px-5 md:px-8 max-w-7xl min-h-[calc(100svh-4rem)] md:min-h-0 md:h-full pt-8 pb-6 md:pt-10 md:pb-12 flex flex-col justify-end items-end text-right [text-shadow:0_1px_14px_rgba(0,0,0,0.75)]">
        <h1 className="text-white text-[1.65rem] md:text-5xl font-semibold tracking-tight leading-tight mb-6 md:mb-10" suppressHydrationWarning>
          {t("ph_hero_title")}
        </h1>

        <ul
          ref={listRef}
          className="flex flex-col items-end gap-1 md:gap-2 max-w-md"
          onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
          onPointerLeave={(e) => e.pointerType === "mouse" && setHeld(false)}
          onFocus={(e) => (e.target as HTMLElement).matches(":focus-visible") && setHeld(true)}
          onBlur={(e) => {
            if (!listRef.current?.contains(e.relatedTarget as Node)) setHeld(false)
          }}
        >
          {products.map((p, i) => {
            const on = i === active
            const pill = status(p.id)
            return (
              <li key={p.id}>
                <a
                  href={p.href}
                  {...(p.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  aria-current={on ? "true" : undefined}
                  className={`group block rounded-lg py-1.5 md:py-2 outline-none focus-visible:ring-2 focus-visible:ring-[#8c52ff] transition-opacity duration-300 ${
                    on ? "opacity-100" : "opacity-40 hover:opacity-70"
                  }`}
                  // A phone tap also fires enter and focus events, so hover counts only for a mouse and focus only from
                  // the keyboard; otherwise the first tap would open the product instead of featuring it.
                  onPointerEnter={(e) => e.pointerType === "mouse" && feature(i)}
                  onFocus={(e) => e.currentTarget.matches(":focus-visible") && feature(i)}
                  onClick={(e) => {
                    // First tap features the row; a tap on the featured row opens it.
                    if (!on) {
                      e.preventDefault()
                      feature(i)
                      setStopped(true)
                    }
                  }}
                >
                  <span className="flex items-center justify-end gap-3">
                    <ProductWordmark
                      name={p.name as ProductName}
                      className={`block w-auto text-white transition-[height] duration-300 ${on ? "h-7 md:h-9" : "h-5 md:h-7"}`}
                      markClassName={`text-[#8c52ff] ${on ? "[filter:drop-shadow(0_0_6px_rgba(140,82,255,0.9))]" : ""}`}
                    />
                    {on && pill && (
                      <span className="whitespace-nowrap rounded-full border border-white/25 px-2 py-0.5 text-[11px] font-medium text-white/80">
                        {pill}
                      </span>
                    )}
                  </span>
                  {on && (
                    <>
                      <span className="mt-1 block text-sm text-white/65">{t(p.sub)}</span>
                      {!paused && (
                        <span className="mt-2 ml-auto block h-px w-full max-w-[16rem] bg-white/15 overflow-hidden" aria-hidden="true">
                          <span
                            key={active}
                            className="hero-progress block h-full w-full origin-left bg-[#8c52ff]"
                            style={{ ["--hero-ms" as string]: `${STEP_MS}ms` }}
                          />
                        </span>
                      )}
                    </>
                  )}
                </a>
              </li>
            )
          })}
        </ul>

        <div className="mt-6 md:mt-10">
          <a
            href={salesDeck.bookingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center rounded-full bg-[#8c52ff] hover:bg-[#7a42ee] px-7 py-3 text-base font-semibold text-white whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            {t("ph_cta_call")}
          </a>
        </div>
      </div>
    </section>
  )
}
