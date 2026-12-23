import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { LearnFrame, LearnOverview } from "@/components/learn"
import { LEARN_TRACKS } from "@/lib/learn"
import { SHARE_IMAGE, siteUrl } from "@/lib/site-url"

const url = `${siteUrl()}/learn`
const title = "TECXMATE Learn: free AI recipes for work"
const description = "Free recipes for doing real work with AI in Taiwan, in English and Traditional Chinese: step by step, with the exact prompt to copy."
const images = [{ url: `${siteUrl()}${SHARE_IMAGE.path}`, width: SHARE_IMAGE.width, height: SHARE_IMAGE.height, alt: "TECXMATE" }]

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: url },
  openGraph: { title, description, url, siteName: "TECXMATE", type: "website", images },
  twitter: { card: "summary_large_image", title, description, images },
}

export default function LearnPage() {
  if (LEARN_TRACKS.length === 0) notFound()
  return (
    <LearnFrame tracks={LEARN_TRACKS}>
      <LearnOverview tracks={LEARN_TRACKS} />
    </LearnFrame>
  )
}
