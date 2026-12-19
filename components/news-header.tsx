"use client"

import { useLanguage } from "@/components/language-provider"

/**
 * The News page's heading, in the reader's language. It is visually hidden: the bar above already says News, and a
 * banner repeating it was removed (Niko, 2026-12-01). Screen readers and search engines still get the page's heading.
 */
export function NewsHeader() {
  const { t } = useLanguage()
  return (
    <div className="sr-only">
      <h1 suppressHydrationWarning>{t("nav_news")}</h1>
      <p suppressHydrationWarning>{t("news_insights_subtitle")}</p>
    </div>
  )
}
