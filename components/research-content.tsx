"use client"

import Image from "next/image"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { monthLabel, publicStudies } from "@/lib/research"

/**
 * The /research index: the models our products are built on, one large card each, with the picture of the model's
 * announcement (Niko, 2026-12-28: research "has to be at much higher stake"; "so far there should be only one").
 */
export function ResearchContent() {
  const { t, language } = useLanguage()
  const lang = language === "zh" ? "zh" : "en"
  return (
    <section className="pt-24 pb-20 md:pt-28 md:pb-28">
      <div className="container px-4 md:px-6 max-w-6xl">
        {/* The bar already says Research (Niko, 2026-12-23): the page title stays for screen readers and search only. */}
        <h1 className="sr-only">{t("rs_title")}</h1>
        <ul className="space-y-10 max-sm:-mx-4">
          {publicStudies().map((s) => (
            <li key={s.id}>
              <Link
                href={`/research/${s.id}`}
                className="group block overflow-hidden bg-panel transition-opacity duration-150 [-webkit-tap-highlight-color:transparent] active:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8c52ff]"
              >
                {s.cover && (
                  <div className="relative aspect-video md:aspect-[21/9]">
                    <Image src={s.cover} alt="" fill priority sizes="(max-width: 1152px) 100vw, 1104px" className="object-cover" />
                  </div>
                )}
                <div className="p-6 max-sm:px-4 md:p-10">
                  <p className="text-sm text-muted-foreground">{monthLabel(s.month, lang, "long")}</p>
                  <h2 className="mt-3 text-2xl font-semibold leading-tight tracking-tight decoration-2 underline-offset-4 group-hover:underline md:text-4xl [text-wrap:balance]">{s.title[lang].split(/(?<=[：:] ?)(?=\S)/).map((part) => <span key={part} className="inline-block whitespace-pre-wrap">{part}</span>)}</h2>
                  <p className="mt-4 max-w-3xl text-lg leading-relaxed text-muted-foreground">{s.abstract[lang]}</p>
                  <span className="mt-6 inline-flex items-center gap-1 font-medium text-primary">
                    {t("news_read_more")}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
