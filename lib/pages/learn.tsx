import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { LearnFrame, LearnLesson, LearnOverview } from "@/components/learn"
import { StructuredData } from "@/components/structured-data"
import { LEARN_TRACKS, learnPage } from "@/lib/learn"
import { languageLinks, localPath } from "@/lib/local-path"
import { SHARE_IMAGE, siteUrl } from "@/lib/site-url"

/** TECXMATE Learn in English (app/learn) and Chinese (app/zh/learn). */
type Lang = "en" | "zh"
const baseUrl = siteUrl()
const url = (path: string, lang: Lang) => baseUrl + localPath(path, lang)
const LANGUAGE = { en: "en", zh: "zh-Hant-TW" }
const WORDS = {
  en: {
    name: "TECXMATE Learn", home: "Home", title: "TECXMATE Learn: free AI recipes for work",
    description: "Free recipes for doing real work with AI in Taiwan, by job: step by step, with the exact prompt to copy.",
  },
  zh: {
    name: "TECXMATE 學習", home: "首頁", title: "TECXMATE 學習：工作用的免費 AI 食譜",
    description: "依職務整理的免費 AI 實作食譜，一步一步完成真實工作，附上可以直接複製的提示詞。",
  },
}
const IMAGES = [{ url: `${baseUrl}${SHARE_IMAGE.path}`, width: SHARE_IMAGE.width, height: SHARE_IMAGE.height, alt: "TECXMATE" }]

function meta(path: string, lang: Lang, title: string, absolute: string, description: string, type: "website" | "article"): Metadata {
  return {
    title: { absolute },
    description,
    alternates: { canonical: url(path, lang), languages: languageLinks(baseUrl, path) },
    openGraph: { title, description, url: url(path, lang), siteName: "TECXMATE", locale: lang === "zh" ? "zh_TW" : "en_US", type, images: IMAGES },
    twitter: { card: "summary_large_image", title, description, images: IMAGES },
  }
}

const breadcrumbs = (lang: Lang, lesson?: { slug: string; title: string }) => ({
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: WORDS[lang].home, item: baseUrl },
    { "@type": "ListItem", position: 2, name: WORDS[lang].name, item: url("/learn", lang) },
    ...(lesson ? [{ "@type": "ListItem", position: 3, name: lesson.title, item: url(`/learn/${lesson.slug}`, lang) }] : []),
  ],
})

export const learnHomeMetadata = (lang: Lang) => meta("/learn", lang, WORDS[lang].title, WORDS[lang].title, WORDS[lang].description, "website")

export function LearnHomePage({ lang }: { lang: Lang }) {
  if (LEARN_TRACKS.length === 0) notFound()
  const lessons = LEARN_TRACKS.flatMap((track) => track.lessons)
  return (
    <LearnFrame tracks={LEARN_TRACKS}>
      <StructuredData
        data={[
          {
            "@type": "CollectionPage", "@id": url("/learn", lang), url: url("/learn", lang), name: WORDS[lang].name, description: WORDS[lang].description, inLanguage: LANGUAGE[lang],
            mainEntity: {
              "@type": "ItemList", numberOfItems: lessons.length,
              itemListElement: lessons.map((l, i) => ({ "@type": "ListItem", position: i + 1, url: url(`/learn/${l.slug}`, lang), name: l.title[lang] })),
            },
          },
          breadcrumbs(lang),
        ]}
      />
      <LearnOverview tracks={LEARN_TRACKS} />
    </LearnFrame>
  )
}

export function lessonMetadata(slug: string, lang: Lang): Metadata {
  const page = learnPage(slug)
  if (!page) return {}
  const text = page.lesson.text[lang]
  const title = text.seoTitle || text.title
  return {
    ...meta(`/learn/${slug}`, lang, title, lang === "zh" ? `${title}｜TECXMATE` : `${title} | TECXMATE Learn`, text.seoDescription || text.summary, "article"),
    ...(page.lesson.draft ? { robots: { index: false, follow: false } } : {}),
  }
}

export function LessonPage({ slug, lang }: { slug: string; lang: Lang }) {
  const page = learnPage(slug)
  if (!page) notFound()
  const { lesson } = page
  const text = lesson.text[lang]
  const address = url(`/learn/${slug}`, lang)
  const publisher = { "@type": "Organization", name: "TECXMATE COMPANY LIMITED", url: baseUrl }
  return (
    <LearnFrame tracks={LEARN_TRACKS} current={slug}>
      <StructuredData
        data={[
          {
            "@type": ["Article", "LearningResource"], "@id": address, url: address, mainEntityOfPage: address, headline: text.title,
            description: text.seoDescription || text.summary, inLanguage: LANGUAGE[lang], isAccessibleForFree: true, image: IMAGES[0].url,
            learningResourceType: lesson.recipe ? "How-to" : "Lesson", author: publisher, publisher,
            ...(text.who ? { audience: { "@type": "Audience", audienceType: text.who } } : {}),
            ...(lesson.checkedOn ? { dateModified: lesson.checkedOn } : {}),
          },
          breadcrumbs(lang, { slug, title: text.title }),
        ]}
      />
      <LearnLesson {...page} />
    </LearnFrame>
  )
}
