import { ProductStoryPage } from "@/components/product-story-page"
import { ProductPage, productMetadata } from "@/lib/pages/products"
import { productSpec } from "@/lib/product-specs"

export const metadata = productMetadata("voltecx", "en")

export default function Page() {
  return (
    <ProductPage id="voltecx" lang="en">
      <ProductStoryPage spec={productSpec("voltecx")!} />
    </ProductPage>
  )
}
