import { VoiceTecxLegalContent } from "@/components/voicetecx-legal-content"
import { ProductPage, productMetadata } from "@/lib/pages/products"

export const metadata = productMetadata("privacy", "zh")

export default function Page() {
  return (
    <ProductPage id="privacy" lang="zh">
      <VoiceTecxLegalContent doc="privacy" />
    </ProductPage>
  )
}
