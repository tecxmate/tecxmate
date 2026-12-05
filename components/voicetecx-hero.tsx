"use client"

import { useLanguage } from "@/components/language-provider"
import { ProductWordmark } from "@/components/brand/product-wordmark"
import { VoiceTecxHeroArt } from "@/components/voicetecx-hero-art"
import { VOICETECX_WIN_ZIP, type Bi, type ProductSpec } from "@/lib/product-specs"

/**
 * The VoiceTecx page in the Apple style (Niko, 2026-11-29): one menu bar only (the site's), then the hero: the
 * dictation scene beside the name, the tagline and two buttons; nothing else (Niko, 2026-11-29: fewer levels of text).
 */
export function VoiceTecxHero({ spec }: { spec: ProductSpec }) {
  const { language } = useLanguage()
  const tx = (v: Bi) => v[language === "zh" ? "zh" : "en"]
  const ctas = spec.ctas.slice(0, 2)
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
            <ProductWordmark name="VoiceTecx" className="mx-auto md:mx-0 block h-[0.78em] w-auto max-w-full text-foreground" />
            <span className="sr-only">VoiceTecx{spec.tagline ? ` – ${tx(spec.tagline)}` : ""}</span>
          </h1>
          {spec.tagline && <p className="mt-4 text-2xl lg:text-3xl font-semibold tracking-tight text-foreground [text-wrap:balance]">{tx(spec.tagline)}</p>}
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
          <WindowsPreview className="mt-4 md:text-left" />
        </div>
      </div>
    </section>
  )
}

/** The Windows early preview: a quiet link under the Mac buttons, with what it needs (Niko, 2026-12-05). */
export function WindowsPreview({ className = "" }: { className?: string }) {
  const { t } = useLanguage()
  return (
    <p className={`text-sm text-muted-foreground ${className}`}>
      <a href={VOICETECX_WIN_ZIP} className="font-semibold text-foreground underline underline-offset-4 decoration-foreground/30 hover:decoration-foreground">
        {t("vt_win_link")}
      </a>
      <span className="block mt-1 [text-wrap:balance]">{t("vt_win_note")}</span>
    </p>
  )
}
