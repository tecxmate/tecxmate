"use client"

import { useLanguage } from "@/components/language-provider"

/** The News page's heading, in the reader's language (it was a fixed English "News & Insights"). */
export function NewsHeader() {
  const { t } = useLanguage()
  return (
    <div className="mx-auto max-w-2xl text-center">
      <h1 className="text-3xl font-semibold md:text-4xl lg:text-5xl mb-6 text-foreground" suppressHydrationWarning>
        {t("nav_news")}
      </h1>
      <p className="mt-4 text-muted-foreground md:text-xl/relaxed" suppressHydrationWarning>
        {t("news_insights_subtitle")}
      </p>
    </div>
  )
}
