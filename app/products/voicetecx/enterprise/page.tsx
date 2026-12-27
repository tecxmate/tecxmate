import { VoiceTecxEnterprise } from "@/components/voicetecx-enterprise"
import { ProductPage, productMetadata } from "@/lib/pages/products"

export const metadata = productMetadata("enterprise", "en")

export default function Page() {
  return (
    <ProductPage id="enterprise" lang="en">
      <VoiceTecxEnterprise />
    </ProductPage>
  )
}
