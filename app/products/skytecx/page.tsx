import { SkyTecxStoryPage } from "@/components/voicetecx-content"
import { ProductPage, productMetadata } from "@/lib/pages/products"
import { productSpec } from "@/lib/product-specs"

export const metadata = productMetadata("skytecx", "en")

export default function Page() {
  return (
    <ProductPage id="skytecx" lang="en">
      <SkyTecxStoryPage spec={productSpec("voicetecx")!} />
    </ProductPage>
  )
}
