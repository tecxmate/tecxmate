import { VoiceTecxLegalContent } from "@/components/voicetecx-legal-content"
import { ProductPage, productMetadata } from "@/lib/pages/products"

export const metadata = productMetadata("refund", "en")

export default function Page() {
  return (
    <ProductPage id="refund" lang="en">
      <VoiceTecxLegalContent doc="refund" />
    </ProductPage>
  )
}
