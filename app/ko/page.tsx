import { WorldPage, worldMetadata } from "@/lib/pages/world"

export const metadata = worldMetadata("ko")

export default function Page() {
  return <WorldPage lang="ko" />
}
