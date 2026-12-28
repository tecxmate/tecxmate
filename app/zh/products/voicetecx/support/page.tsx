import { SkyTecxSupport } from "@/components/skytecx-support"
import { ProductPage, productMetadata } from "@/lib/pages/products"

export const metadata = productMetadata("support", "zh")

export default function Page() {
  return (
    <ProductPage id="support" lang="zh">
      <SkyTecxSupport />
    </ProductPage>
  )
}
