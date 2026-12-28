import { ServicesPage, servicesMetadata } from "@/lib/pages/services"

export const metadata = servicesMetadata("zh")

export default function Page() {
  return <ServicesPage lang="zh" />
}
