"use client"

import Link from "next/link"
import Script from "next/script"
import { useCallback, useEffect, useRef, useState } from "react"
import { useLanguage } from "@/components/language-provider"
import { VOICETECX_DMG } from "@/lib/product-specs"
import {
  PADDLE_JS_URL,
  VOICETECX_CHECKOUT,
  activationLink,
  claimLicenceKey,
  getPaddle,
  isValidMacId,
  normalizeMacId,
  type PaddleEvent,
  type VoiceTecxPlan,
} from "@/lib/voicetecx-checkout"

/** After payment: waiting for the key, activated (link held only for the button), or the email fallback. */
type Outcome = { state: "activating" } | { state: "done"; link: string } | { state: "email" }

/** Paddle.Initialize may run only once per page load; route its events to whichever page instance is mounted. */
let paddleInitialized = false
let paddleEventHandler: ((e: PaddleEvent) => void) | null = null

export function useVoiceTecxCheckout() {
  const { language, setLanguage } = useLanguage()
  const [macFromLink, setMacFromLink] = useState<string | null>(null)
  const [macInput, setMacInput] = useState("")
  const [consent, setConsent] = useState(false)
  const [error, setError] = useState<"mac" | "consent" | "loading" | null>(null)
  const [outcome, setOutcome] = useState<Outcome | null>(null)
  const macRef = useRef("")
  const cancelledRef = useRef(false)

  const mac = macFromLink ?? normalizeMacId(macInput)
  macRef.current = mac

  // The app opens /products/voicetecx/pricing?mac=XXXX-XXXX&lang=zh|en
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const m = normalizeMacId(params.get("mac") ?? "")
    if (isValidMacId(m)) setMacFromLink(m)
    const lang = params.get("lang")
    if (lang === "zh" || lang === "en") setLanguage(lang)
  }, [setLanguage])

  useEffect(() => {
    cancelledRef.current = false
    paddleEventHandler = (event) => {
      const txn = event.data?.transaction_id
      if (event.name !== "checkout.completed" || !txn) return
      setOutcome({ state: "activating" })
      getPaddle()?.Checkout.close()
      window.scrollTo({ top: 0 })
      void claimLicenceKey(txn, macRef.current, () => cancelledRef.current).then((key) => {
        if (cancelledRef.current) return
        if (!key) {
          setOutcome({ state: "email" })
          return
        }
        const link = activationLink(key)
        setOutcome({ state: "done", link })
        window.location.href = link
      })
    }
    return () => {
      cancelledRef.current = true
      paddleEventHandler = null
    }
  }, [])

  const initPaddle = useCallback(() => {
    const paddle = getPaddle()
    if (!paddle || paddleInitialized) return
    if (VOICETECX_CHECKOUT.environment === "sandbox") paddle.Environment.set("sandbox")
    paddle.Initialize({ token: VOICETECX_CHECKOUT.token, eventCallback: (e) => paddleEventHandler?.(e) })
    paddleInitialized = true
  }, [])

  const buy = useCallback(
    (plan: VoiceTecxPlan) => {
      if (!isValidMacId(mac)) return setError("mac")
      if (!consent) return setError("consent")
      const paddle = getPaddle()
      if (!paddle || !paddleInitialized) return setError("loading")
      setError(null)
      const { prices, founderDiscountCode, consentVersion } = VOICETECX_CHECKOUT
      // The page language (set from the app's ?lang=zh|en); the licence server emails the key in it.
      const lang: "zh" | "en" = language === "zh" ? "zh" : "en"
      paddle.Checkout.open({
        items: [{ priceId: plan === "yearly" ? prices.yearly : prices.monthly, quantity: 1 }],
        ...(plan === "founder" ? { discountCode: founderDiscountCode } : {}),
        customData: { mac, consent: consentVersion, lang },
        settings: { displayMode: "overlay", theme: "light", locale: lang === "zh" ? "zh-Hant" : "en" },
      })
    },
    [mac, consent, language],
  )

  return { macFromLink, macInput, setMacInput, consent, setConsent, error, setError, outcome, buy, initPaddle }
}

