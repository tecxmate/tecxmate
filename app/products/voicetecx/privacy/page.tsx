import { VoiceTecxLegalContent } from "@/components/voicetecx-legal-content"
import { ProductPage, productMetadata } from "@/lib/pages/products"

export const metadata = productMetadata("privacy", "en")

export default function Page() {
  return (
    <ProductPage id="privacy" lang="en">
      <VoiceTecxLegalContent doc="privacy" />
    </ProductPage>
  )
}
