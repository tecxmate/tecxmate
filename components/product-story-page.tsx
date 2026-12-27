"use client"

import { localPath } from "@/lib/local-path"
import dynamic from "next/dynamic"
import type { ComponentType, ReactNode } from "react"
import { useLanguage } from "@/components/language-provider"
import { ProductWordmark } from "@/components/brand/product-wordmark"
import { ExternalIcon, pageButton } from "@/components/ui/page-button"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import type { Bi, ProductSpec, SpecCompare, SpecGroup } from "@/lib/product-specs"

/**
 * A product page in the VoiceTecx layout (Niko, 2026-12-02: "apply this to the rest of the product pages"):
 * a full-width hero with the product's own home-page scene behind it and its name, line, status and buttons in the
 * lower left; then one chapter per spec group, a big centred title over rounded tiles; then the general
 * specifications as a plain list, always open; then a closing band with the buttons again.
 * Every word comes from lib/product-specs.ts, so this adds no new claims; each product's team edits its spec there.
 *
 * VoiceTecx and VoiceTecx Enterprise join the family (Niko, 2026-12-23) with more to say than a spec sheet. They use the
 * same page and pass what is theirs: `hero.art` (their own picture in place of a home scene), `hero.ctas` (VoiceTecx's
 * Download, which gives the Windows file on Windows), `chapters` (their own chapters, drawn with StoryChapter so the
 * heading scale and rhythm stay one), `afterSpecs` (pricing, questions) and `closing`. Without these props a page
 * renders exactly as before (BizMap, Voltecx, CoreTecx, TecxWork).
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
  const { language } = useLanguage()
  return (
    <div className="flex flex-wrap gap-2.5">
      {spec.ctas.slice(0, 2).map((c, i) => {
        const primary = c.primary ?? i === 0
        const ext = isExternal(c.href)
        return (
          <a
            key={c.href}
            href={localPath(c.href, language)}
            {...(ext ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className={pageButton(primary, dark)}
          >
            {tx(c.label)}
            {ext && <ExternalIcon />}
          </a>
        )
      })}
    </div>
  )
}

/** The product's name as a graphic; with `spec.suffix` (VoiceTecx Enterprise) the suffix follows in the heading type. */
function Wordmark({ spec, className }: { spec: ProductSpec; className: string }) {
  if (!spec.suffix) return <ProductWordmark name={spec.name} className={className} />
  return (
    <span className="flex flex-wrap items-baseline gap-x-[0.22em] gap-y-[0.12em]">
      <ProductWordmark name={spec.name} className={className.replace("max-w-full", "max-w-full shrink-0")} />
      <span className="font-semibold tracking-tight leading-[0.78] [font-size:1em]">{spec.suffix}</span>
    </span>
  )
}

const fullName = (spec: ProductSpec) => (spec.suffix ? `${spec.name} ${spec.suffix}` : spec.name)

export type StoryHero = {
  /** The whole opening, drawn by the product itself (VoiceTecx). */
  full?: ReactNode
  /** The product's own picture, in place of a home-page scene: beside the lock-up on wide screens, above it on phones. */
  art?: ReactNode
  /** The buttons, in place of the first two of spec.ctas. */
  ctas?: ReactNode
}

