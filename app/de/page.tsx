import { WorldPage, worldMetadata } from "@/lib/pages/world"

export const metadata = worldMetadata("de")

export default function Page() {
  return <WorldPage lang="de" />
}
