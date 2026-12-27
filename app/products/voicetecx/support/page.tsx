import { SkyTecxSupport } from "@/components/skytecx-support"
import { ProductPage, productMetadata } from "@/lib/pages/products"

export const metadata = productMetadata("support", "en")

export default function Page() {
  return (
    <ProductPage id="support" lang="en">
      <SkyTecxSupport />
    </ProductPage>
  )
}
