"use client"

import { useState, type FormEvent } from "react"
import { ArrowRight, Check, Loader2 } from "lucide-react"
import { useLanguage } from "@/components/language-provider"

// The licence server (tecxmate/voicetecx): /hear answers 204, /subscribe answers 202 (400 for a bad email or no consent).
const API = "https://licence.tecxmate.com"

const SOURCES: { id: string; en: string; zh: string }[] = [
  { id: "youtube", en: "YouTube", zh: "YouTube" },
  { id: "facebook", en: "Facebook", zh: "Facebook" },
  { id: "instagram", en: "Instagram", zh: "Instagram" },
  { id: "threads", en: "Threads", zh: "Threads" },
  { id: "line", en: "LINE", zh: "LINE" },
  { id: "ptt", en: "PTT", zh: "PTT" },
  { id: "dcard", en: "Dcard", zh: "Dcard" },
  { id: "google", en: "Google search", zh: "Google 搜尋" },
  { id: "ai", en: "ChatGPT / AI assistant", zh: "ChatGPT／AI 助理" },
  { id: "friend", en: "A friend or colleague", zh: "朋友或同事" },
  { id: "other", en: "Other", zh: "其他" },
]

const TEXT = {
  zh: {
    hear: "您是從哪裡知道 VoiceTecx 的？",
    thanks: "謝謝你告訴我們！",
    updates: "接收新版本與優惠",
    email: "Email",
    placeholder: "you@example.com",
    submit: "訂閱",
    consent: "我同意接收 VoiceTecx 的新版本與優惠 email，可隨時取消。",
    privacy: "隱私權政策",
    done: "已加入，謝謝！",
    bad: "請確認 email 是否正確，並勾選同意。",
    retry: "連線失敗，請再試一次。",
  },
  en: {
    hear: "How did you hear about us?",
    thanks: "Thanks for telling us!",
    updates: "Get release updates and deals",
    email: "Email",
    placeholder: "you@example.com",
    submit: "Subscribe",
    consent: "I agree to receive VoiceTecx release and deal emails. Unsubscribe any time.",
    privacy: "Privacy policy",
    done: "You're in, thank you!",
    bad: "Please check your email address and tick the box.",
    retry: "Something went wrong. Please try again.",
  },
}

// Dark chips in dark mode, light chips in light mode (the site's card colours).
const pill =
  "rounded-full border border-border bg-card px-3.5 py-1.5 text-sm text-foreground transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"

/** Below the download buttons: one-tap "how did you hear about us", and the release-updates email sign-up. */
export function VoiceTecxDownloadExtras() {
  const { language } = useLanguage()
  const lang = language === "zh" ? "zh" : "en"
  const tx = TEXT[lang]
  const [heard, setHeard] = useState(false)
  const [state, setState] = useState<"idle" | "sending" | "done">("idle")
  const [error, setError] = useState<string>()

  function onHear(source: string) {
    setHeard(true)
    // Fire and forget: the answer is a nice-to-have, so a failure is not shown.
    fetch(`${API}/hear`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ source, lang }),
      keepalive: true,
    }).catch(() => {})
  }

  async function onSubscribe(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    setState("sending")
    setError(undefined)
    try {
      const res = await fetch(`${API}/subscribe`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: String(form.get("email") ?? "").trim(), lang, consent: true, source: "website-download" }),
      })
      if (res.ok) return setState("done")
      setError(res.status === 400 ? tx.bad : tx.retry)
    } catch {
      setError(tx.retry)
    }
    setState("idle")
  }

  return (
    <div className="mx-auto mt-12 max-w-xl space-y-10 text-left">
      <fieldset>
        <legend className="mb-3 w-full text-center text-sm font-medium text-foreground">{tx.hear}</legend>
        {heard ? (
          <p role="status" className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <Check className="h-4 w-4 text-primary" aria-hidden="true" />
            {tx.thanks}
          </p>
        ) : (
          <div className="flex flex-wrap justify-center gap-2">
            {SOURCES.map((s) => (
              <button key={s.id} type="button" className={pill} onClick={() => onHear(s.id)}>
                {s[lang]}
              </button>
            ))}
          </div>
        )}
      </fieldset>

      <div>
        <h3 id="vt-updates" className="mb-3 text-center text-sm font-medium text-foreground">{tx.updates}</h3>
        {state === "done" ? (
          <p role="status" className="flex items-center justify-center gap-2 text-sm text-foreground">
            <Check className="h-4 w-4 text-primary" aria-hidden="true" />
            {tx.done}
          </p>
        ) : (
          <form onSubmit={onSubscribe} aria-labelledby="vt-updates" className="space-y-3">
            <div className="flex items-center gap-2 rounded-full border border-border bg-card p-1.5 pl-4 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
              <label htmlFor="vt-updates-email" className="sr-only">{tx.email}</label>
              <input
                id="vt-updates-email"
                type="email"
                name="email"
                required
                maxLength={200}
                autoComplete="email"
                inputMode="email"
                placeholder={tx.placeholder}
                className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
              />
              <button
                type="submit"
                disabled={state === "sending"}
                aria-label={tx.submit}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-white transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                {state === "sending" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <ArrowRight className="h-4 w-4" aria-hidden="true" />}
              </button>
            </div>
            <label className="flex items-start gap-3 text-xs text-muted-foreground">
              <input type="checkbox" name="consent" required className="mt-0.5 h-4 w-4 shrink-0 accent-primary" />
              <span>
                {tx.consent}{" "}
                <a href="/products/voicetecx/privacy" className="underline hover:text-foreground">{tx.privacy}</a>
              </span>
            </label>
            {error && <p role="alert" className="rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}
          </form>
        )}
      </div>
    </div>
  )
}
