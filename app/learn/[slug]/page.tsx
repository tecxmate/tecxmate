import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { LearnFrame, LearnLesson } from "@/components/learn"
import { LEARN_TRACKS, learnPage, learnSlugs } from "@/lib/learn"
import { SHARE_IMAGE, siteUrl } from "@/lib/site-url"

const baseUrl = siteUrl()
type Props = { params: Promise<{ slug: string }> }

// Built ahead of time like the News posts (open-next.config.ts serves them from the build)
export function generateStaticParams() {
  return learnSlugs().map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = learnPage((await params).slug)
  if (!page) return {}
  const { title, summary: description } = page.lesson.text.en
  const url = `${baseUrl}/learn/${page.lesson.slug}`
  const images = [{ url: `${baseUrl}${SHARE_IMAGE.path}`, width: SHARE_IMAGE.width, height: SHARE_IMAGE.height, alt: "TECXMATE" }]
  return {
    title: { absolute: `${title} | TECXMATE Learn` },
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: "TECXMATE", type: "article", images },
    twitter: { card: "summary_large_image", title, description, images },
    ...(page.lesson.draft ? { robots: { index: false, follow: false } } : {}),
  }
}

export default async function LessonPage({ params }: Props) {
  const page = learnPage((await params).slug)
  if (!page) notFound()
  const { lesson } = page
  const url = `${baseUrl}/learn/${lesson.slug}`
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LearningResource",
    name: lesson.text.en.title,
    alternateName: lesson.text.zh.title,
    description: lesson.text.en.summary,
    url,
    inLanguage: ["en", "zh-Hant"],
    isAccessibleForFree: true,
    learningResourceType: lesson.recipe ? "How-to" : "Lesson",
    ...(lesson.checkedOn ? { dateModified: lesson.checkedOn } : {}),
    provider: { "@type": "Organization", name: "TECXMATE COMPANY LIMITED", url: baseUrl },
  }
  return (
    <LearnFrame tracks={LEARN_TRACKS} current={lesson.slug}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <LearnLesson {...page} />
    </LearnFrame>
  )
}
