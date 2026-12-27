import { ProductStoryPage } from "@/components/product-story-page"
import { ProductPage, productMetadata } from "@/lib/pages/products"
import { productSpec } from "@/lib/product-specs"

export const metadata = productMetadata("bizmap", "en")

export default function Page() {
  return (
    <ProductPage id="bizmap" lang="en">
      <ProductStoryPage spec={productSpec("tecxmap")!} />
    </ProductPage>
  )
}
