import type { Metadata } from "next"
import { ArrowRight, Check } from "lucide-react"
import { Footer } from "@/components/footer"
import { Navbar } from "@/components/navbar"
import { StoryChapter, StoryList } from "@/components/product-story-page"
import { ServiceCard, ServicePhoto } from "@/components/services-photo"
import { ServicesScene } from "@/components/services-scene"
import { StructuredData } from "@/components/structured-data"
import { ExternalIcon, pageButton } from "@/components/ui/page-button"
import { languageLinks, localPath } from "@/lib/local-path"
import { newsPosts } from "@/lib/news"
import type { Bi } from "@/lib/product-specs"
import { EXAMPLES, GUIDES, SERVICES, STEPS, TERMS } from "@/lib/services"
import { SHARE_IMAGE, siteUrl } from "@/lib/site-url"

/** /services and /zh/services (Niko, 2026-12-28). The words are in lib/services.ts. */
type Lang = "en" | "zh"
const baseUrl = siteUrl()
const CALL = "https://cal.com/nikolasdoan/30min"
const TITLE: Record<Lang, string> = { en: "System Integration and Enterprise AI in Taiwan", zh: "系統整合、企業 AI 導入與數位轉型服務" }
const DESCRIPTION: Record<Lang, string> = {
  en: "System integration, on-premises AI, forward deployed engineers and custom software for companies in Taiwan. The first consultation is free.",
  zh: "TECXMATE 提供系統整合、ERP 與 API 串接、地端 AI 導入、前線部署工程師與客製化系統開發，協助企業進行數位轉型。第一次諮詢免費。",
}

export function servicesMetadata(lang: Lang): Metadata {
  const url = baseUrl + localPath("/services", lang)
  const images = [{ url: `${baseUrl}${SHARE_IMAGE.path}`, width: SHARE_IMAGE.width, height: SHARE_IMAGE.height, alt: "TECXMATE" }]
  return {
    title: { absolute: lang === "zh" ? `${TITLE.zh}｜TECXMATE` : `${TITLE.en} | TECXMATE` },
    description: DESCRIPTION[lang],
    alternates: { canonical: url, languages: languageLinks(baseUrl, "/services") },
    openGraph: { title: TITLE[lang], description: DESCRIPTION[lang], url, siteName: "TECXMATE", type: "website", locale: lang === "zh" ? "zh_TW" : "en_US", images },
    twitter: { card: "summary_large_image", title: TITLE[lang], description: DESCRIPTION[lang], images },
  }
}

