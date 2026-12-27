import { VoiceTecxLegalContent } from "@/components/voicetecx-legal-content"
import { ProductPage, productMetadata } from "@/lib/pages/products"

export const metadata = productMetadata("refund", "zh")

export default function Page() {
  return (
    <ProductPage id="refund" lang="zh">
      <VoiceTecxLegalContent doc="refund" />
    </ProductPage>
  )
}
