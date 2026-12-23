import { ProductStoryPage } from "@/components/product-story-page"
import { ProductPage, productMetadata } from "@/lib/pages/products"
import { productSpec } from "@/lib/product-specs"

export const metadata = productMetadata("bizmap", "zh")

export default function Page() {
  return (
    <ProductPage id="bizmap" lang="zh">
      <ProductStoryPage spec={productSpec("tecxmap")!} />
    </ProductPage>
  )
}
