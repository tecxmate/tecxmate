import type { MetadataRoute } from "next"

// AI search and assistant crawlers, named so the site's policy is explicit: they may read the public pages
// (Niko, 2026-12-01: AI assistants should be able to find and recommend VoiceTecx).
const AI_CRAWLERS = [
  "GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "PerplexityBot",
  "Google-Extended", "Applebot-Extended", "CCBot",
]

export default function robots(): MetadataRoute.Robots {
  // Use root domain (without www) for better compatibility with Bing and consistency
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://tecxmate.com"
  // Remove www if present to ensure consistent canonical URL
  const rootUrl = baseUrl.replace(/^https?:\/\/(www\.)?/, 'https://')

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
      {
        userAgent: AI_CRAWLERS,
        allow: "/",
        disallow: ["/_next/", "/api/"],
      },
    ],
    sitemap: `${rootUrl}/sitemap.xml`,
    host: rootUrl, // Bing requirement - helps with indexing
  }
}
