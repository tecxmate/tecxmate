import { defineCloudflareConfig } from "@opennextjs/cloudflare"
import { getCloudflareContext } from "@opennextjs/cloudflare"
import staticAssets from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache"

/**
 * News pages are served as they were built; every other page renders on each request, as before.
 *
 * Without an incremental cache, OpenNext renders even a page Next.js built ahead of time on every request, so /blog
 * and each post took about a second to start arriving. The posts live in this repository (content/news),
 * so the pages built at deploy time are the current ones. This cache answers only /blog and /blog/<slug>, from the
 * built pages that `opennextjs-cloudflare deploy` copies into the Worker's static assets (it copies them because this
 * cache carries the static-assets cache's name). Every other key misses, exactly like OpenNext's default "dummy"
 * cache, so the admin-edited pages keep reading their content on each request. Nothing is ever written.
 *
 * The admin's switch for the News section (Visibility, "blog") still works: the build cannot see it, so before serving
 * a built page this reads it from the site content in R2 (as lib/site-content.ts does, at most once a minute per
 * Worker instance). While the section is off, the page renders on request and answers not-found, as before.
 */
class CacheMiss extends Error {
  // Shaped like OpenNext's IgnorableError, which its default cache throws: a miss, not logged as a fault.
  __openNextInternal = true
  canIgnore = true
  logLevel = 0
  constructor(message: string) {
    super(message)
    this.name = "IgnorableError"
  }
}

// Since Next.js 15.5.27 a page's key starts with the route that owns it: route-cache/APP_PAGE/<hash>/$/blog/<slug>.
const NEWS_PAGE = /^\/?(route-cache\/APP_PAGE\/[0-9a-f]{64}\/\$\/)?(zh\/)?blog(\/[^/]+)?$/
// TECXMATE Learn and the product pages are built the same way, from content/learn and content/products
const BUILT_PAGE = /^\/?(route-cache\/APP_PAGE\/[0-9a-f]{64}\/\$\/)?(zh\/)?(learn(\/[^/]+)?|products\/(?!voicetecx\/download).+)$/

type Bucket = { get(key: string): Promise<{ json<T>(): Promise<T> } | null> }

let newsSwitch: { enabled: boolean; readAt: number } | null = null

async function newsSectionEnabled(): Promise<boolean> {
  if (process.env.STORAGE_BACKEND !== "r2") return true
  if (newsSwitch && Date.now() - newsSwitch.readAt < 60_000) return newsSwitch.enabled
  let enabled = true // as lib/site-content.ts: content that cannot be read counts as the defaults, News on
  try {
    const bucket = (getCloudflareContext().env as unknown as { SITE_BUCKET?: Bucket }).SITE_BUCKET
    const stored = await bucket?.get("site-content/content.json")
    const content = stored ? await stored.json<{ settings?: { sections?: { blog?: boolean } } }>() : null
    enabled = content?.settings?.sections?.blog !== false
  } catch {
    // keep the default
  }
  newsSwitch = { enabled, readAt: Date.now() }
  return enabled
}

type Cache = typeof staticAssets

const newsPagesFromBuild: Pick<Cache, "name" | "get" | "set" | "delete"> = {
  name: staticAssets.name,
  get: (async (key, cacheType) => {
    if (cacheType === "fetch" || cacheType === "composable" || !(NEWS_PAGE.test(key) || BUILT_PAGE.test(key))) {
      throw new CacheMiss("Only News, Learn and product pages are served from the build")
    }
    if (NEWS_PAGE.test(key) && !(await newsSectionEnabled())) throw new CacheMiss("The News section is switched off")
    return staticAssets.get(key, cacheType)
  }) as Cache["get"],
  async set() {
    throw new CacheMiss("The built pages are read-only")
  },
  async delete() {
    throw new CacheMiss("The built pages are read-only")
  },
}

export default defineCloudflareConfig({
  incrementalCache: async () => newsPagesFromBuild,
})
