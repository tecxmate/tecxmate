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
import { GUIDES, SERVICES, STARTS, STEPS, TERMS } from "@/lib/services"
import { SHARE_IMAGE, siteUrl } from "@/lib/site-url"

/** /services and /zh/services (Niko, 2026-12-28). The words are in lib/services.ts. */
type Lang = "en" | "zh"
const baseUrl = siteUrl()
const CALL = "https://cal.com/nikolasdoan/30min"
const TITLE: Record<Lang, string> = { en: "AI Integration and System Integration in Taiwan", zh: "企業 AI 導入、系統整合與數位轉型服務" }
const DESCRIPTION: Record<Lang, string> = {
  en: "Forward deployed engineers, AI integration, system integration and custom software for companies in Taiwan. The first consultation is free.",
  zh: "TECXMATE 提供企業 AI 導入、系統整合、ERP 與 API 串接、客製化系統開發，並派前線部署工程師和您的團隊一起完成數位轉型。第一次諮詢免費。",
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
              <h1 className="text-4xl font-semibold tracking-tight text-foreground [text-wrap:balance] md:text-6xl">{zh ? "企業 AI 導入與系統整合" : "AI and system integration for your company"}</h1>
              <p className="mt-5 text-lg leading-relaxed text-muted-foreground [text-wrap:pretty] md:text-xl">
                {zh
                  ? "數位轉型可以從一件每天都在做的工作開始。我們的工程師和您的團隊一起，把 AI 接上您現有的系統，做成同仁每天用得到的工具。"
                  : "Digital transformation can begin with one task your staff do every day. Our engineers work with your team, connect AI to the systems you already have, and make a tool people use."}
              </p>
              <div className="mt-8">{actions}</div>
            </div>
            <div className="max-md:-mx-4"><ServicePhoto file="meeting" first alt={zh ? "會議桌旁的同事握手" : "Colleagues shake hands across a meeting table"} /></div>
          </div>
        </section>

        <StoryChapter id="services" tone="muted" title={zh ? "四項服務" : "Four services"}>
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
          id="starting-points"
          title={zh ? "數位轉型的起點" : "Where digital transformation begins"}
          lead={zh ? "以下是常見的工作，以及我們可以做成什麼樣子。" : "Common tasks, and what they can become."}
        >
          <div className="mx-auto mb-12 max-w-2xl md:mb-16"><ServicesScene /></div>
          <ul className="mx-auto max-w-5xl border-b border-border">
            {STARTS.map((s) => (
              <li key={s.now.en} className="grid grid-cols-1 gap-x-6 gap-y-1.5 border-t border-border py-5 md:grid-cols-[1fr_auto_1fr] md:items-center">
                <span className="text-base text-muted-foreground md:text-lg">{tx(s.now)}</span>
                <ArrowRight className="hidden h-5 w-5 text-primary md:block" aria-hidden="true" />
                <span className="text-base font-semibold text-foreground md:text-lg">{tx(s.next)}</span>
              </li>
            ))}
          </ul>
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
          <StoryChapter id="guides" tone="muted" title={zh ? "AI 應用實例文章" : "Guides to AI at work"} lead={zh ? "不需要工程師，也能先試試看的做法。" : "Things to try today, without an engineer."}>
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
            <h2 className="text-4xl font-semibold tracking-tight text-foreground [text-wrap:balance] md:text-6xl">{zh ? "第一次諮詢免費" : "A free first consultation"}</h2>
            <p className="mb-8 mt-5 text-lg text-muted-foreground md:text-xl">{zh ? "告訴我們一件最花時間的工作，30 分鐘內一起看看怎麼開始。" : "Tell us about the task that takes the most time, and in 30 minutes we look at how to begin."}</p>
            {actions}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
