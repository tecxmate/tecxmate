import { VoiceTecxLegalContent } from "@/components/voicetecx-legal-content"
import { ProductPage, productMetadata } from "@/lib/pages/products"

export const metadata = productMetadata("terms", "zh")

export default function Page() {
  return (
    <ProductPage id="terms" lang="zh">
      <VoiceTecxLegalContent doc="terms" />
    </ProductPage>
  )
}
