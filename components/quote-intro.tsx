"use client"

import { useLanguage } from "@/components/language-provider"

/** The quote page's own words, in the reader's language (English or Chinese). */
const T = {
  en: {
    title: "Tell us what you need",
    lead: "A few questions, about a minute. We come back with scope, timeline, and a real number, and the first consultation is free.",
    direct: "Or reach us directly",
    call: "Book a 30-min call",
    email: "Email",
    line: "Chat on LINE",
    whatsapp: "Message on WhatsApp",
  },
  zh: {
    title: "告訴我們您的需求",
    lead: "幾個問題，大約一分鐘。我們會回覆範圍、時程與實際報價，第一次諮詢免費。",
    direct: "或直接聯絡我們",
    call: "預約 30 分鐘通話",
    email: "電子郵件",
    line: "LINE 聊聊",
    whatsapp: "WhatsApp 傳訊",
  },
}

export function QuoteIntro() {
  const { language } = useLanguage()
  const t = T[language === "zh" ? "zh" : "en"]
  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl lg:text-5xl">{t.title}</h1>
      <p className="mt-4 max-w-xl text-lg leading-relaxed text-muted-foreground">{t.lead}</p>
    </>
  )
}

export function QuoteDirect() {
  const { language } = useLanguage()
  const t = T[language === "zh" ? "zh" : "en"]
  const link = "font-medium text-primary hover:underline whitespace-nowrap"
  return (
    <div className="mt-12 border-t border-border pt-8">
      <h2 className="text-lg font-semibold text-foreground">{t.direct}</h2>
      <ul className="mt-4 grid gap-3 text-sm text-muted-foreground sm:grid-cols-2">
        <li><a href="https://cal.com/nikolasdoan/30min" target="_blank" rel="noopener noreferrer" className={link}>{t.call}</a></li>
        <li>{t.email}: <a href="mailto:official@tecxmate.com" className={link}>official@tecxmate.com</a></li>
        <li><a href="https://lin.ee/PHAOtCo" target="_blank" rel="noopener noreferrer" className={link}>{t.line}</a></li>
        <li><a href="https://wa.me/886966860602" target="_blank" rel="noopener noreferrer" className={link}>{t.whatsapp}</a></li>
      </ul>
    </div>
  )
}
