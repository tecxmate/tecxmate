import { WorldPage, worldMetadata } from "@/lib/pages/world"

export const metadata = worldMetadata("fr")

export default function Page() {
  return <WorldPage lang="fr" />
}
