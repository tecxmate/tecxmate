import { newsSlugs } from "@/lib/news"
import { NewsPostPage, newsPostMetadata } from "@/lib/pages/news"

type Props = { params: Promise<{ slug: string }> }

// Every post is built ahead of time and served from the build on Cloudflare (open-next.config.ts). An address that is
// not a post is rendered on request and answers the not-found page.
export function generateStaticParams() {
  return newsSlugs().map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props) {
  return newsPostMetadata((await params).slug, "zh")
}

export default async function Page({ params }: Props) {
  return <NewsPostPage slug={(await params).slug} lang="zh" />
}
