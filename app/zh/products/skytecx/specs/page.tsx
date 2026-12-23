import { SkyTecxDetails } from "@/components/skytecx-story"
import { ProductPage, productMetadata } from "@/lib/pages/products"
import { productSpec } from "@/lib/product-specs"

export const metadata = productMetadata("specs", "zh")

export default function Page() {
  return (
    <ProductPage id="specs" lang="zh">
      <SkyTecxDetails spec={productSpec("voicetecx")!} />
    </ProductPage>
  )
}
