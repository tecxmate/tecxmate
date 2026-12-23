"use client"

import { localPath } from "@/lib/local-path"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/components/language-provider"
import type { BlockButton, PageBlock } from "@/lib/page-blocks"
import type { Bi } from "@/lib/product-specs"

function useBi() {
  const { language } = useLanguage()
  return (v?: Bi) => (v ? (language === "zh" ? v.zh || v.en : v.en || v.zh) : "")
}

const external = (href: string) => (/^https?:/.test(href) ? { target: "_blank", rel: "noopener noreferrer" } : {})

/** The closing band: a heading, one line and buttons on black. */
export function CtaBlock({ block }: { block: Extract<PageBlock, { type: "cta" }> }) {
  const tx = useBi()
  const { language } = useLanguage()
  return (
    <section id="cta" className="bg-gray-950 py-24 md:py-32">
      <div className="container px-4 md:px-6 max-w-4xl text-center">
        <h2 className="text-4xl font-semibold md:text-5xl lg:text-6xl tracking-tight text-white mb-6">{tx(block.title)}</h2>
        <p className="text-lg md:text-xl text-gray-300 mb-10 max-w-2xl mx-auto">{tx(block.body)}</p>
        <div className="flex flex-wrap justify-center gap-3">
          {(block.buttons ?? []).map((b: BlockButton, i) => (
            <Button
              key={i}
              size="lg"
              variant={b.primary ? "default" : "outline"}
              className={
                b.primary
                  ? "bg-primary hover:bg-primary/90 text-white text-base px-8 py-6 rounded-full shadow-lg whitespace-nowrap"
                  : "text-base px-8 py-6 rounded-full bg-transparent text-white border-white/40 hover:bg-white/10 hover:text-white whitespace-nowrap"
              }
              asChild
            >
              <a href={localPath(b.href, language)} {...external(b.href)}>{tx(b.label)}</a>
            </Button>
          ))}
        </div>
      </div>
    </section>
  )
}

/** A heading with text, and optionally a picture and buttons. Blank lines in the text start new paragraphs. */
export function TextBlock({ block }: { block: Extract<PageBlock, { type: "text" }> }) {
  const tx = useBi()
  const { language } = useLanguage()
  const paragraphs = tx(block.body).split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)
  return (
    <section className="bg-background py-20 md:py-24">
      <div className={`container px-4 md:px-6 max-w-7xl ${block.image ? "grid gap-10 md:grid-cols-2 md:items-center" : ""}`}>
        <div className={block.image ? "" : "max-w-3xl"}>
          <h2 className="text-3xl font-semibold md:text-4xl tracking-tight text-foreground mb-6">{tx(block.title)}</h2>
          {paragraphs.map((p, i) => (
            <p key={i} className="text-lg leading-relaxed text-muted-foreground mb-4 whitespace-pre-line">{p}</p>
          ))}
          {!!block.buttons?.length && (
            <div className="mt-8 flex flex-wrap gap-3">
              {block.buttons.map((b, i) => (
                <Button key={i} size="lg" variant={b.primary ? "default" : "outline"} className="rounded-full px-8 whitespace-nowrap" asChild>
                  <a href={localPath(b.href, language)} {...external(b.href)}>{tx(b.label)}</a>
                </Button>
              ))}
            </div>
          )}
        </div>
        {block.image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={block.image} alt={tx(block.imageAlt)} loading="lazy" className="w-full rounded-2xl" />
        )}
      </div>
    </section>
  )
}
