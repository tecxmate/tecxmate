"use client"

import Link from "@/components/local-link"
import { useState, type ReactNode } from "react"
import { ArrowLeft, Download } from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { PAPER_PREFIX, citation, fileSize, monthLabel, pick, type Study } from "@/lib/research"

type T = ReturnType<typeof useLanguage>["t"]

const LINK = "text-primary-dark dark:text-primary-light underline-offset-4 hover:underline"

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="mt-14 scroll-mt-28">
      <h2 id={`${id}-h`} className="text-2xl font-semibold tracking-tight text-foreground mb-4">
        {title}
      </h2>
      {children}
    </section>
  )
}

function CopyBlock({ text, label, t, mono }: { text: string; label: string; t: T; mono?: boolean }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard blocked: the text stays selectable.
    }
  }
  return (
    <div className="mb-6">
      <div className="bg-card border border-border px-5 py-4 overflow-x-auto">
        {mono ? (
          <pre className="font-mono text-[13px] leading-relaxed text-foreground whitespace-pre">{text}</pre>
        ) : (
          <p className="font-mono text-[14px] leading-relaxed text-foreground break-words">{text}</p>
        )}
      </div>
      <button
        type="button"
        onClick={copy}
        aria-label={`${t("rs_copy")}: ${label}`}
        className="mt-3 h-11 rounded-[11px] bg-[#ebebee] px-5 text-base font-semibold text-foreground transition-colors hover:bg-foreground hover:text-background dark:bg-[#303030]"
      >
        <span aria-live="polite">{copied ? t("rs_copied") : t("rs_copy")}</span>
      </button>
    </div>
  )
}

function PanelTitle({ children }: { children: ReactNode }) {
  return <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{children}</h2>
}

