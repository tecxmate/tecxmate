// The Worker's entry: the films, then the site that OpenNext built (wrangler.jsonc, wrangler.preview.jsonc).
//
// The films of our products are in the R2 bucket, films/. They are not in public/: a file there may have 25 MiB at most,
// and is sent without byte ranges, which Safari needs to play a video at all. They are answered here and not by a route
// of the site, because a route's answer loses its Content-Length on the way out, and iPhones can be strict about it.
import site from "./.open-next/worker.js"

export * from "./.open-next/worker.js"

/** A film that changes gets a new name: browsers keep it for a year. */
const HEADERS = { "content-type": "video/mp4", "accept-ranges": "bytes", "cache-control": "public, max-age=31536000, immutable", "x-content-type-options": "nosniff" }

async function film(request, env, name) {
  if (request.method !== "GET" && request.method !== "HEAD") return new Response(null, { status: 405, headers: { allow: "GET, HEAD" } })
  const key = `films/${name}`
  const size = (await env.SITE_BUCKET.head(key))?.size
  if (!size) return new Response("Not found", { status: 404 })
  let start = 0, end = size - 1, status = 200
  // One range, as every browser asks for a video: 0-, 500-999 or -500. Anything else gets the whole film.
  const m = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("range") ?? "")
  if (m && (m[1] || m[2])) {
    start = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2]))
    if (m[1] && m[2]) end = Math.min(end, Number(m[2]))
    if (start > end) return new Response(null, { status: 416, headers: { "content-range": `bytes */${size}` } })
    status = 206
  }
  const length = end - start + 1
  const headers = { ...HEADERS, "content-length": String(length), ...(status === 206 ? { "content-range": `bytes ${start}-${end}/${size}` } : {}) }
  if (request.method === "HEAD") return new Response(null, { status, headers })
  const part = await env.SITE_BUCKET.get(key, { range: { offset: start, length } })
  if (!part) return new Response("Not found", { status: 404 })
  // the only stream whose length the Worker sends along
  const { readable, writable } = new FixedLengthStream(length)
  part.body.pipeTo(writable).catch(() => {}) // the visitor left or jumped to another place
  return new Response(readable, { status, headers })
}

export default {
  async fetch(request, env, ctx) {
    const name = /^\/films\/([a-z0-9-]+\.mp4)$/.exec(new URL(request.url).pathname)?.[1]
    return name ? film(request, env, name) : site.fetch(request, env, ctx)
  },
}
