import { ProductStoryPage } from "@/components/product-story-page"
import { ProductPage, productMetadata } from "@/lib/pages/products"
import { productSpec } from "@/lib/product-specs"

export const metadata = productMetadata("voltecx", "zh")

export default function Page() {
  return (
    <ProductPage id="voltecx" lang="zh">
      <ProductStoryPage spec={productSpec("voltecx")!} />
    </ProductPage>
  )
}
