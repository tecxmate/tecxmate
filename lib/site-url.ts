/**
 * The site's own address for canonical links, Open Graph and structured data.
 *
 * NEXT_PUBLIC_SITE_URL is also set at runtime on the Worker, where it was "https://tecxmate.com/": pages then
 * printed "https://tecxmate.com//about" and an og:image on the bare domain, which 308-redirects to www. Search and
 * link previews got a double slash and a redirect (Niko, 2026-12-20, a squashed X in Google). This trims the
 * trailing slash and uses www, the host the site is served on.
 */
export function siteUrl(): string {
  const raw = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.tecxmate.com").trim().replace(/\/+$/, "")
  return raw.replace(/^https?:\/\/tecxmate\.com$/i, "https://www.tecxmate.com")
}

export const SITE_URL = siteUrl()

/** The 1200×630 share picture: the tecxmate X at its true shape on white, for og:image and twitter:image. */
export const SHARE_IMAGE = { path: "/graphics/tecxmate-share.png", width: 1200, height: 630 } as const
