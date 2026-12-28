import type { MetadataRoute } from "next"
import { getAllPosts } from "@/lib/blog"
import { isSectionEnabled, readContent } from "@/lib/site-content"
import { siteUrl } from "@/lib/site-url"
import { LEARN_TRACKS } from "@/lib/learn"
import { WORLD_LANGS } from "@/lib/world-langs"
import { isLocalizedPath, languageLinks, localPath } from "@/lib/local-path"
import { publicStudies } from "@/lib/research"

/** News and Learn pages are listed once per language, each entry naming both addresses. */
function bothLanguages(entries: MetadataRoute.Sitemap): MetadataRoute.Sitemap {
  const root = siteUrl()
  return entries.flatMap((entry) => {
    const path = entry.url.slice(root.length)
    if (!isLocalizedPath(path)) return [entry]
    const alternates = { languages: languageLinks(root, path) }
    return [{ ...entry, alternates }, { ...entry, url: root + localPath(path, "zh"), alternates }]
  })
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const content = await readContent({ revalidate: 60 })
  const blogEnabled = isSectionEnabled(content, "blog")
  const aboutEnabled = isSectionEnabled(content, "about")

  // The same address as the pages' canonical links: https://www.tecxmate.com, no trailing slash (lib/site-url.ts).
  // It was the bare domain with a trailing slash, so every entry read "https://tecxmate.com//…" and redirected.
  const rootUrl = siteUrl()

  const staticUrls: MetadataRoute.Sitemap = [
    { 
      url: `${rootUrl}/`, 
      lastModified: new Date(), 
      changeFrequency: "daily", 
      priority: 1 
    },
    // The product pages people should find (Niko, 2026-12-22, launched as SkyTecx; VoiceTecx again at /products/voicetecx since 2026-12-27).
    ...["voicetecx", "voicetecx/support", "voicetecx/whats-new", "voicetecx/enterprise", "bizmap", "voltecx", "coretecx"].map((p) => ({
      url: `${rootUrl}/products/${p}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: p === "voicetecx" ? 0.9 : 0.8,
    })),
<<<<<<< HEAD
    // one page each in other languages (lib/world.ts)
    ...WORLD_LANGS.map((l) => ({ url: `${rootUrl}/${l}`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: 0.7 })),
=======
>>>>>>> origin/main
    { url: `${rootUrl}/services`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.9 },
    {
      url: `${rootUrl}/research/voicetecx`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${rootUrl}/research`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    // TECXMATE Learn: nothing while it is off (lib/features.ts); drafts are never listed
    ...(LEARN_TRACKS.length ? ["", ...LEARN_TRACKS.flatMap((t) => t.lessons.filter((l) => !l.draft).map((l) => `/${l.slug}`))] : []).map((path) => ({
      url: `${rootUrl}/learn${path}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    // One page per public study (lib/research.ts).
    ...publicStudies().map((s) => ({
      url: `${rootUrl}/research/${s.id}`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...(aboutEnabled
      ? [{
          url: `${rootUrl}/about`,
          lastModified: new Date(),
          changeFrequency: "monthly" as const,
          priority: 0.8,
        }]
      : []),
    ...(blogEnabled
      ? [{
          url: `${rootUrl}/blog`,
          lastModified: new Date(),
          changeFrequency: "daily" as const,
          priority: 0.9,
        }]
      : []),
    { 
      url: `${rootUrl}/privacy-policy`, 
      lastModified: new Date(), 
      changeFrequency: "yearly", 
      priority: 0.5 
    },
    { 
      url: `${rootUrl}/terms-of-service`, 
      lastModified: new Date(), 
      changeFrequency: "yearly", 
      priority: 0.5 
    },
    ...(blogEnabled
      ? [{
          url: `${rootUrl}/feed.xml`,
          lastModified: new Date(),
          changeFrequency: "daily" as const,
          priority: 0.8,
        }]
      : []),
  ]

  let postUrls: MetadataRoute.Sitemap = []
  try {
    if (!blogEnabled) return bothLanguages(staticUrls)

    const posts = await getAllPosts()
    postUrls = posts.map((p) => ({
      url: `${rootUrl}/blog/${encodeURIComponent(p.slug)}`,
      lastModified: new Date(p.date),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }))
  } catch (e) {
    console.error("Error generating sitemap:", e)
    // ignore and return static urls
  }

  return bothLanguages([...staticUrls, ...postUrls])
}

