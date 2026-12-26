"use client"

import Link from "next/link"
import { useState } from "react"
import { useLanguage } from "@/components/language-provider"
import { PROJECTS, monthLabel, pick, publicStudies, type ResearchProject } from "@/lib/research"

/** The /research index: the TECXMATE technical-report series, one uniform card per public study. */
export function ResearchContent() {
  const { t, language } = useLanguage()
  const lang = language === "zh" ? "zh" : "en"
  const studies = publicStudies()
  // Only projects that have a public study get a filter chip.
  const projects = PROJECTS.filter((p) => studies.some((s) => s.project === p))
  const [filter, setFilter] = useState<ResearchProject | "all">("all")
  const shown = filter === "all" ? studies : studies.filter((s) => s.project === filter)
  const chip = (active: boolean) =>
    `h-11 whitespace-nowrap rounded-[11px] px-5 text-base font-medium border transition-colors ${
      active ? "bg-primary text-white border-primary" : "bg-card text-foreground border-border-medium hover:border-primary"
    }`

  return (
    <section className="pt-24 pb-20 md:pt-28 md:pb-28">
      <div className="container px-4 md:px-6 max-w-6xl">
        {/* The bar already says Research (Niko, 2026-12-23): the page title stays for screen readers and search only. */}
        <h1 className="sr-only">{t("rs_title")}</h1>

        {projects.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-2 mb-8" role="group" aria-label={t("rs_filter")}>
            <button type="button" aria-pressed={filter === "all"} className={chip(filter === "all")} onClick={() => setFilter("all")}>
              {t("rs_all")}
            </button>
            {projects.map((p) => (
              <button key={p} type="button" aria-pressed={filter === p} className={chip(filter === p)} onClick={() => setFilter(p)}>
                {p}
              </button>
            ))}
          </div>
        )}

        <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {shown.map((s) => {
            const fig = s.keyFigures?.[0]
            const hasPdf = Boolean(s.pdf?.en || s.pdf?.zh)
            return (
              <li key={s.id} className="flex">
                <Link
                  href={`/research/${s.id}`}
                  className="group flex w-full flex-col bg-panel p-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8c52ff]"
                >
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <p className="text-xs font-semibold uppercase tracking-wider text-primary-dark dark:text-primary-light whitespace-nowrap overflow-hidden text-ellipsis">
                      {s.project} · {monthLabel(s.month, lang)}
                    </p>
                    {hasPdf && (
                      <span className="shrink-0 rounded-[5px] border border-border-medium px-1.5 py-0.5 text-[11px] font-semibold tracking-wider text-muted-foreground">
                        PDF
                      </span>
                    )}
                  </div>
                  <h2 className="text-xl font-semibold leading-snug text-foreground mb-2 group-hover:text-primary-dark dark:group-hover:text-primary-light">
                    {s.title[lang]}
                  </h2>
                  <p className="text-[15px] leading-relaxed text-muted-foreground line-clamp-2">{s.abstract[lang]}</p>
                  {fig && (
                    <div className="mt-auto pt-5">
                      <div className="border-t border-border pt-4">
                        <p className="text-2xl font-semibold tracking-tight text-foreground tabular-nums">{pick(fig.value, lang)}</p>
                        <p className="mt-1 text-sm text-muted-foreground">{fig.label[lang]}</p>
                      </div>
                    </div>
                  )}
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
