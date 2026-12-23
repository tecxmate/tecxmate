import { SkyTecxWhatsNew } from "@/components/skytecx-whats-new"
import { ProductPage, productMetadata } from "@/lib/pages/products"

export const metadata = productMetadata("whatsNew", "zh")

export default function Page() {
  return (
    <ProductPage id="whatsNew" lang="zh">
      <SkyTecxWhatsNew />
    </ProductPage>
  )
}
