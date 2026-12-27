"use client"

import Link from "next/link"
import { useState } from "react"
import { useLanguage } from "@/components/language-provider"
import { POST_GRID } from "@/components/post-card"
import { ResearchCover } from "@/components/research-cover"
import { PROJECTS, monthLabel, publicStudies, type ResearchProject } from "@/lib/research"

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

        {/* Cards as in Blogs: picture, title, one line. No key figures (Niko, 2026-12-28: "don't show these random numbers"). */}
        <ul className={POST_GRID}>
          {shown.map((s) => (
            <li key={s.id} className="flex">
              <Link
                href={`/research/${s.id}`}
                className="group flex w-full flex-col overflow-hidden bg-panel transition-opacity duration-150 [-webkit-tap-highlight-color:transparent] active:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8c52ff]"
              >
                <ResearchCover id={s.id} />
                <div className="flex flex-1 flex-col p-6 max-sm:px-4">
                  <p className="mb-4 flex items-center gap-2.5 text-[13px] leading-6 text-muted-foreground">
                    <span className="rounded-[6px] bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">{s.project}</span>
                    {monthLabel(s.month, lang)}
                  </p>
                  <h2 className="mb-2 text-xl font-bold leading-snug tracking-tight decoration-2 underline-offset-[3px] group-hover:underline">
                    {s.title[lang]}
                  </h2>
                  <p className="text-muted-foreground">{(s.subtitle ?? s.finding)[lang]}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
