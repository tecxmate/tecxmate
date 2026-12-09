"use client"

import Link from "next/link"
import { Check } from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { VOICETECX_DMG } from "@/lib/product-specs"

type T = ReturnType<typeof useLanguage>["t"]
type Key = Parameters<T>[0]

/**
 * VoiceTecx pricing. The one price list is tecxmate/voicetecx business/PRICES.md (Niko, 2026-11-29); it wins over this file.
 * Personal NT$149 a month or NT$1,490 a year; the smaller number is the big one (Niko, 2026-11-29); Team from business/2026-11-29-SUBSCRIPTION.md; Enterprise
 * on request. Founder offer (Niko, 2026-11-29, decided; voicetecx NOTES-FOR-CLOUD "prices are final"): NT$99 a month
 * for as long as they stay subscribed, the first 200 people, in the first 3 months after launch. Buying opens when the Paddle account is approved, so the buttons say "Coming soon".
 */
type Plan = {
  name: Key
  price: string
  per: Key
  sub?: Key
  lead: Key
  features: Key[]
  cta: { label: Key; href?: string }
  best?: boolean
  /** A second price, in normal text under `sub` (Personal: the monthly option). */
  alt?: Key
}

const PLANS: Plan[] = [
  {
    name: "vtp_free", price: "NT$0", per: "vtp_free_per", lead: "vtp_free_d",
    features: ["vtp_f_dictate", "vtp_f_lang", "vtp_f_offline"],
    cta: { label: "vtp_cta_download", href: VOICETECX_DMG },
  },
  {
    // Yearly first, shown per month (Niko, 2026-12-07; voicetecx business/PRICING-2026-12-07.md). Display only: the
    // checkout prices stay NT$1,490 a year and NT$149 a month. 「年繳」, NT$1,490 and the monthly price are always
    // shown in full beside it, never in small print (公平交易法).
    name: "vtp_personal", price: "NT$124", per: "vtp_month_yearly", sub: "vtp_personal_year", alt: "vtp_personal_monthly", lead: "vtp_personal_d",
    features: ["vtp_f_nolimit", "vtp_f_files", "vtp_f_modes", "vtp_f_words", "vtp_f_macs", "vtp_f_updates", "vtp_f_cancel"],
    cta: { label: "vtp_cta_soon" }, best: true,
  },
  {
    name: "vtp_team", price: "NT$149", per: "vtp_seat_month", sub: "vtp_team_min", lead: "vtp_team_d",
    features: ["vtp_f_all_personal", "vtp_f_shared", "vtp_f_admin", "vtp_f_onebill"],
    cta: { label: "vtp_cta_soon" },
  },
  {
    name: "vtp_enterprise", price: "", per: "vtp_contact", lead: "vtp_enterprise_d",
    features: ["vtp_f_server", "vtp_f_coretecx", "vtp_f_pilot"],
    cta: { label: "vtp_cta_enterprise", href: "/products/voicetecx/enterprise" },
  },
]

export function VoiceTecxPricingPage() {
  const { t } = useLanguage()
  return (
    <section className="pt-28 pb-16 md:pt-32 md:pb-24">
      <div className="container px-4 md:px-6 max-w-6xl">
        <p className="text-sm font-semibold uppercase tracking-wider text-primary mb-3">
          <Link href="/products/voicetecx" className="hover:underline">VoiceTecx</Link>
        </p>
        <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-foreground mb-4">{t("vtp_title")}</h1>
        <p className="text-lg text-muted-foreground max-w-2xl mb-10">{t("vtp_lead")}</p>

        {/* The founder offer, first: the smallest number on the page */}
        <div className="mb-8 flex flex-col gap-5 rounded-3xl bg-[#16151c] p-6 md:p-8 text-white md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-primary">{t("vtp_founder")}</p>
            <p className="mt-2">
              <span className="text-5xl font-semibold tracking-tight tabular-nums text-white">NT$99</span>
              <span className="ml-1 text-white/70">{t("vtp_month")}</span>
            </p>
            <p className="mt-1 text-lg font-medium tabular-nums text-white/85">{t("vtp_founder_year")}</p>
            <p className="mt-2 text-white/80">{t("vtp_founder_d")}</p>
            <p className="mt-1 text-sm font-medium text-white">{t("vtp_founder_rule")}</p>
            <p className="mt-1 text-sm text-white/60">{t("vtp_founder_limit")}</p>
          </div>
          <Link href="/products/voicetecx/early-bird" className="shrink-0 rounded-full bg-primary px-6 py-3 text-center text-sm font-semibold text-white hover:bg-[#6b3fcc] transition-colors">
            {t("vt_eb_cta")}
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PLANS.map((p) => (
            <article
              key={p.name}
              className={`relative flex flex-col rounded-3xl bg-card p-6 ${p.best ? "border-2 border-primary shadow-md" : "border border-border"}`}
            >
              {p.best && (
                <span className="absolute -top-3 left-6 rounded-full bg-primary px-2.5 py-0.5 text-xs font-semibold text-white">{t("vtp_best")}</span>
              )}
              <h2 className="text-lg font-semibold text-foreground">{t(p.name)}</h2>
              <p className="mt-3 min-h-[3.25rem] flex flex-wrap items-baseline gap-x-1">
                {p.price && <span className="text-4xl font-semibold tracking-tight text-foreground tabular-nums">{p.price}</span>}
                {/* the unit stays on one line, e.g. ／月（年繳） */}
                <span className={p.price ? "whitespace-nowrap text-sm text-muted-foreground" : "text-2xl font-semibold text-foreground"}>{t(p.per)}</span>
              </p>
              <p className="min-h-[1.25rem] text-sm font-medium text-primary">{p.sub ? t(p.sub) : ""}</p>
              {p.alt && <p className="text-sm text-foreground tabular-nums">{t(p.alt)}</p>}
              <p className="mt-3 text-sm text-muted-foreground">{t(p.lead)}</p>
              <ul className="mt-5 mb-6 space-y-2.5 text-sm text-foreground">
                {p.features.map((f) => (
                  <li key={f} className="flex gap-2">
                    <Check className="h-4 w-4 shrink-0 text-primary mt-0.5" strokeWidth={2.5} aria-hidden="true" />
                    {t(f)}
                  </li>
                ))}
              </ul>
              <div className="mt-auto">
                {p.cta.href ? (
                  <a
                    href={p.cta.href}
                    className={`block rounded-full text-center px-4 py-3 text-sm font-semibold border-[1.5px] transition-colors ${
                      p.best ? "border-primary bg-primary text-white hover:bg-[#6b3fcc]" : "border-foreground text-foreground hover:bg-foreground hover:text-background"
                    }`}
                  >
                    {t(p.cta.label)}
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled
                    className={`block w-full rounded-full px-4 py-3 text-sm font-semibold border-[1.5px] cursor-not-allowed ${
                      p.best ? "border-primary/50 bg-primary/50 text-white" : "border-border text-muted-foreground"
                    }`}
                  >
                    {t(p.cta.label)}
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>

        <div className="mt-10 max-w-3xl space-y-2 text-sm text-muted-foreground">
          <p>{t("vtp_note_tax")}</p>
          <p>{t("vtp_note_paddle")}</p>
          <p>
            {t("vtp_note_refund")}{" "}
            <Link href="/products/voicetecx/refund" className="text-primary hover:underline">{t("vtf_refund")}</Link>
          </p>
        </div>
      </div>
    </section>
  )
}
