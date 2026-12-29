import { siteUrl } from "@/lib/site-url"
import { getAllPosts } from "@/lib/blog"
import { isSectionEnabled, readContent } from "@/lib/site-content"

// XML attribute escaping for URLs
const attr = (value: string) => value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;")

const IMAGE_TYPES: Record<string, string> = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp" }

// media:content, not enclosure: an RSS enclosure needs the file's byte length, which a post does not carry
function media(baseUrl: string, image: string) {
  const url = new URL(image, `${baseUrl}/`)
  const type = IMAGE_TYPES[url.pathname.split(".").pop()?.toLowerCase() ?? ""]
  return `<media:content url="${attr(url.href)}" medium="image"${type ? ` type="${type}"` : ""}/>`
}

export async function GET() {
  const baseUrl = siteUrl()
  const content = await readContent({ revalidate: 60 })
  if (!isSectionEnabled(content, "blog")) {
    return new Response("Blog feed is disabled.", { status: 404 })
  }

  const posts = await getAllPosts()

  const rss = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>TECXMATE Blog</title>
    <description>News from TECXMATE, which builds frontier AI products and brings AI into companies.</description>
    <link>${baseUrl}/blog</link>
    <atom:link href="${baseUrl}/feed.xml" rel="self" type="application/rss+xml"/>
    <language>en-US</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <pubDate>${new Date().toUTCString()}</pubDate>
    <ttl>60</ttl>
    <image>
      <url>${baseUrl}/graphics/tecxmate-logo-cropped.png</url>
      <title>TECXMATE Blog</title>
      <link>${baseUrl}/blog</link>
    </image>
    ${posts.map((post) => `
    <item>
      <title><![CDATA[${post.title}]]></title>
      <description><![CDATA[${post.excerpt}]]></description>
      <link>${baseUrl}/blog/${encodeURIComponent(post.slug)}</link>
      <guid isPermaLink="true">${baseUrl}/blog/${encodeURIComponent(post.slug)}</guid>
      <pubDate>${new Date(post.date).toUTCString()}</pubDate>
      <category><![CDATA[${post.category}]]></category>
      ${post.coverImage ? media(baseUrl, post.coverImage) : ''}
    </item>
    `).join('')}
  </channel>
</rss>`

  return new Response(rss, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  })
}
