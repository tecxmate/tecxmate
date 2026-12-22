"use client"

import Link from "next/link"
import { useState, type FormEvent } from "react"
import { Check, Loader2, Minus } from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { VOICETECX_WIN_ZIP } from "@/lib/product-specs"

type T = ReturnType<typeof useLanguage>["t"]
type Key = Parameters<T>[0]

/**
 * SkyTecx pricing for a launch without payment (launch shape A, tecxmate/voicetecx docs/launch/LAUNCH-PLAN.md §8,
 * 2026-12-22). Everything is free and unlimited during launch. The Free/Premium split is shown as "planned, when Premium
 * opens", with no limit numbers (not final) and no buy button until payment is live. The planned price follows
 * business/PRICES.md and is always shown in full: NT$124 a month billed yearly (NT$1,490), or NT$149 monthly (公平交易法).
 * Never "free forever": "Free during launch. We tell you 30 days before Premium opens, and a free plan stays."
 */
type Cell = Key | true | false
const PLAN: { row: Key; free: Cell; premium: Cell }[] = [
  { row: "skp_r_typing", free: "skp_v_limit", premium: "skp_v_unlimited" },
  { row: "skp_r_files", free: "skp_v_short", premium: "skp_v_anylength" },
  { row: "skp_r_sky", free: true, premium: true },
  { row: "skp_r_shelf", free: "skp_v_basic", premium: "skp_v_full" },
  { row: "skp_r_words", free: false, premium: true },
  { row: "skp_r_devices", free: "skp_v_one", premium: "skp_v_two" },
]

function CellView({ v, t }: { v: Cell; t: T }) {
  if (v === true) return <Check className="h-4 w-4 text-primary" strokeWidth={2.5} aria-label={t("skp_yes")} />
  if (v === false) return <Minus className="h-4 w-4 text-muted-foreground" aria-label={t("skp_no")} />
  return <span>{t(v)}</span>
}

