import { RoboTecxStory } from "@/components/robotecx-story"
import { ProductPage, productMetadata } from "@/lib/pages/products"
import { productSpec } from "@/lib/product-specs"

export const metadata = productMetadata("robotecx", "zh")

export default function Page() {
  return (
    <ProductPage id="robotecx" lang="zh">
      <RoboTecxStory spec={productSpec("robotecx")!} />
    </ProductPage>
  )
}
