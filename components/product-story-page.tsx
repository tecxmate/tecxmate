"use client"

import dynamic from "next/dynamic"
import type { ComponentType } from "react"
import { useLanguage } from "@/components/language-provider"
import { ProductWordmark } from "@/components/brand/product-wordmark"
import type { Bi, ProductSpec, SpecGroup } from "@/lib/product-specs"

/**
 * A product page in the VoiceTecx layout (Niko, 2026-12-02: "apply this to the rest of the product pages"):
 * a full-width hero with the product's own home-page scene behind it and its name, line, status and buttons in the
 * lower left; then one chapter per spec group, a big centred title over rounded tiles; then the general
 * specifications as a plain list, always open; then a closing band with the buttons again.
 * Every word comes from lib/product-specs.ts, so this adds no new claims; each product's team edits its spec there.
 */

// The same scenes as the home hero (components/hero-bg), one per product.
const SCENES: Record<string, ComponentType> = {
  tecxmap: dynamic(() => import("@/components/hero-bg/tecxmap"), { ssr: false }),
  tecxwork: dynamic(() => import("@/components/hero-bg/tecxwork"), { ssr: false }),
  coretecx: dynamic(() => import("@/components/hero-bg/coretecx"), { ssr: false }),
  alphatecx: dynamic(() => import("@/components/hero-bg/alphatecx"), { ssr: false }),
  voltecx: dynamic(() => import("@/components/hero-bg/voltecx"), { ssr: false }),
}

