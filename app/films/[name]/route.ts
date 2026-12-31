import { bucket, useR2 } from "@/lib/storage"

/**
 * The films of our products, from the R2 bucket's films/ folder. They are not in public/: a file there may have 25 MiB at
 * most, and it is sent without byte ranges, which Safari needs to play a video at all. A film that changes gets a new
 * name, because browsers keep it for a year.
 */
type Part = { size: number; body: ReadableStream }
type Films = { head(key: string): Promise<{ size: number } | null>; get(key: string, opts?: { range: { offset: number; length: number } }): Promise<Part | null> }

export async function GET(req: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params
  if (!useR2() || !/^[a-z0-9-]+\.mp4$/.test(name)) return new Response("Not found", { status: 404 })
  const films = (await bucket()) as unknown as Films
  const key = `films/${name}`
  const size = (await films.head(key))?.size
  if (!size) return new Response("Not found", { status: 404 })
  const headers: Record<string, string> = { "content-type": "video/mp4", "accept-ranges": "bytes", "cache-control": "public, max-age=31536000, immutable" }

  // One range, as every browser asks for a video: 0-, 500-999 or -500. Anything else gets the whole film.
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get("range") ?? "")
  if (m && (m[1] || m[2])) {
    const start = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2]))
    const end = m[1] && m[2] ? Math.min(size - 1, Number(m[2])) : size - 1
    if (start > end) return new Response(null, { status: 416, headers: { "content-range": `bytes */${size}` } })
    const part = await films.get(key, { range: { offset: start, length: end - start + 1 } })
    if (!part) return new Response("Not found", { status: 404 })
    return new Response(part.body, { status: 206, headers: { ...headers, "content-range": `bytes ${start}-${end}/${size}`, "content-length": String(end - start + 1) } })
  }
  const all = await films.get(key)
  return all ? new Response(all.body, { headers: { ...headers, "content-length": String(size) } }) : new Response("Not found", { status: 404 })
}
