import { VoiceTecxLegalContent } from "@/components/voicetecx-legal-content"
import { ProductPage, productMetadata } from "@/lib/pages/products"

export const metadata = productMetadata("terms", "en")

export default function Page() {
  return (
    <ProductPage id="terms" lang="en">
      <VoiceTecxLegalContent doc="terms" />
    </ProductPage>
  )
}
