import { NextResponse, type NextRequest } from "next/server"
import { isAdmin, isAdminConfigured } from "@/lib/admin-auth"
import { bucket, useR2 } from "@/lib/storage"
import { LEADS_PREFIX } from "@/lib/quote"

type ListedObject = { key: string }
type ListingBucket = {
  list(opts: { prefix: string; cursor?: string; limit?: number }): Promise<{ objects: ListedObject[]; truncated: boolean; cursor?: string }>
  get(key: string): Promise<{ text(): Promise<string> } | null>
}

/**
 * GET: the quote requests saved in R2 (private/leads/), newest first, for /admin/leads. Admin password only; these
 * hold people's names, emails and phone numbers.
 */
export async function GET(request: NextRequest) {
  if (!isAdminConfigured()) return NextResponse.json({ error: "Admin is not configured" }, { status: 503 })
  if (!(await isAdmin(request))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  if (!useR2()) return NextResponse.json({ leads: [], note: "Saved requests live in R2, which this host does not use." })

  const b = (await bucket()) as unknown as ListingBucket
  const keys: string[] = []
  let cursor: string | undefined
  do {
    const page = await b.list({ prefix: LEADS_PREFIX, cursor, limit: 1000 })
    keys.push(...page.objects.map((o) => o.key))
    cursor = page.truncated ? page.cursor : undefined
  } while (cursor && keys.length < 5000)

  // keys carry the time they arrived, so sorting them sorts the requests
  const newest = keys.sort().reverse().slice(0, 200)
  const leads = await Promise.all(
    newest.map(async (key) => {
      try {
        const obj = await b.get(key)
        return obj ? { key, ...JSON.parse(await obj.text()) } : null
      } catch {
        return { key, error: "Could not read this request" }
      }
    }),
  )
  return NextResponse.json({ leads: leads.filter(Boolean), total: keys.length })
}
