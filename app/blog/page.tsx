import { NewsListPage, newsListMetadata } from "@/lib/pages/news"

export const metadata = newsListMetadata("en")

export default function Page() {
  return <NewsListPage lang="en" />
}
