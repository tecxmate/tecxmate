import { RoboTecxStory } from "@/components/robotecx-story"
import { ProductPage, productMetadata } from "@/lib/pages/products"
import { productSpec } from "@/lib/product-specs"

export const metadata = productMetadata("robotecx", "en")

export default function Page() {
  return (
    <ProductPage id="robotecx" lang="en">
      <RoboTecxStory spec={productSpec("robotecx")!} />
    </ProductPage>
  )
}
