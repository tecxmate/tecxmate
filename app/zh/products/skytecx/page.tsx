import { SkyTecxStory } from "@/components/skytecx-story"
import { ProductPage, productMetadata } from "@/lib/pages/products"
import { productSpec } from "@/lib/product-specs"

export const metadata = productMetadata("skytecx", "zh")

export default function Page() {
  return (
    <ProductPage id="skytecx" lang="zh">
      <SkyTecxStory spec={productSpec("voicetecx")!} />
    </ProductPage>
  )
}
