"use client"

import Link from "next/link"
import { useState, type FormEvent } from "react"
import { Check, Loader2 } from "lucide-react"
import { useLanguage } from "@/components/language-provider"

type T = ReturnType<typeof useLanguage>["t"]
type Key = Parameters<T>[0]

/**
 * SkyTecx pricing for a launch without payment (launch shape A, tecxmate/voicetecx docs/launch/LAUNCH-PLAN.md §8,
 * 2026-12-22): free during launch; the planned price in one line; no buy button until payment is live. Never "free
 * forever": "Free during launch. We tell you 30 days before Premium opens, and a free plan stays."
 */
/** One email box: the Premium waitlist (Niko, 2026-12-22). Kept in the licence database once it is deployed. */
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

/**
 * The pricing section on the SkyTecx page itself (Niko, 2026-12-22: "so complex, simplify it and show it on the normal
 * page"): free during launch, the planned price in one line, and the email box. No table, no separate page.
 */
export function SkyTecxPricing() {
  const { t } = useLanguage()
  return (
    <section id="pricing" className="scroll-mt-24 py-14 md:py-24">
      <div className="container px-4 md:px-6 max-w-3xl">
        <h2 className="text-3xl md:text-5xl font-semibold tracking-tight text-foreground">{t("skp_title")}</h2>
        <p className="mt-4 text-lg text-muted-foreground">{t("skp_lead")}</p>
        {/* The planned price, in full: 「年繳」, NT$1,490 and the monthly price together (公平交易法). */}
        <p className="mt-3 text-sm text-muted-foreground">{t("skp_price_line")}</p>
        <div className="mt-8">
          <NotifyBox />
        </div>
        {/* For people who use up the 300 minutes before Premium opens (Niko, 2026-12-23). */}
        <p className="mt-5 text-base text-muted-foreground">
          {t("skp_line_q")}{" "}
          <a href="https://lin.ee/PHAOtCo" target="_blank" rel="noopener noreferrer" className="inline-block py-2 font-semibold text-primary hover:underline">{t("skp_line_a")}</a>
        </p>
      </div>
    </section>
  )
}
