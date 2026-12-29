import { WorldPage, worldMetadata } from "@/lib/pages/world"

export const metadata = worldMetadata("ja")

export default function Page() {
  return <WorldPage lang="ja" />
}
