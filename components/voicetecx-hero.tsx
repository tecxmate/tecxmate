"use client"

import { Fragment, useEffect, useState } from "react"
import { useLanguage } from "@/components/language-provider"
import { ProductWordmark } from "@/components/brand/product-wordmark"
import { VoiceTecxHeroArt } from "@/components/voicetecx-hero-art"
import { pillButton } from "@/components/ui/pill-button"
import { VOICETECX_WIN_ZIP, type Bi, type ProductSpec } from "@/lib/product-specs"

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

/**
 * SkyTecx's calls to action, in the hero and the closing band: one Download button and the waitlist, then the other
 * ways in as small text links. `ctas` is spec.ctas: the first two are buttons, the rest links.
 */
export function SkyTecxCtas({ ctas, className = "", rowClassName = "justify-center" }: { ctas: ProductSpec["ctas"]; className?: string; rowClassName?: string }) {
  const { language } = useLanguage()
  const tx = (v: Bi) => v[language === "zh" ? "zh" : "en"]
  // Download gives the file for this computer, as the top bar's button does.
  const [onWindows, setOnWindows] = useState(false)
  useEffect(() => setOnWindows(/Windows/i.test(navigator.userAgent)), [])
  return (
    <div className={`flex flex-col gap-3 ${className}`}>
      <div className={`flex flex-wrap gap-2 sm:gap-2.5 ${rowClassName}`}>
        {ctas.slice(0, 2).map((c) => (
          <a key={c.href} href={c.primary && onWindows ? VOICETECX_WIN_ZIP : c.href} className={pillButton(!!c.primary)}>
            {tx(c.label)}
          </a>
        ))}
      </div>
      <p className="text-sm text-muted-foreground">
        {ctas.slice(2).map((c, i) => (
          <Fragment key={c.href}>
            {i > 0 && <span aria-hidden="true"> · </span>}
            <a href={c.href} className="inline-block py-1 underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8c52ff]">
              {tx(c.label)}
            </a>
          </Fragment>
        ))}
      </p>
    </div>
  )
}

export function VoiceTecxHero({ spec }: { spec: ProductSpec }) {
  const { language, t } = useLanguage()
  const tx = (v: Bi) => v[language === "zh" ? "zh" : "en"]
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
          <SkyTecxCtas ctas={spec.ctas} className="mt-7 items-center md:items-start" rowClassName="justify-center md:justify-start" />
        </div>
      </div>
    </section>
  )
}