const isExternal = (href: string) => !/^[/#]/.test(href)

function Buttons({ spec, tx, dark }: { spec: ProductSpec; tx: (v: Bi) => string; dark?: boolean }) {
  return (
    <div className="flex flex-wrap gap-2.5">
      {spec.ctas.slice(0, 2).map((c, i) => {
        const primary = c.primary ?? i === 0
        const ext = isExternal(c.href)
        return (
          <a
            key={c.href}
            href={c.href}
            {...(ext ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className={
              primary
                ? "inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-[#8c52ff] hover:bg-[#7a42ee] px-6 py-3 font-semibold text-white transition-colors"
                : `inline-flex items-center gap-2 whitespace-nowrap rounded-full border px-6 py-3 font-semibold transition-colors ${
                    dark ? "border-white/30 text-white hover:border-white" : "border-foreground/30 text-foreground hover:border-foreground"
                  }`
            }
          >
            {tx(c.label)}
            {ext && <span aria-hidden="true">↗</span>}
          </a>
        )
      })}
    </div>
  )
}

function Hero({ spec, tx }: { spec: ProductSpec; tx: (v: Bi) => string }) {
  const Scene = SCENES[spec.id]
  const line = spec.tagline ?? spec.sub
  return (
    <section className="relative isolate overflow-hidden bg-[rgb(var(--hero-bg))] text-[rgb(var(--hero-fg))] min-h-[calc(100svh-4rem)] md:min-h-[600px] md:h-[calc(100svh-4rem)] md:max-h-[820px]">
      {Scene && (
        <div className="absolute inset-0 -z-10" aria-hidden="true">
          {/* phones: the scene fills the top and fades out before the text; wider screens: the whole frame */}
          <div className="hero-scene-in absolute inset-x-0 top-0 h-[66%] md:h-full [mask-image:linear-gradient(to_bottom,black_70%,transparent)] md:[mask-image:none]">
            <Scene />
          </div>
        </div>
      )}
      <div className="hero-scrim absolute inset-0 -z-10" aria-hidden="true" />
      <div className="container relative px-5 md:px-8 max-w-7xl min-h-[calc(100svh-4rem)] md:min-h-0 md:h-full pt-8 pb-12 md:pt-10 md:pb-14 flex flex-col justify-end items-start text-left">
        <div className="hero-text relative isolate before:absolute before:-z-10 before:-inset-x-8 before:-inset-y-6 md:before:-inset-x-16 md:before:-inset-y-12 before:rounded-[56px] before:bg-[rgb(var(--hero-bg)/0.9)] before:blur-2xl before:content-['']">
          <h1 className="text-5xl md:text-7xl">
            <ProductWordmark name={spec.name} className="block h-[0.78em] w-auto max-w-full" />
            <span className="sr-only">{`${spec.name} – ${tx(line)}`}</span>
          </h1>
          <p className="mt-3 text-base md:text-lg text-[rgb(var(--hero-fg)/0.75)]">{tx(line)}</p>
          <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#8c52ff]/40 bg-[#8c52ff]/5 px-3 py-1 text-sm font-semibold text-[#8c52ff]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#8c52ff]" aria-hidden="true" />
            {tx(spec.status)}
            {spec.statusLink && (
              <a href={spec.statusLink.href} target="_blank" rel="noopener noreferrer" className="font-medium hover:underline">
                {" · "}
                {tx(spec.statusLink.label)}
              </a>
            )}
          </p>
          <div className="mt-6 md:mt-8">
            <Buttons spec={spec} tx={tx} />
          </div>
        </div>
      </div>
    </section>
  )
}

// One spec group as a chapter: a big centred title and its rows as tiles. Light, grey and dark chapters alternate.
function Chapter({ group, tone, tx }: { group: SpecGroup; tone: "plain" | "muted" | "dark"; tx: (v: Bi) => string }) {
  const dark = tone === "dark"
  const n = group.rows.length
  const cols = n === 1 ? "md:grid-cols-1 max-w-2xl" : n === 2 || n === 4 ? "md:grid-cols-2 max-w-4xl" : "md:grid-cols-2 lg:grid-cols-3 max-w-6xl"
  return (
    <section className={`py-20 md:py-28 ${dark ? "bg-[#16151c]" : tone === "muted" ? "bg-muted" : ""}`}>
      <div className="container px-4 md:px-6 max-w-6xl">
        <h2 className={`mx-auto max-w-3xl text-center text-4xl md:text-6xl font-semibold tracking-tight [text-wrap:balance] mb-12 md:mb-16 ${dark ? "text-white" : "text-foreground"}`}>
          {tx(group.title)}
        </h2>
        <div className={`mx-auto grid grid-cols-1 gap-4 ${cols}`}>
          {group.rows.map(([k, v]) => (
            <article
              key={k.en}
              className={`rounded-3xl p-6 md:p-8 ${dark ? "bg-[#2a2833] text-white" : tone === "muted" ? "bg-card border border-border" : "bg-muted"}`}
            >
              <p className={`text-sm font-medium ${dark ? "text-white/60" : "text-muted-foreground"}`}>{tx(k)}</p>
              <p className={`mt-2 text-lg md:text-xl font-semibold leading-snug [text-wrap:pretty] ${dark ? "text-white" : "text-foreground"}`}>{tx(v)}</p>
            </article>
          ))}
        </div>
        {group.note && (
          <p className={`mx-auto mt-8 max-w-3xl text-center text-sm ${dark ? "text-white/50" : "text-muted-foreground"}`}>{tx(group.note)}</p>
        )}
      </div>
    </section>
  )
}

// The general specifications: a plain list, always open (as on the VoiceTecx page).
function Specs({ group, title, tx }: { group: SpecGroup; title: string; tx: (v: Bi) => string }) {
  return (
    <section id="specs" className="py-20 md:py-24 scroll-mt-28">
      <div className="container px-4 md:px-6 max-w-6xl grid grid-cols-1 md:grid-cols-[5fr_7fr] gap-6 md:gap-14">
        <h2 className="text-2xl font-semibold text-foreground">{title}</h2>
        <dl className="grid grid-cols-1 sm:grid-cols-[2fr_3fr] sm:gap-x-6 border-b border-border">
          {group.rows.map(([k, v]) => (
            <div key={k.en} className="contents">
              <dt className="pt-4 sm:py-4 text-[15px] text-muted-foreground border-t border-border">{tx(k)}</dt>
              <dd className="pb-4 sm:py-4 text-[15px] text-foreground sm:border-t sm:border-border min-w-0">{tx(v)}</dd>
            </div>
          ))}
        </dl>
        {group.note && <p className="md:col-start-2 text-sm text-muted-foreground">{tx(group.note)}</p>}
      </div>
    </section>
  )
}

function Closing({ spec, tx }: { spec: ProductSpec; tx: (v: Bi) => string }) {
  return (
    <section className="py-20 md:py-28 bg-muted">
      <div className="container px-4 md:px-6 max-w-3xl flex flex-col items-center text-center">
        <p className="text-5xl md:text-7xl">
          <ProductWordmark name={spec.name} className="block h-[0.78em] w-auto max-w-full text-foreground" />
        </p>
        <p className="mt-5 text-lg md:text-xl text-muted-foreground [text-wrap:balance]">{tx(spec.summary)}</p>
        <div className="mt-8 flex justify-center">
          <Buttons spec={spec} tx={tx} />
        </div>
      </div>
    </section>
  )
}

export function ProductStoryPage({ spec }: { spec: ProductSpec }) {
  const { language } = useLanguage()
  const lang = language === "zh" ? "zh" : "en"
  const tx = (v: Bi) => v[lang]
  const [general, ...rest] = spec.groups
  const tones = ["muted", "plain", "dark"] as const
  return (
    <>
      <Hero spec={spec} tx={tx} />
      {rest.map((g, i) => (
        <Chapter key={g.title.en} group={g} tone={tones[i % tones.length]} tx={tx} />
      ))}
      {general && <Specs group={general} title={lang === "zh" ? "規格" : "Specifications"} tx={tx} />}
      <Closing spec={spec} tx={tx} />
    </>
  )
}
