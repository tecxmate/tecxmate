"use client"

import { pageButton } from "@/components/ui/page-button"
import Link from "@/components/local-link"
import { useState, type FormEvent } from "react"
import { Check, Loader2 } from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { StoryChapter } from "@/components/product-story-page"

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
    // A card of tecxmate/design BRAND.md: 24 between the edge and the content and between its parts, 8 inside a part.
    <div id="notify" className="scroll-mt-28 bg-panel p-6 text-foreground">
      <h3 className="text-2xl font-semibold tracking-tight text-foreground">{t("skp_notify_t")}</h3>
      <p className="mt-2 text-base leading-6 text-muted-foreground">{t("skp_notify_d")}</p>
      {state === "done" ? (
        <p className="mt-6 inline-flex items-center gap-2 rounded-[10px] bg-background px-4 py-2 text-sm font-semibold">
          <Check className="h-4 w-4 text-primary" strokeWidth={2.5} aria-hidden="true" />
          {t("skp_notify_done")}
        </p>
      ) : (
        <form onSubmit={onSubmit} className="mt-6">
          <label className="block text-sm font-semibold" htmlFor="notify-email">{t("vt_eb_email")}</label>
          <div className="mt-2 flex flex-col gap-3 sm:flex-row">
            <input
              id="notify-email" name="email" type="email" required autoComplete="email" placeholder={t("skp_notify_ph")}
              className="h-12 w-full min-w-0 rounded-[12px] border border-[#b4b4b9] bg-card px-4 text-base text-foreground outline-none placeholder:text-muted-foreground focus:border-2 focus:border-[#8c52ff] focus:px-[15px] dark:border-[#58585d] sm:flex-1"
            />
            <button
              type="submit" disabled={state === "sending"}
              className={`${pageButton(true)} shrink-0`}
            >
              {state === "sending" && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              {t("skp_notify_btn")}
            </button>
          </div>
          {/* Honeypot: hidden from people, filled by bots. */}
          <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
          <label className="mt-4 flex min-h-11 cursor-pointer sm:min-h-0 items-start gap-3 text-sm text-muted-foreground">
            <input type="checkbox" name="consent" required className="h-6 w-6 shrink-0 rounded-[6px] accent-[#8c52ff]" />
            <span className="pt-0.5">
              {t("skp_notify_consent")}{" "}
              <Link href="/products/skytecx/privacy" className="underline underline-offset-2 hover:text-foreground">{t("vt_eb_privacy")}</Link>
            </span>
          </label>
          {error && <p className="mt-4 text-sm text-[#d70015] dark:text-[#ff6961]" role="alert">{error}</p>}
        </form>
      )}
    </div>
  )
}

/**
 * The pricing section on the SkyTecx page itself (Niko, 2026-12-22: "so complex, simplify it and show it on the normal
 * page"; 2026-12-27: "less text and more uniform padding"): what is free, the email box, the planned price in one line.
 */
export function SkyTecxPricing() {
  const { t } = useLanguage()
  return (
    // The family's chapter (Niko, 2026-12-23), centred, with the same heading size as the other chapters.
    <StoryChapter id="pricing" tone="muted" title={t("skp_title")} lead={t("skp_lead")}>
      <div className="mx-auto max-w-xl">
        <NotifyBox />
        {/* No amount until Niko announces it (2026-12-27). When there is one, show the yearly and monthly price together (公平交易法). */}
        <p className="mt-6 text-center text-sm text-muted-foreground [text-wrap:balance]">{t("skp_price_line")}</p>
      </div>
    </StoryChapter>
  )
}
