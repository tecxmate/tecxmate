"use client"

import { useEffect, useState, type ReactNode } from "react"
import { useLanguage } from "@/components/language-provider"

/**
 * Server-rendered text in one language. Both languages are in the HTML for crawlers and AI assistants that do not run
 * JavaScript (Traditional Chinese first); once the page is running, only the reader's language is shown.
 */
export function LangOnly({ lang, children }: { lang: "zh" | "en"; children: ReactNode }) {
  const { language } = useLanguage()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const current = language === "zh" ? "zh" : "en"
  return (
    <div lang={lang === "zh" ? "zh-Hant" : "en"} hidden={mounted && current !== lang}>
      {children}
    </div>
  )
}