type Checkout = ReturnType<typeof useVoiceTecxCheckout>

/** Loads Paddle.js on the pricing page only. */
export function PaddleScript({ onReady }: { onReady: () => void }) {
  return <Script src={PADDLE_JS_URL} strategy="afterInteractive" onReady={onReady} />
}

/** The Mac this purchase is for, and the one consent box. Sits above the buy buttons. */
export function CheckoutDetails({ c }: { c: Checkout }) {
  const { t } = useLanguage()
  return (
    <div className="mb-8 max-w-2xl space-y-3 text-sm">
      {c.macFromLink ? (
        <p className="text-muted-foreground">
          {t("vtc_for_mac")} <span className="font-mono font-semibold text-foreground">{c.macFromLink}</span>
        </p>
      ) : (
        <div>
          <label htmlFor="vtc-mac" className="block font-medium text-foreground">{t("vtc_mac_label")}</label>
          <input
            id="vtc-mac"
            value={c.macInput}
            onChange={(e) => {
              c.setMacInput(e.target.value)
              if (c.error === "mac") c.setError(null)
            }}
            placeholder="XXXX-XXXX"
            autoComplete="off"
            spellCheck={false}
            maxLength={9}
            aria-invalid={c.error === "mac"}
            className={`mt-1.5 w-44 rounded-xl border bg-background px-3 py-2 font-mono uppercase tracking-wider text-foreground outline-none focus:ring-2 focus:ring-primary ${
              c.error === "mac" ? "border-red-500" : "border-border"
            }`}
          />
          <p className="mt-1.5 text-muted-foreground">
            {t("vtc_no_app")}{" "}
            <a href={VOICETECX_DMG} className="text-primary hover:underline">{t("vtc_download_first")}</a>
          </p>
        </div>
      )}
      <label className="flex items-start gap-2 text-muted-foreground">
        <input
          type="checkbox"
          checked={c.consent}
          onChange={(e) => {
            c.setConsent(e.target.checked)
            if (c.error === "consent") c.setError(null)
          }}
          className="mt-0.5 h-4 w-4 accent-primary"
        />
        <span>
          {t("vtc_consent_a")}{" "}
          <Link href="/products/voicetecx/terms" className="text-primary hover:underline">{t("vtf_terms")}</Link>
          {t("vtc_consent_sep")}
          <Link href="/products/voicetecx/refund" className="text-primary hover:underline">{t("vtf_refund")}</Link>
          {t("vtc_consent_and")}
          <Link href="/products/voicetecx/privacy" className="text-primary hover:underline">{t("vtf_privacy")}</Link>
          {t("vtc_consent_b")}
        </span>
      </label>
      {c.error && (
        <p role="alert" className="font-medium text-red-600">
          {t(c.error === "mac" ? "vtc_err_mac" : c.error === "consent" ? "vtc_err_consent" : "vtc_err_loading")}
        </p>
      )}
    </div>
  )
}

/** Shown after Paddle reports the payment. The key itself is never shown. */
export function CheckoutResult({ outcome }: { outcome: Outcome }) {
  const { t } = useLanguage()
  return (
    <div role="status" className="mb-10 rounded-3xl border-2 border-primary bg-card p-6 md:p-8">
      {outcome.state === "activating" && <p className="text-lg font-medium text-foreground">{t("vtc_activating")}</p>}
      {outcome.state === "email" && <p className="text-lg font-medium text-foreground">{t("vtc_email_fallback")}</p>}
      {outcome.state === "done" && (
        <>
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-foreground">{t("vtc_done_title")}</h2>
          <div className="mt-5 flex flex-wrap items-center gap-4">
            <a href={outcome.link} className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white hover:bg-[#6b3fcc] transition-colors">
              {t("vtc_open_app")}
            </a>
            <a href={VOICETECX_DMG} className="text-sm font-medium text-primary hover:underline">{t("vtc_download")}</a>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">{t("vtc_done_email")}</p>
        </>
      )}
    </div>
  )
}
