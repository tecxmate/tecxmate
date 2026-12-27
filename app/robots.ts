import type { MetadataRoute } from "next"
import { siteUrl } from "@/lib/site-url"

export default function robots(): MetadataRoute.Robots {
  // The host the site is served on, as in the canonical links (lib/site-url.ts); the bare domain redirects to it.
  const rootUrl = siteUrl()
  
  return {
    rules: [
      {
      userAgent: "*",
      allow: "/",
        disallow: ["/_next/", "/api/"],
      },
      {
        userAgent: "Googlebot",
        allow: "/",
        disallow: ["/_next/", "/api/"],
      },
      {
        userAgent: "Bingbot",
        allow: "/",
        disallow: ["/_next/", "/api/"],
    },
    ],
    sitemap: `${rootUrl}/sitemap.xml`,
    host: rootUrl, // Bing requirement - helps with indexing
  }
}


