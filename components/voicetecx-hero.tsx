"use client"

import { Fragment } from "react"
import { useLanguage } from "@/components/language-provider"
import { ProductWordmark } from "@/components/brand/product-wordmark"
import { VoiceTecxHeroArt } from "@/components/voicetecx-hero-art"
import type { Bi, ProductSpec } from "@/lib/product-specs"

/**
 * The VoiceTecx page in the Apple style (Niko, 2026-11-29): one menu bar only (the site's), then the hero: the
 * dictation scene beside the name, the tagline and two buttons; nothing else (Niko, 2026-11-29: fewer levels of text).
 */
/**
 * A line set as its phrases, so it breaks after a comma or a full stop and not inside one
 * ("Your / AI talks back", "Meetings, in / Chinese and English"). A phrase longer than the line still wraps.
 */
export function phrases(text: string) {
  return text
    .replace(/([,.;]\s+|[，。；])/g, "$1\n")
    .split("\n")
    .filter(Boolean)
    .map((part, i) => (
      <Fragment key={i}>
        <span className="inline-block">{part.trimEnd()}</span>
        {part.endsWith(" ") ? " " : null}
      </Fragment>
    ))
}

export function VoiceTecxHero({ spec }: { spec: ProductSpec }) {
  const { language, t } = useLanguage()
  const tx = (v: Bi) => v[language === "zh" ? "zh" : "en"]
  // Mac, Windows and the founder offer (Niko, 2026-12-05)
  const ctas = spec.ctas.slice(0, 3)
  return (
    <section id="top" className="scroll-mt-28 pt-4 md:pt-16 pb-16 md:pb-24 overflow-hidden">
      {/* Side by side on wider screens, the scene on the left so it is seen without scrolling (Niko, 2026-11-29);
          on phones the scene comes first too, so it is seen at once (Niko, 2026-11-29). */}
      <div className="container px-4 md:px-6 max-w-6xl grid grid-cols-1 md:grid-cols-[7fr_5fr] gap-6 md:gap-12 items-center">
        <div className="min-w-0">
          <VoiceTecxHeroArt />
        </div>
        <div className="text-center md:text-left">
          <h1 className="text-6xl lg:text-7xl">
            <ProductWordmark name="SkyTecx" className="mx-auto md:mx-0 block h-[0.78em] w-auto max-w-full text-foreground" />
            <span className="sr-only">SkyTecx{spec.tagline ? ` – ${tx(spec.tagline)}` : ""}</span>
          </h1>
          {spec.tagline && <p className="mt-4 text-2xl lg:text-3xl font-semibold tracking-tight text-foreground [text-wrap:balance]">{tx(spec.tagline)}</p>}
          {/* Under "A brand new Human-AI interface": what it does, in one line (Niko, 2026-12-22: talk back works now). */}
          <p className="mt-3 text-base lg:text-lg text-muted-foreground [text-wrap:pretty]">{phrases(t("vt_with"))}</p>
          <div className="mt-7 flex flex-wrap justify-center md:justify-start gap-2.5">
            {ctas.map((c) => (
              <a
                key={c.href}
                href={c.href}
                className={
                  c.primary
                    ? "whitespace-nowrap rounded-full px-6 py-3 font-semibold bg-primary text-white hover:bg-[#6b3fcc] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8c52ff]"
                    : "whitespace-nowrap rounded-full px-6 py-3 font-semibold border border-foreground/30 text-foreground hover:border-foreground transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8c52ff]"
                }
              >
                {tx(c.label)}
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