export function ServicesPage({ lang }: { lang: Lang }) {
  const zh = lang === "zh"
  const tx = (v: Bi) => v[lang]
  const url = baseUrl + localPath("/services", lang)
  const posts = newsPosts(lang).filter((p) => GUIDES.includes(p.slug))
  const guides = GUIDES.map((s) => posts.find((p) => p.slug === s)).filter((p) => !!p)
  const actions = (
    <div className="flex flex-wrap gap-2.5">
      <a href={CALL} target="_blank" rel="noopener noreferrer" className={pageButton(true)}>{zh ? "預約免費諮詢" : "Book a free consultation"}<ExternalIcon /></a>
      <a href={localPath("/quote", lang)} className={pageButton(false)}>{zh ? "索取報價" : "Request a quote"}</a>
    </div>
  )
  return (
    <div className="min-h-screen bg-background">
      <StructuredData
        data={SERVICES.map((s) => ({
          "@type": "Service",
          name: tx(s.name),
          description: tx(s.line),
          url: `${url}#${s.id}`,
          areaServed: { "@type": "Country", name: "Taiwan" },
          provider: { "@type": "Organization", name: "TECXMATE", legalName: "TECXMATE COMPANY LIMITED", alternateName: "特科盟", url: baseUrl },
        }))}
      />
      <Navbar />
      <main className="pt-12">
        <section>
          <div className="container grid max-w-7xl grid-cols-1 items-center gap-8 px-4 py-12 md:grid-cols-2 md:gap-12 md:px-6 md:py-20">
            <div>
              <h1 className="text-4xl font-semibold tracking-tight text-foreground [text-wrap:balance] md:text-6xl">{zh ? "系統整合與企業 AI 導入" : "System integration and enterprise AI"}</h1>
              <p className="mt-5 text-lg leading-relaxed text-muted-foreground [text-wrap:pretty] md:text-xl">
                {zh
                  ? "TECXMATE 協助企業進行數位轉型，服務包括系統串接、在公司伺服器上導入 AI，以及客製化軟體開發。從流程盤點到教育訓練與維護，都由我們的工程師與貴公司團隊共同完成。"
                  : "TECXMATE connects company systems, installs AI on company servers and develops custom software. Our engineers work with the client's team from the first review of a process to staff training and maintenance."}
              </p>
              <div className="mt-8">{actions}</div>
            </div>
            <div className="max-md:-mx-4"><ServicePhoto file="team-meeting" first alt={zh ? "團隊圍著會議桌討論" : "A team in discussion around a meeting table"} /></div>
          </div>
        </section>

        <StoryChapter id="services" tone="muted" title={zh ? "服務項目" : "Services"}>
          <div className="space-y-14 md:space-y-24">
            {SERVICES.map((s, i) => (
              <article key={s.id} id={s.id} className="grid scroll-mt-20 grid-cols-1 items-center gap-7 md:grid-cols-2 md:gap-14">
                <div className={`max-md:-mx-4 ${i % 2 ? "md:order-2" : ""}`}>
                  <ServicePhoto file={s.id} alt={tx(s.photo)} right={s.id === "custom-projects"}><ServiceCard id={s.id} lang={lang} /></ServicePhoto>
                </div>
                <div>
                  <h3 className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl">{tx(s.name)}</h3>
                  <p className="mt-3 text-lg leading-relaxed text-foreground [text-wrap:pretty]">{tx(s.line)}</p>
                  <ul className="mt-5 space-y-2.5">
                    {s.points.map((p) => (
                      <li key={p.en} className="flex gap-3 text-base text-foreground">
                        <Check className="mt-1 h-4 w-4 shrink-0 text-primary" strokeWidth={2.5} aria-hidden="true" />
                        {tx(p)}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-5 text-base text-muted-foreground">{tx(s.good)}</p>
                  <a href={localPath(`/quote?service=${s.id}`, lang)} className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-base font-semibold text-primary hover:underline" aria-label={zh ? `詢問${s.name.zh}` : `Ask about ${s.name.en}`}>
                    {zh ? "詢問這項服務" : "Ask about this"}<ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
              </article>
            ))}
          </div>
          <p className="mt-12 text-center text-sm text-muted-foreground">{zh ? "照片與畫面為示意。" : "The photos and screens are illustrations."}</p>
        </StoryChapter>

        <StoryChapter
          id="examples"
          title={zh ? "導入範例" : "Examples of the work"}
          lead={zh ? "以下列出常見的工作，以及我們會為這項工作建置的系統。" : "Each row names a common task and the system we would build for it."}
        >
          <div className="mx-auto mb-12 max-w-2xl md:mb-16"><ServicesScene /></div>
          <dl className="mx-auto max-w-5xl border-b border-border">
            {EXAMPLES.map((e) => (
              <div key={e.task.en} className="grid grid-cols-1 gap-x-8 gap-y-1.5 border-t border-border py-5 md:grid-cols-[1fr_2fr]">
                <dt className="text-base font-semibold text-foreground md:text-lg">{tx(e.task)}</dt>
                <dd className="text-base text-muted-foreground md:text-lg">{tx(e.system)}</dd>
              </div>
            ))}
          </dl>
        </StoryChapter>

        <StoryChapter id="process" tone="muted" title={zh ? "合作流程" : "How we work"}>
          <ol className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.name.en} className="bg-panel p-6 md:p-8">
                <span className="text-xl font-semibold tabular-nums text-primary" aria-hidden="true">{i + 1}</span>
                <h3 className="mt-3 text-xl font-semibold text-foreground">{tx(s.name)}</h3>
                <p className="mt-2 text-base text-muted-foreground">{tx(s.text)}</p>
              </li>
            ))}
          </ol>
        </StoryChapter>

        <StoryList id="terms" title={zh ? "費用與合作條件" : "Cost and terms"} rows={TERMS.map(([k, v]) => [tx(k), tx(v)])} />

        {guides.length > 0 && (
          <StoryChapter id="guides" tone="muted" title={zh ? "AI 應用文章" : "Guides to AI at work"} lead={zh ? "每篇文章說明一項工作，以及使用 Claude 完成的步驟。" : "Each guide covers one task and the steps to complete it with Claude."}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {guides.map((p) => (
                <a key={p.slug} href={localPath(`/blog/${p.slug}`, lang)} className="group flex min-h-28 flex-col justify-between gap-4 bg-panel p-6">
                  <span className="text-lg font-semibold leading-snug text-foreground underline-offset-[3px] group-hover:underline">{p.title}</span>
                  <ArrowRight className="h-5 w-5 text-primary" aria-hidden="true" />
                </a>
              ))}
            </div>
          </StoryChapter>
        )}

        <section className="py-20 md:py-28">
          <div className="container flex max-w-3xl flex-col items-center px-4 text-center md:px-6">
            <h2 className="text-4xl font-semibold tracking-tight text-foreground [text-wrap:balance] md:text-6xl">{zh ? "第一次諮詢免費" : "Free first consultation"}</h2>
            <p className="mb-8 mt-5 text-lg text-muted-foreground md:text-xl">{zh ? "諮詢約 30 分鐘。請準備一項希望改善的流程，我們會一起討論可行的做法。" : "The call takes 30 minutes. Please bring one process you would like to improve, and we will discuss the options."}</p>
            {actions}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