/** One study in the TECXMATE research series, at /research/<id>. */
export function ResearchStudy({ study: s, base }: { study: Study; base: string }) {
  const { t, language } = useLanguage()
  const lang = language === "zh" ? "zh" : "en"
  const { plain, bibtex } = citation(s, base)
  const figures = s.keyFigures?.slice(0, 3) ?? []
  const papers = (["en", "zh"] as const).flatMap((l) => {
    const f = s.pdf?.[l]
    return f ? [{ lang: l, ...f }] : []
  })
  // The paper in the reader's language first.
  papers.sort((a, b) => (a.lang === lang ? -1 : b.lang === lang ? 1 : 0))
  const external = (url: string) => /^https?:/.test(url)

  return (
    <section className="pt-24 pb-20 md:pt-28 md:pb-28">
      <div className="container px-4 md:px-6 max-w-6xl">
        <Link href="/research" className={`inline-flex min-h-11 items-center gap-1.5 text-[15px] ${LINK}`}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {t("rs_back")}
        </Link>

        <div className="mt-6 flex flex-col gap-12 lg:flex-row lg:items-start lg:gap-16">
          <article className="min-w-0 flex-1 max-w-[68ch] text-[17px] leading-[1.65]">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-primary-dark dark:text-primary-light">
              {s.project} · {s.topic[lang]} · {monthLabel(s.month, lang)}
            </p>
            <h1 className="text-3xl md:text-[44px] md:leading-[1.1] font-semibold tracking-tight text-foreground text-balance">
              {s.title[lang]}
            </h1>
            {/* The finding as the lead, unless the abstract is the finding itself. */}
            {!s.abstract[lang].startsWith(s.finding[lang]) && (
              <p className="mt-5 text-lg md:text-xl leading-relaxed text-muted-foreground">
                {s.finding[lang]}
                {/[.。]$/.test(s.finding[lang]) ? "" : lang === "zh" ? "。" : "."}
              </p>
            )}

            {figures.length > 0 && (
              <dl
                className={`mt-10 grid grid-cols-1 gap-px border border-border bg-border ${
                  figures.length === 3 ? "sm:grid-cols-3" : figures.length === 2 ? "sm:grid-cols-2" : ""
                }`}
              >
                {figures.map((f) => (
                  <div key={f.label.en} className="flex flex-col-reverse justify-end bg-card p-5">
                    <dt className="mt-1.5 text-sm leading-snug text-muted-foreground">{f.label[lang]}</dt>
                    <dd className="text-3xl font-semibold tracking-tight text-foreground tabular-nums whitespace-nowrap">
                      {pick(f.value, lang)}
                    </dd>
                  </div>
                ))}
              </dl>
            )}

            <Section id="abstract" title={t("rs_abstract")}>
              <p className="text-foreground/90">{s.abstract[lang]}</p>
            </Section>

            {s.method && (
              <Section id="method" title={t("rs_method")}>
                <p className="text-foreground/90">{s.method[lang]}</p>
              </Section>
            )}

            {(figures.length > 0 || s.figure || s.resultsUrl) && (
              <Section id="results" title={t("rs_results")}>
                {figures.length > 0 && (
                  <ul className="list-disc space-y-1.5 pl-5 text-foreground/90 marker:text-muted-foreground">
                    {figures.map((f) => (
                      <li key={f.label.en}>
                        <span className="font-semibold tabular-nums">{pick(f.value, lang)}</span> {f.label[lang]}
                      </li>
                    ))}
                  </ul>
                )}
                {s.figure && (
                  <figure className="mt-8">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={pick(s.figure.image, lang)}
                      alt={s.figure.caption[lang]}
                      width={s.figure.width}
                      height={s.figure.height}
                      loading="lazy"
                      className="w-full h-auto border border-border bg-card"
                    />
                    <figcaption className="mt-3 text-sm leading-relaxed text-muted-foreground">
                      <span className="font-semibold text-foreground">{t("rs_fig1")}</span> {s.figure.caption[lang]}{" "}
                      {s.figure.source[lang]}
                    </figcaption>
                  </figure>
                )}
                {s.resultsUrl && (
                  <p className="mt-6">
                    <Link href={s.resultsUrl} className={LINK}>
                      {t("rs_full_tables")}
                    </Link>
                  </p>
                )}
              </Section>
            )}

            <Section id="citation" title={t("rs_citation")}>
              <CopyBlock text={plain} label={t("rs_citation")} t={t} />
              <h3 className="mb-3 text-base font-semibold text-foreground">BibTeX</h3>
              <CopyBlock text={bibtex} label="BibTeX" t={t} mono />
            </Section>
          </article>

          {/* Scrolls with the page: as a sticky panel it flickered and was cut off in Safari (Niko, 2026-12-23). */}
          <aside className="flex w-full flex-col gap-6 lg:w-80 lg:shrink-0 text-[15px]">
            <div className="bg-card border border-border p-5">
              <PanelTitle>{t("rs_downloads")}</PanelTitle>
              {papers.length > 0 ? (
                <ul>
                  {papers.map((p) => (
                    <li key={p.file} className="border-b border-border last:border-b-0">
                      <a
                        href={`${PAPER_PREFIX}${p.file}`}
                        className="flex min-h-11 items-center justify-between gap-3 py-2 text-foreground hover:text-primary-dark dark:hover:text-primary-light"
                      >
                        <span className="inline-flex items-center gap-2">
                          <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                          {p.lang === "zh" ? t("rs_paper_zh") : t("rs_paper_en")}
                        </span>
                        <span className="whitespace-nowrap text-[13px] text-muted-foreground">PDF · {fileSize(p.bytes)}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-muted-foreground">{t("rs_paper_soon")}</p>
              )}
            </div>

            <div className="bg-card border border-border p-5">
              <PanelTitle>{t("rs_details")}</PanelTitle>
              <dl className="grid grid-cols-[7.5rem_1fr] gap-x-3 gap-y-3">
                <dt className="text-muted-foreground">{t("rs_d_project")}</dt>
                <dd>{s.project}</dd>
                <dt className="text-muted-foreground">{t("rs_d_published")}</dt>
                <dd>{monthLabel(s.month, lang, "long")}</dd>
                {s.pdf && (
                  <>
                    <dt className="text-muted-foreground">{t("rs_d_version")}</dt>
                    <dd>{s.pdf.version}</dd>
                  </>
                )}
                {s.authors && s.authors.length > 0 && (
                  <>
                    <dt className="text-muted-foreground">{t("rs_d_authors")}</dt>
                    <dd>{s.authors.join(", ")}</dd>
                  </>
                )}
                {s.relatedProduct && (
                  <>
                    <dt className="text-muted-foreground">{t("rs_d_product")}</dt>
                    <dd>
                      <Link href={s.relatedProduct.url} className={LINK}>
                        {s.relatedProduct.name}
                      </Link>
                    </dd>
                  </>
                )}
                {s.interactiveUrl && (
                  <>
                    <dt className="text-muted-foreground">{t("rs_d_interactive")}</dt>
                    <dd className="min-w-0 break-words">
                      <a
                        href={s.interactiveUrl}
                        {...(external(s.interactiveUrl) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                        className={LINK}
                      >
                        {s.interactiveUrl.replace(/^https?:\/\//, "").replace(/\/$/, "")}
                      </a>
                    </dd>
                  </>
                )}
              </dl>
            </div>
          </aside>
        </div>
      </div>
    </section>
  )
}
