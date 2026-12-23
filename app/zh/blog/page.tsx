import { NewsListPage, newsListMetadata } from "@/lib/pages/news"

export const metadata = newsListMetadata("zh")

export default function Page() {
  return <NewsListPage lang="zh" />
}