/** One email box: "Tell me when Premium opens". It uses the founder-list sign-up that already exists. */
function NotifyBox() {
  const { t, language } = useLanguage()
  const [state, setState] = useState<"idle" | "sending" | "done">("idle")
  const [error, setError] = useState<string>()

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    setState("sending")
    setError(undefined)
    try {
      const res = await fetch("/api/voicetecx/early-bird", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.get("email"),
          language: language === "zh" ? "zh" : "en",
          consent: form.get("consent") === "on",
          website: form.get("website") || undefined,
        }),
      })
      if (res.ok) return setState("done")
      setError(res.status === 429 ? t("vt_eb_err_rate") : res.status === 400 ? t("vt_eb_err_form") : t("vt_eb_err"))
    } catch {
      setError(t("vt_eb_err"))
    }
    setState("idle")
  }

  return (
    <div id="notify" className="scroll-mt-28 rounded-3xl bg-[#16151c] p-6 md:p-8 text-white">
      <p className="text-sm font-semibold uppercase tracking-wider text-primary">{t("skp_notify_kicker")}</p>
      <h2 className="mt-2 text-2xl md:text-3xl font-semibold tracking-tight text-white">{t("skp_notify_t")}</h2>
      <p className="mt-2 max-w-2xl text-white/80">{t("skp_notify_d")}</p>
      {state === "done" ? (
        <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold">
          <Check className="h-4 w-4 text-primary" strokeWidth={2.5} aria-hidden="true" />
          {t("skp_notify_done")}
        </p>
      ) : (
        <form onSubmit={onSubmit} className="mt-6 max-w-xl">
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <label className="sr-only" htmlFor="notify-email">{t("vt_eb_email")}</label>
            <input
              id="notify-email" name="email" type="email" required autoComplete="email" placeholder={t("skp_notify_ph")}
              className="min-w-0 flex-1 rounded-full border border-white/20 bg-white/5 px-5 py-3 text-sm text-white placeholder:text-white/50 outline-none focus:border-primary"
            />
            <button
              type="submit" disabled={state === "sending"}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white hover:bg-[#6b3fcc] disabled:opacity-60 transition-colors"
            >
              {state === "sending" && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              {t("skp_notify_btn")}
            </button>
          </div>
          {/* Honeypot: hidden from people, filled by bots. */}
          <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
          <label className="mt-3 flex items-start gap-2 text-sm text-white/70">
            <input type="checkbox" name="consent" required className="mt-1 accent-[#8c52ff]" />
            <span>
              {t("skp_notify_consent")}{" "}
              <Link href="/products/skytecx/privacy" className="underline underline-offset-2 hover:text-white">{t("vt_eb_privacy")}</Link>
            </span>
          </label>
          {error && <p className="mt-2 text-sm text-red-300" role="alert">{error}</p>}
        </form>
      )}
    </div>
  )
}

export function VoiceTecxPricingPage() {
  const { t } = useLanguage()
  return (
    <section className="pt-28 pb-16 md:pt-32 md:pb-24">
      <div className="container px-4 md:px-6 max-w-5xl">
        <p className="text-sm font-semibold uppercase tracking-wider text-primary mb-3">
          <Link href="/products/skytecx" className="hover:underline">SkyTecx</Link>
        </p>
        <h1 className="text-4xl md:text-6xl font-semibold tracking-tight text-foreground mb-4">{t("skp_title")}</h1>
        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl">{t("skp_lead")}</p>
        <div className="mt-7 flex flex-wrap gap-2.5">
          <a href="/products/skytecx/download" className="whitespace-nowrap rounded-full bg-primary px-6 py-3 font-semibold text-white hover:bg-[#6b3fcc] transition-colors">
            {t("skp_dl_mac")}
          </a>
          <a href={VOICETECX_WIN_ZIP} className="whitespace-nowrap rounded-full border border-foreground/30 px-6 py-3 font-semibold text-foreground hover:border-foreground transition-colors">
            {t("skp_dl_win")}
          </a>
        </div>
        <p className="mt-3 text-sm text-muted-foreground">{t("skp_dl_note")}</p>

        <div className="mt-12">
          <NotifyBox />
        </div>

        {/* The planned split: shown as a plan, not an offer (no buy button, no limit numbers). */}
        <div className="mt-16">
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-foreground">{t("skp_plan_t")}</h2>
          <p className="mt-2 text-muted-foreground max-w-2xl">{t("skp_plan_d")}</p>
          <div className="mt-6 rounded-3xl border border-border bg-card">
            <table className="w-full table-fixed text-left text-sm md:text-[15px]">
              <thead>
                <tr className="border-b border-border">
                  <th className="p-3 md:p-5 font-medium text-muted-foreground w-[34%] md:w-[40%]"><span className="sr-only">{t("skp_feature")}</span></th>
                  <th className="p-3 md:p-5 align-top">
                    <span className="block text-lg font-semibold text-foreground">{t("vtp_free")}</span>
                    <span className="block text-sm text-muted-foreground tabular-nums">NT$0</span>
                  </th>
                  <th className="p-3 md:p-5 align-top">
                    <span className="block text-lg font-semibold text-foreground">Premium</span>
                    {/* The planned price, in full: 「年繳」, NT$1,490 and the monthly price together. */}
                    <span className="block text-xs md:text-sm text-muted-foreground tabular-nums">{t("skp_price_planned")}</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {PLAN.map((r, i) => (
                  <tr key={r.row} className={i ? "border-t border-border" : ""}>
                    <th scope="row" className="p-3 md:p-5 font-normal text-muted-foreground">{t(r.row)}</th>
                    <td className="p-3 md:p-5 text-foreground"><CellView v={r.free} t={t} /></td>
                    <td className="p-3 md:p-5 text-foreground"><CellView v={r.premium} t={t} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">{t("skp_plan_note")}</p>
        </div>

        <div className="mt-12 rounded-3xl border border-border p-6 md:p-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-lg font-semibold text-foreground">{t("skp_office_t")}</p>
            <p className="mt-1 text-muted-foreground">{t("vtp_enterprise_d")}</p>
          </div>
          <Link href="/products/voicetecx/enterprise" className="shrink-0 whitespace-nowrap rounded-full border border-foreground px-6 py-3 text-center text-sm font-semibold text-foreground hover:bg-foreground hover:text-background transition-colors">
            {t("vtp_cta_enterprise")}
          </Link>
        </div>
      </div>
    </section>
  )
}
