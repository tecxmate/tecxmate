import { learnSlugs } from "@/lib/learn"
import { LessonPage, lessonMetadata } from "@/lib/pages/learn"

type Props = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  return learnSlugs().map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props) {
  return lessonMetadata((await params).slug, "zh")
}

export default async function Page({ params }: Props) {
  return <LessonPage slug={(await params).slug} lang="zh" />
}
