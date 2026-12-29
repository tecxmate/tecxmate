import type { Metadata } from "next"
import { Check } from "lucide-react"
import { Wordmark } from "@/components/brand/logo"
import { ProductWordmark, type ProductName } from "@/components/brand/product-wordmark"
import { CookieSettingsButton } from "@/components/consent/cookie-settings-button"
import { ServicePhoto } from "@/components/services-photo"
import { ServicesScene } from "@/components/services-scene"
import { StoryChapter, StoryList } from "@/components/product-story-page"
import { ThemeToggle } from "@/components/theme-toggle"
import { ExternalIcon, pageButton } from "@/components/ui/page-button"
import { SHARE_IMAGE, siteUrl } from "@/lib/site-url"
import { LanguageMenu } from "@/components/language-menu"
import { WORLD, WORLD_LOCALE } from "@/lib/world"
import { WORLD_CONSENT } from "@/lib/world-consent"
import { WORLD_LANGS, WORLD_NAMES, type WorldLang } from "@/lib/world-langs"

/** The one page in Japanese, Korean, German, French, Italian, Spanish, Swedish and Arabic. The words are in lib/world.ts. */
const baseUrl = siteUrl()
const CALL = "https://cal.com/nikolasdoan/30min"
const MAIL = "official@tecxmate.com"

/** The home page and these pages, as one group for search engines. */
export const worldLanguageLinks = {
  en: `${baseUrl}/`,
  ...Object.fromEntries(WORLD_LANGS.map((l) => [l, `${baseUrl}/${l}`])),
  "x-default": `${baseUrl}/`,
}

export function worldMetadata(lang: WorldLang): Metadata {
  const w = WORLD[lang]
  const url = `${baseUrl}/${lang}`
  const title = `${w.title} | TECXMATE`
  const images = [{ url: `${baseUrl}${SHARE_IMAGE.path}`, width: SHARE_IMAGE.width, height: SHARE_IMAGE.height, alt: "TECXMATE" }]
  return {
    title: { absolute: title },
    description: w.description,
    alternates: { canonical: url, languages: worldLanguageLinks },
    openGraph: { title, description: w.description, url, siteName: "TECXMATE", type: "website", locale: WORLD_LOCALE[lang], images },
    twitter: { card: "summary_large_image", title, description: w.description, images },
  }
}

const H1 = "text-4xl font-semibold tracking-tight text-foreground [text-wrap:balance] md:text-6xl"