function Hero({ spec, tx, custom }: { spec: ProductSpec; tx: (v: Bi) => string; custom?: StoryHero }) {
  if (custom?.full) return <>{custom.full}</>
  if (custom?.art) return <ArtHero spec={spec} tx={tx} custom={custom} />
  const Scene = SCENES[spec.id]
  const line = spec.tagline ?? spec.sub
  return (
    <section className="relative isolate overflow-hidden bg-[rgb(var(--hero-bg))] text-[rgb(var(--hero-fg))] min-h-[calc(100svh-3rem)] md:min-h-[600px] md:h-[calc(100svh-3rem)] md:max-h-[820px]">
      {Scene && (
        <div className="absolute inset-0 -z-10" aria-hidden="true">
          {/* phones: the scene fills the top and fades out before the text; wider screens: the whole frame */}
          <div className="hero-scene-in absolute inset-x-0 top-0 h-[66%] md:h-full [mask-image:linear-gradient(to_bottom,black_70%,transparent)] md:[mask-image:none]">
            <Scene />
          </div>
        </div>
      )}
      <div className="hero-scrim absolute inset-0 -z-10" aria-hidden="true" />
      <div className="container relative px-4 md:px-6 max-w-7xl min-h-[calc(100svh-3rem)] md:min-h-0 md:h-full pt-8 pb-12 md:pt-10 md:pb-14 flex flex-col justify-end items-start text-left">
        <div className="hero-text relative isolate before:absolute before:-z-10 before:-inset-x-12 before:-inset-y-12 md:before:-inset-x-24 md:before:-inset-y-20 before:bg-[radial-gradient(closest-side,rgb(var(--hero-bg)/0.95)_0%,rgb(var(--hero-bg)/0.85)_60%,transparent_100%)] before:content-['']">
          <h1 className="text-5xl md:text-7xl">
            <ProductWordmark name={spec.name} className="block h-[0.78em] w-auto max-w-full" />
            <span className="sr-only">{`${spec.name} – ${tx(line)}`}</span>
          </h1>
          <p className="mt-3 text-base md:text-lg text-[rgb(var(--hero-fg)/0.75)]">{tx(line)}</p>
          {/* No status pill (Niko, 2026-12-03: "2 pills are enough", the two buttons) */}
          <div className="mt-6 md:mt-8">
            <Buttons spec={spec} tx={tx} />
          </div>
        </div>
      </div>
    </section>
  )
}


/**
 * The same hero with a product's own picture (VoiceTecx's listening screen, the Enterprise office diagram): the same
 * ground, height and lower-left lock-up as the scene heroes; the picture sits on the right from md up, and above the
 * lock-up on phones, where a scene would fill the top.
 */
function ArtHero({ spec, tx, custom }: { spec: ProductSpec; tx: (v: Bi) => string; custom: StoryHero }) {
  const line = spec.tagline ?? spec.sub
  return (
    <section className="relative isolate overflow-hidden bg-[rgb(var(--hero-bg))] text-[rgb(var(--hero-fg))] md:min-h-[600px] md:h-[calc(100svh-3rem)] md:max-h-[820px]">
      <div className="container relative px-4 md:px-6 max-w-7xl md:h-full pt-6 pb-12 md:pt-10 md:pb-14 grid grid-cols-1 md:grid-cols-[5fr_7fr] gap-8 md:gap-12">
        <div className="hero-scene-in min-w-0 self-center md:col-start-2 md:row-start-1 md:pl-4 lg:pl-10">{custom.art}</div>
        <div className="hero-text min-w-0 self-end md:col-start-1 md:row-start-1 text-left">
          <h1 className="text-5xl md:text-7xl">
            <Wordmark spec={spec} className="block h-[0.78em] w-auto max-w-full" />
            <span className="sr-only">{`${fullName(spec)} – ${tx(line)}`}</span>
          </h1>
          <p className="mt-3 text-base md:text-lg text-[rgb(var(--hero-fg)/0.75)] [text-wrap:balance]">{tx(line)}</p>
          <div className="mt-6 md:mt-8">{custom.ctas ?? <Buttons spec={spec} tx={tx} />}</div>
        </div>
      </div>
    </section>
  )
}

