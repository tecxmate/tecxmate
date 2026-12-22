import { bucket, useR2 } from "@/lib/storage"

/**
 * Full research papers (PDF), kept in R2 under research/papers/ and served here at /research/papers/<file>.
 * Files are versioned by name (voicetecx-benchmark-v1.pdf) and a version is never overwritten, so they cache for a
 * year. Naming and upload steps: docs/RESEARCH_PAPERS.md.
 */
const NAME = /^[a-z0-9-]+\.pdf$/

const notFound = () => new Response("Not found", { status: 404, headers: { "cache-control": "no-store" } })

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params
  if (!NAME.test(file)) return notFound()
  // No R2 here (local dev, or the Vercel build): nothing to serve.
  if (!useR2()) return notFound()
  let obj: Awaited<ReturnType<Awaited<ReturnType<typeof bucket>>["get"]>>
  try {
    obj = await (await bucket()).get(`research/papers/${file}`)
  } catch {
    return notFound()
  }
  if (!obj) return notFound()
  return new Response(obj.body, {
    headers: {
      "content-type": "application/pdf",
      "content-disposition": `inline; filename="${file}"`,
      "cache-control": "public, max-age=31536000, immutable",
      "x-content-type-options": "nosniff",
    },
  })
}
