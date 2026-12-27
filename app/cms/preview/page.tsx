import type { Metadata } from "next"
import { CmsPreview } from "@/components/cms-preview"

/** The right-hand side of the editor at /cms: the page being edited, drawn with the site's own components. */
export const metadata: Metadata = { title: "Preview", robots: { index: false, follow: false } }

export default function Page() {
  return <CmsPreview />
}
