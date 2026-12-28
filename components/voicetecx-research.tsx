"use client"

import Link from "@/components/local-link"
import { ArrowRight } from "lucide-react"
import { useLanguage } from "@/components/language-provider"

type T = ReturnType<typeof useLanguage>["t"]
type Key = Parameters<T>[0]

/** The top of the VoiceTecx research page (Niko, 2026-12-20: "voicetecx as research and skytecx as product, seperate them"). */
export function VoiceTecxResearchHeader() {
  const { t } = useLanguage()
  return (
    <section className="pt-28 pb-12 md:pt-36 md:pb-16">
      <div className="container px-4 md:px-6 max-w-3xl text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-primary">{t("vr_kicker")}</p>
        <h1 className="mt-4 text-5xl md:text-7xl font-semibold tracking-tight text-foreground">VoiceTecx</h1>
        <p className="mt-6 text-lg md:text-xl text-muted-foreground">{t("vr_lead")}</p>
        <ul className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4 text-left">
          {(["vr_p1", "vr_p2", "vr_p3"] as Key[]).map((k) => (
            <li key={k} className="bg-panel p-5 text-sm text-muted-foreground">{t(k)}</li>
          ))}
        </ul>
        <Link href="/research/voicetecx-zh-tw" className="mt-8 inline-flex items-center gap-1.5 text-base font-semibold text-primary hover:underline">
          {t("vr_paper")}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  )
}

/** A link between the two pages: from the research to the app, or from the app to the research. */
export function VoiceTecxCrossLink({ to }: { to: "product" | "research" }) {
  const { t } = useLanguage()
  const [title, body, cta, href]: [Key, Key, Key, string] =
    to === "product"
      ? ["vr_app_t", "vr_app_b", "vr_app_cta", "/products/voicetecx"]
      : ["vt_rs_t", "vt_rs_b", "vt_rs_cta", "/research/voicetecx"]
  return (
    <section className="py-16 md:py-20 bg-muted">
      <div className="container px-4 md:px-6 max-w-3xl text-center">
        <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-foreground">{t(title)}</h2>
        <p className="mt-4 text-lg text-muted-foreground">{t(body)}</p>
        <Link href={href} className="mt-6 inline-flex items-center gap-1.5 text-base font-semibold text-primary hover:underline">
          {t(cta)}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  )
}
