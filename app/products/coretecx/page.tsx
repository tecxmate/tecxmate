import { ProductStoryPage } from "@/components/product-story-page"
import { ProductPage, productMetadata } from "@/lib/pages/products"
import { productSpec } from "@/lib/product-specs"

export const metadata = productMetadata("coretecx", "en")

export default function Page() {
  return (
    <ProductPage id="coretecx" lang="en">
      <ProductStoryPage spec={productSpec("coretecx")!} />
    </ProductPage>
  )
}
