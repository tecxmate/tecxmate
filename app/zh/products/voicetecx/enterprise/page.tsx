import { VoiceTecxEnterprise } from "@/components/voicetecx-enterprise"
import { ProductPage, productMetadata } from "@/lib/pages/products"

export const metadata = productMetadata("enterprise", "zh")

export default function Page() {
  return (
    <ProductPage id="enterprise" lang="zh">
      <VoiceTecxEnterprise />
    </ProductPage>
  )
}
