"use client"

import { useLanguage } from "@/components/language-provider"
import type { CompanyInfo, Localized, SiteContent } from "@/lib/site-content"

// Receives server-read content as a prop so the prose is server-rendered (SEO),
// then this client component reacts to the language toggle without a refetch.
export function AboutContent({ about }: { about: SiteContent["about"] }) {
  const { language, t } = useLanguage()
  const tx = (value: Localized) => value[language] || value.en

  return (
    <>
      <section className="pt-12 md:pt-20">
        <div className="container px-4 md:px-6">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl mb-6">
              {t("about_title")}
            </h1>
            <p className="text-lg text-muted-foreground md:text-xl/relaxed" suppressHydrationWarning>
              {tx(about.subtitle)}
            </p>
          </div>
        </div>
      </section>

      <section className="pt-10 md:pt-14 pb-4">
        <div className="container px-4 md:px-6 max-w-4xl">
          <div className="prose prose-lg dark:prose-invert max-w-none">
            {about.sections.map((s) => (
              <div key={s.id} className="mb-8">
                <h2 className="text-2xl font-semibold text-foreground mb-4" suppressHydrationWarning>
                  {tx(s.heading)}
                </h2>
                {s.paragraphs.map((p, i) => (
                  <p key={i} className="text-base md:text-lg text-muted-foreground leading-relaxed mb-4" suppressHydrationWarning>
                    {tx(p)}
                  </p>
                ))}
                {s.bullets.length > 0 && (
                  <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                    {s.bullets.map((b, i) => (
                      <li key={i} className="text-base md:text-lg leading-relaxed" suppressHydrationWarning>
                        {tx(b)}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}

// Company values are stored in English only; these are the ones we have a Chinese name for. Anything else (say, a
// value edited in Admin) shows as stored.
const COMPANY_VALUE_KEYS = {
  "Limited Liability Company (LLC)": "about_value_llc",
  "Limited Liability Company": "about_value_llc",
  Taiwan: "about_value_taiwan",
  US: "about_value_us",
  Vietnam: "about_value_vietnam",
  "Ho Chi Minh City": "about_value_hcmc",
} as const

// The company's particulars: labels follow the language, values come from the editable content.
export function AboutCompany({ company }: { company: CompanyInfo }) {
  const { language, t } = useLanguage()
  const zh = language === "zh"
  const value = (v: string) => (v in COMPANY_VALUE_KEYS ? t(COMPANY_VALUE_KEYS[v as keyof typeof COMPANY_VALUE_KEYS]) : v)
  const { street, locality, country } = company.address
  const rows = [
    ["about_formation", value(company.formation)],
    // Chinese addresses run from the country down; the street stays as registered.
    ["about_headquarters", zh ? `${value(country)}${value(locality)}，${street}` : `${street}, ${locality}, ${country}`],
    ["about_legal_name_en", company.legalName.en],
    ["about_markets", company.operatingMarkets.map(value).join(zh ? "、" : ", ")],
  ] as const

  return (
    <section className="pt-4 pb-16 md:pb-20">
      <div className="container px-4 md:px-6 max-w-4xl">
        <h2 className="text-2xl font-semibold text-foreground mb-6">{t("about_company_info")}</h2>
        <dl className="grid gap-x-8 gap-y-3 text-base md:text-lg sm:grid-cols-[12rem_1fr]">
          {rows.map(([key, value]) => (
            <div key={key} className="contents">
              <dt className="font-medium text-foreground">{t(key)}</dt>
              <dd className="m-0 mb-2 sm:mb-0 text-muted-foreground">{value}</dd>
            </div>
          ))}
          <dt className="font-medium text-foreground">{t("about_contact")}</dt>
          <dd className="m-0 text-muted-foreground">
            <a href={`mailto:${company.contactEmail}`} className="text-primary hover:underline">
              {company.contactEmail}
            </a>
          </dd>
        </dl>
      </div>
    </section>
  )
}
