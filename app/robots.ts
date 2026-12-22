import type { MetadataRoute } from "next"
import { siteUrl } from "@/lib/site-url"

export default function robots(): MetadataRoute.Robots {
  // The address the site is served on (www, no trailing slash), as in canonical links.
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
    host: rootUrl,
  }
}