// One spec group as a chapter: a big centred title and its rows as tiles. Light, grey and dark chapters alternate.
function Chapter({ group, tone, tx }: { group: SpecGroup; tone: "plain" | "muted" | "dark"; tx: (v: Bi) => string }) {
  const dark = tone === "dark"
  const n = group.rows.length
  // every grid fills the same max-w-6xl frame, so the chapters share one left edge
  const cols = n === 1 ? "md:grid-cols-1" : n === 2 || n === 4 ? "md:grid-cols-2" : "md:grid-cols-2 lg:grid-cols-3"
  return (
    <section className={`py-20 md:py-28 ${dark ? "bg-black" : tone === "muted" ? "bg-muted" : ""}`}>
      <div className="container px-4 md:px-6 max-w-6xl">
        <h2 className={`mx-auto max-w-3xl text-center text-4xl md:text-6xl font-semibold tracking-tight [text-wrap:balance] mb-12 md:mb-16 ${dark ? "text-white" : "text-foreground"}`}>
          {tx(group.title)}
        </h2>
        <div className={`mx-auto grid grid-cols-1 gap-4 ${cols}`}>
          {group.rows.map(([k, v]) => (
            <article
              key={k.en}
              className={`p-6 md:p-8 ${dark ? "bg-[#1f1f1f] text-white" : "bg-panel"}`}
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


/** The chapter heading of the family: one centred size for every chapter on every product page. */
const H2 = "text-4xl md:text-6xl font-semibold tracking-tight [text-wrap:balance]"
export type StoryTone = "plain" | "muted" | "dark"
const TONE_BG: Record<StoryTone, string> = { plain: "", muted: "bg-muted", dark: "bg-black" }

/**
 * A product's own chapter, in the same frame as the spec chapters: the same padding, width, centred heading size and
 * light, grey and dark tones. `kicker` sits above the heading (a status, "Part of CoreTecx"); `lead` under it.
 */
export function StoryChapter({
  id, title, lead, kicker, tone = "plain", className = "", children,
}: { id?: string; title: ReactNode; lead?: ReactNode; kicker?: ReactNode; tone?: StoryTone; className?: string; children?: ReactNode }) {
  const dark = tone === "dark"
  return (
    <section id={id} className={`py-20 md:py-28 scroll-mt-28 overflow-hidden ${TONE_BG[tone]} ${className}`}>
      <div className="container px-4 md:px-6 max-w-6xl">
        <div className="mx-auto max-w-3xl text-center mb-12 md:mb-16">
          {kicker && <div className={`mb-4 text-sm font-semibold ${dark ? "text-[#b794ff]" : "text-primary"}`}>{kicker}</div>}
          <h2 className={`${H2} ${dark ? "text-white" : "text-foreground"}`}>{title}</h2>
          {lead && <p className={`mt-5 text-lg md:text-xl leading-relaxed [text-wrap:pretty] ${dark ? "text-white/70" : "text-muted-foreground"}`}>{lead}</p>}
        </div>
        {children}
      </div>
    </section>
  )
}

/** A side-by-side table under a spec list (VoiceTecx: Mac and Windows). On phones each row shows both values under their names. */
function CompareTable({ compare, tx }: { compare: SpecCompare; tx: (v: Bi) => string }) {
  return (
    <div className="mt-8" role="table" aria-label={`${tx(compare.cols[0])} / ${tx(compare.cols[1])}`}>
      <div role="row" className="hidden sm:grid sm:grid-cols-[2fr_1.5fr_1.5fr] sm:gap-x-6 border-b border-border pb-3">
        <span role="columnheader" />
        {compare.cols.map((c) => (
          <span key={c.en} role="columnheader" className="text-[15px] font-semibold text-foreground">{tx(c)}</span>
        ))}
      </div>
      {compare.rows.map(([k, a, b]) => (
        <div key={k.en} role="row" className="grid grid-cols-2 sm:grid-cols-[2fr_1.5fr_1.5fr] gap-x-6 py-4 border-b border-border">
          <span role="rowheader" className="col-span-2 sm:col-span-1 pb-1 sm:pb-0 text-[15px] text-muted-foreground">{tx(k)}</span>
          {[a, b].map((v, j) => (
            <span key={j} role="cell" className="text-[15px] text-foreground min-w-0">
              <span className="sm:hidden block text-xs font-semibold text-muted-foreground">{tx(compare.cols[j])}</span>
              {tx(v)}
            </span>
          ))}
        </div>
      ))}
    </div>
  )
}

/**
 * A reference list in the family's two-column frame: the title on the left, hairline rows on the right. Used for the
 * questions (VoiceTecx, VoiceTecx Enterprise) and for a product's own list (Enterprise: staff per server).
 */
export function StoryList({
  id, title, lead, rows, note, children,
}: { id?: string; title: ReactNode; lead?: ReactNode; rows?: [ReactNode, ReactNode][]; note?: ReactNode; children?: ReactNode }) {
  return (
    <section id={id} className="py-20 md:py-24 scroll-mt-28">
      <div className="container px-4 md:px-6 max-w-6xl grid grid-cols-1 md:grid-cols-[5fr_7fr] gap-6 md:gap-14">
        <div>
          <h2 className="text-2xl font-semibold text-foreground">{title}</h2>
          {lead && <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground [text-wrap:pretty]">{lead}</p>}
        </div>
        <div className="min-w-0">
          {rows && (
            <dl className="grid grid-cols-1 sm:grid-cols-[2fr_3fr] sm:gap-x-6 border-b border-border">
              {rows.map(([k, v], i) => (
                <div key={i} className="contents">
                  <dt className="pt-4 sm:py-4 text-[15px] text-muted-foreground border-t border-border">{k}</dt>
                  <dd className="pb-4 sm:py-4 text-[15px] text-foreground sm:border-t sm:border-border min-w-0">{v}</dd>
                </div>
              ))}
            </dl>
          )}
          {children}
          {note && <div className="mt-4 text-sm leading-relaxed text-muted-foreground">{note}</div>}
        </div>
      </div>
    </section>
  )
}

/** The questions, as a hairline list that opens one answer at a time. */
export function StoryFaq({ id, title, items, after }: { id?: string; title: ReactNode; items: { q: string; a: ReactNode }[]; after?: ReactNode }) {
  return (
    <StoryList id={id} title={title}>
      <Accordion type="single" collapsible className="border-t border-border">
        {items.map(({ q, a }) => (
          <AccordionItem key={q} value={q} className="border-border">
            <AccordionTrigger className="py-4 text-left text-base font-semibold text-foreground hover:no-underline">{q}</AccordionTrigger>
            <AccordionContent className="text-[15px] text-muted-foreground leading-relaxed">{a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
      {after && <div className="mt-6">{after}</div>}
    </StoryList>
  )
}

// The general specifications: a plain list, always open (as on the VoiceTecx page).
/** The rows of a spec sheet, then Mac and Windows side by side when the product has both. */
export function SpecsTable({ group, tx }: { group: SpecGroup; tx: (v: Bi) => string }) {
  return (
    <div className="min-w-0">
      <SpecsList group={group} tx={tx} />
      {group.compare && <CompareTable compare={group.compare} tx={tx} />}
    </div>
  )
}

function SpecsList({ group, tx }: { group: SpecGroup; tx: (v: Bi) => string }) {
  return (
    <dl className="grid grid-cols-1 sm:grid-cols-[2fr_3fr] sm:gap-x-6 border-b border-border">
      {group.rows.map(([k, v]) => (
        <div key={k.en} className="contents">
          <dt className="pt-4 sm:py-4 text-[15px] text-muted-foreground border-t border-border">{tx(k)}</dt>
          <dd className="pb-4 sm:py-4 text-[15px] text-foreground sm:border-t sm:border-border min-w-0">{tx(v)}</dd>
        </div>
      ))}
    </dl>
  )
}

function Specs({ group, title, tx }: { group: SpecGroup; title: string; tx: (v: Bi) => string }) {
  return (
    <section id="specs" className="py-20 md:py-24 scroll-mt-28">
      <div className="container px-4 md:px-6 max-w-6xl grid grid-cols-1 md:grid-cols-[5fr_7fr] gap-6 md:gap-14">
        <h2 className="text-2xl font-semibold text-foreground">{title}</h2>
        <SpecsTable group={group} tx={tx} />
        {group.note && <p className="md:col-start-2 text-sm text-muted-foreground">{tx(group.note)}</p>}
      </div>
    </section>
  )
}

export type StoryClosing = {
  /** A picture above the name (VoiceTecx: its face). */
  art?: ReactNode
  /** The band's heading for screen readers, when it is more than the name ("Start VoiceTecx"). */
  heading?: string
  /** The buttons, in place of the first two of spec.ctas. */
  ctas?: ReactNode
}

function Closing({ spec, tx, custom }: { spec: ProductSpec; tx: (v: Bi) => string; custom?: StoryClosing }) {
  if (custom) return <CustomClosing spec={spec} tx={tx} custom={custom} />
  return (
    <section className="py-20 md:py-28 bg-muted">
      <div className="container px-4 md:px-6 max-w-3xl flex flex-col items-center text-center">
        <p className="text-5xl md:text-7xl">
          <ProductWordmark name={spec.name} className="block h-[0.78em] w-auto max-w-full text-foreground" />
        </p>
        <p className="mt-5 text-lg md:text-xl text-muted-foreground [text-wrap:pretty]">{tx(spec.summary)}</p>
        <div className="mt-8 flex justify-center">
          <Buttons spec={spec} tx={tx} />
        </div>
      </div>
    </section>
  )
}

// The same band, with a product's own picture, heading and buttons.
function CustomClosing({ spec, tx, custom }: { spec: ProductSpec; tx: (v: Bi) => string; custom: StoryClosing }) {
  return (
    <section className="py-20 md:py-28 bg-muted">
      <div className="container px-4 md:px-6 max-w-3xl flex flex-col items-center text-center">
        {custom.art && <div className="mb-8">{custom.art}</div>}
        <h2 className="text-5xl md:text-7xl text-foreground">
          <Wordmark spec={spec} className="block h-[0.78em] w-auto max-w-full text-foreground" />
          <span className="sr-only">{custom.heading ?? fullName(spec)}</span>
        </h2>
        <p className="mt-5 text-lg md:text-xl text-muted-foreground [text-wrap:pretty]">{tx(spec.summary)}</p>
        <div className="mt-8 flex justify-center">{custom.ctas ?? <Buttons spec={spec} tx={tx} />}</div>
      </div>
    </section>
  )
}

export function ProductStoryPage({
  spec, hero, chapters, afterSpecs, closing, brief,
}: {
  spec: ProductSpec
  hero?: StoryHero
  /** The product's own chapters, after the hero and before the spec chapters (StoryChapter keeps them in the family). */
  chapters?: ReactNode
  /** After the specifications, before the closing band: pricing, questions. */
  afterSpecs?: ReactNode
  closing?: StoryClosing
  /** Only the hero and the product's own chapters: the specifications live on their own page (VoiceTecx). */
  brief?: boolean
}) {
  const { language } = useLanguage()
  const lang = language === "zh" ? "zh" : "en"
  const tx = (v: Bi) => v[lang]
  const [general, ...rest] = spec.groups
  const tones = ["muted", "plain", "dark"] as const
  return (
    <>
      <Hero spec={spec} tx={tx} custom={hero} />
      {chapters}
      {!brief && (<>
      {rest.map((g, i) => (
        <Chapter key={g.title.en} group={g} tone={tones[i % tones.length]} tx={tx} />
      ))}
      {general && <Specs group={general} title={lang === "zh" ? "規格" : "Specifications"} tx={tx} />}
      {afterSpecs}
      <Closing spec={spec} tx={tx} custom={closing} />
      </>)}
    </>
  )
}