export function WorldPage({ lang }: { lang: WorldLang }) {
  const w = WORLD[lang]
  const actions = (
    <div className="flex flex-wrap gap-2.5">
      <a href={CALL} target="_blank" rel="noopener noreferrer" className={pageButton(true)}>{w.call}<ExternalIcon /></a>
      <a href={`mailto:${MAIL}`} className={pageButton(false)}>{w.mail}</a>
    </div>
  )
  const products: { name: ProductName; href: string; words: { line: string; text: string; status: string } }[] = [
    { name: "Voltecx", href: "/products/voltecx", words: w.voltecx },
    { name: "CoreTecx", href: "/products/coretecx", words: w.coretecx },
    { name: "BizMap", href: "/products/bizmap", words: w.bizmap },
  ]
  return (
    <div lang={lang} dir={lang === "ar" ? "rtl" : undefined} className={`min-h-screen bg-background [line-break:strict] [overflow-wrap:break-word] ${lang === "ko" ? "[word-break:keep-all]" : ""} ${lang === "ar" ? "[&_*]:!tracking-normal" : ""}`}>
      <header className="fixed inset-x-0 top-0 z-50 bg-background/95 md:bg-background/80 md:backdrop-blur-xl">
        <div className="container flex h-12 max-w-7xl items-center justify-between px-4 md:px-6">
          <a href={`/${lang}`} aria-label="TECXMATE" className="flex h-12 items-center text-2xl text-primary dark:text-white"><Wordmark className="block h-[0.78em] w-auto" /></a>
          <nav className="hidden items-center gap-6 text-base md:flex">
            <a href="#services" className="underline-offset-8 hover:underline">{w.menu.services}</a>
            <a href="#products" className="underline-offset-8 hover:underline">{w.menu.products}</a>
            <a href="#company" className="underline-offset-8 hover:underline">{w.menu.company}</a>
          </nav>
          <div className="-mr-3 flex items-center md:-mr-2.5">
            <LanguageMenu lang={lang} label={w.otherLanguages} />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="pt-12">
        <section>
          <div className="container grid max-w-7xl grid-cols-1 items-center gap-8 px-4 py-12 md:px-6 md:py-20 lg:grid-cols-2 lg:gap-12">
            <div>
              <h1 className={`${H1} ${lang === "ja" ? "[word-break:auto-phrase]" : ""} max-[389px]:text-[2rem] md:text-5xl ${lang === "de" ? "lg:text-[2.7rem]" : "lg:text-5xl"} xl:text-6xl`}>{w.h1}</h1>
              <p className="mt-5 text-lg leading-relaxed text-muted-foreground [text-wrap:pretty] md:text-xl md:leading-relaxed">{w.lead}</p>
              <div className="mt-8">{actions}</div>
            </div>
            <div className="max-md:-mx-4"><ServicePhoto file="team-meeting" first alt={w.photo} /></div>
          </div>
        </section>

        <StoryChapter id="services" tone="muted" title={w.servicesTitle}>
          <div className="mx-auto mb-12 max-w-2xl md:mb-16"><ServicesScene /></div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
            {w.services.map((s) => (
              <article key={s.name} className="bg-panel p-6 md:p-10">
                <h3 className="text-2xl font-semibold text-foreground">{s.name}</h3>
                <p className="mt-3 text-base leading-relaxed text-muted-foreground md:text-lg md:leading-relaxed">{s.text}</p>
              </article>
            ))}
          </div>
        </StoryChapter>

        <StoryChapter id="products" title={w.productsTitle} lead={w.productsLead}>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-6">
            {products.map((p) => (
              <article key={p.name} className="flex flex-col bg-panel p-6 md:p-10">
                <h3 className="text-3xl text-foreground"><ProductWordmark name={p.name} className="block h-[0.78em] w-auto self-start" /><span className="sr-only">{p.name}</span></h3>
                <p className="mt-5 text-lg font-semibold leading-snug text-foreground">{p.words.line}</p>
                <p className="mt-3 text-base leading-relaxed text-muted-foreground">{p.words.text}</p>
                <p className="mt-5 flex gap-2.5 text-base text-foreground"><Check className="mt-1 h-4 w-4 shrink-0 text-primary" strokeWidth={2.5} aria-hidden="true" />{p.words.status}</p>
                <a href={p.href} hrefLang="en" className="mt-auto inline-flex min-h-11 items-center self-start pt-4 text-base font-semibold text-primary hover:underline">{w.more}<span className="sr-only">: {p.name}</span></a>
              </article>
            ))}
          </div>
        </StoryChapter>

        <StoryChapter id="process" tone="muted" title={w.processTitle}>
          <ol className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {w.process.map((s, i) => (
              <li key={s.name} className="bg-panel p-6 md:p-8">
                <span className="text-xl font-semibold tabular-nums text-primary" aria-hidden="true">{i + 1}</span>
                <h3 className="mt-3 text-xl font-semibold text-foreground">{s.name}</h3>
                <p className="mt-2 text-base text-muted-foreground">{s.text}</p>
              </li>
            ))}
          </ol>
        </StoryChapter>

        <StoryList id="company" title={w.companyTitle} rows={[...w.company, ["Email", <a key="m" href={`mailto:${MAIL}`} className="text-primary hover:underline">{MAIL}</a>]]} />

        <section className="bg-muted py-20 md:py-28">
          <div className="container flex max-w-3xl flex-col items-center px-4 text-center md:px-6">
            <h2 className={H1}>{w.contactTitle}</h2>
            <p className="mb-8 mt-5 text-lg leading-relaxed text-muted-foreground">{w.contactText}</p>
            <div className="flex justify-center [&>div]:justify-center">{actions}</div>
          </div>
        </section>
      </main>

      <footer className="bg-black py-10 text-white">
        <div className="container flex max-w-7xl flex-col gap-6 px-4 md:px-6">
          <nav id="languages" aria-label={w.otherLanguages} className="flex flex-wrap gap-x-6 gap-y-1 text-base">
            <a href="/" lang="en" hrefLang="en" className="inline-flex min-h-11 items-center hover:underline">English</a>
            <a href="/zh/services" lang="zh-Hant" hrefLang="zh-Hant-TW" className="inline-flex min-h-11 items-center hover:underline">繁體中文</a>
            {WORLD_LANGS.map((l) => <a key={l} href={`/${l}`} lang={l} hrefLang={l} aria-current={l === lang ? "page" : undefined} className={`inline-flex min-h-11 items-center hover:underline ${l === lang ? "font-semibold" : ""}`}>{WORLD_NAMES[l]}</a>)}
          </nav>
          <p className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-gray-300">
            <span>© {new Date().getFullYear()} TECXMATE COMPANY LIMITED</span>
            <a href="/privacy-policy" hrefLang="en" className="hover:underline">{WORLD_CONSENT[lang].privacy}</a>
            <a href="/terms-of-service" hrefLang="en" className="hover:underline">{WORLD_CONSENT[lang].terms}</a>
            {/* German law asks for this link under this name */}
            {lang === "de" && <a href="#company" className="hover:underline">Impressum</a>}
            <CookieSettingsButton label={WORLD_CONSENT[lang].settingsTitle} className="hover:underline" />
          </p>
        </div>
      </footer>
    </div>
  )
}
