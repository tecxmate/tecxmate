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
 * VoiceTecx pricing for a launch without payment (launch shape A, tecxmate/voicetecx docs/launch/LAUNCH-PLAN.md §8,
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
          <div className="mt-2 flex flex-col gap-3 sm:flex-row lg:flex-col">
            <input
              id="notify-email" name="email" type="email" required autoComplete="email" placeholder={t("skp_notify_ph")}
              className="h-12 w-full min-w-0 rounded-[12px] border border-[#b4b4b9] bg-card px-4 text-base text-foreground outline-none placeholder:text-muted-foreground focus:border-2 focus:border-[#8c52ff] focus:px-[15px] dark:border-[#58585d] sm:flex-1 lg:flex-none"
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
              <Link href="/products/voicetecx/privacy" className="underline underline-offset-2 hover:text-foreground">{t("vt_eb_privacy")}</Link>
            </span>
          </label>
          {error && <p className="mt-4 text-sm text-[#d70015] dark:text-[#ff6961]" role="alert">{error}</p>}
        </form>
      )}
    </div>
  )
}

/**
 * What is free and what is in Premium (Niko, 2026-12-27: "a clear table of what is free, what is in premium"), from
 * tecxmate/voicetecx business/PRICES.md: what is free today stays free, Premium adds meetings. This page goes live with the version that has no limit.
 * Not public, so not here: the number of Macs, summaries, trial meetings.
 */
const PLAN: { row: Key; free: Key | boolean; premium: Key | boolean; soon?: Key }[] = [
  { row: "skp_t_typing", free: "skp_t_nolimit", premium: "skp_t_nolimit" },
  { row: "skp_t_files", free: true, premium: true },
  { row: "skp_t_history", free: true, premium: true },
  { row: "skp_t_agents", free: true, premium: true },
  { row: "skp_t_hook", free: false, premium: true, soon: "sky_later" },
  { row: "skp_t_words", free: false, premium: true, soon: "sky_later" },
  { row: "skp_t_meet", free: false, premium: true, soon: "sky_soon" },
  { row: "skp_t_price", free: "skp_t_zero", premium: "skp_t_later" },
]

function PlanTable() {
  const { t } = useLanguage()
  const cell = (v: Key | boolean, strong: boolean) =>
    typeof v === "string" ? <span className={strong ? "font-semibold" : ""}>{t(v)}</span>
    : v ? <><Check className={`mx-auto h-5 w-5 ${strong ? "text-[#6b3fcc] dark:text-[#c7a8ff]" : "text-foreground"}`} strokeWidth={2.5} aria-hidden="true" /><span className="sr-only">{t("skp_yes")}</span></>
    : <><span className="text-muted-foreground" aria-hidden="true">–</span><span className="sr-only">{t("skp_no")}</span></>
  return (
    <table className="w-full table-fixed border border-[#b4b4b9] bg-card text-center text-base leading-6 dark:border-[#58585d]">
      <colgroup><col className="w-[44%]" /><col /><col /></colgroup>
      <thead>
        <tr className="text-sm font-semibold">
          <th scope="col" className="px-4 py-2.5"><span className="sr-only">{t("skp_feature")}</span></th>
          <th scope="col" className="px-2 py-2.5">{t("skp_t_h_free")}</th>
          <th scope="col" className="px-2 py-2.5 text-[#6b3fcc] dark:text-[#c7a8ff]">Premium</th>
        </tr>
      </thead>
      <tbody>
        {PLAN.map((r) => (
          <tr key={r.row} className="border-t border-border">
            <th scope="row" className="px-4 py-3 text-left font-normal">
              {t(r.row)}
              {r.soon && <span className="block text-sm text-muted-foreground">{t(r.soon)}</span>}
            </th>
            <td className="px-2 py-3">{cell(r.free, false)}</td>
            <td className="px-2 py-3">{cell(r.premium, true)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/**
 * The pricing section on the product page itself (Niko, 2026-12-22: "so complex, simplify it and show it on the normal
 * page"; 2026-12-27: "less text and more uniform padding"): what is free, the email box, the planned price in one line.
 */
export function SkyTecxPricing() {
  const { t } = useLanguage()
  return (
    // The family's chapter (Niko, 2026-12-23), centred, with the same heading size as the other chapters.
    <StoryChapter id="pricing" tone="muted" title={t("skp_title")} lead={t("skp_lead")}>
      {/* On a computer the table and the email box stand side by side (Niko, 2026-12-28: "to save vertical space"). */}
      <div className="mx-auto max-w-xl lg:grid lg:max-w-none lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start lg:gap-6">
        <PlanTable />
        <div className="max-lg:mt-6">
          <NotifyBox />
          {/* No amount until Niko announces it (2026-12-27). When there is one, show the yearly and monthly price together (公平交易法). */}
          <p className="mt-6 text-center text-sm text-muted-foreground [text-wrap:balance]">{t("skp_price_line")}<br />{t("skp_keep")}</p>
        </div>
      </div>
    </StoryChapter>
  )
}
