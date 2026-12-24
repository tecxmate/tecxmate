import { NextRequest, NextResponse } from "next/server"
import { cmsSession } from "@/lib/cms-auth"
import { CMS_BRANCH, CMS_REPO, checkCmsRequest, isWritablePath } from "@/lib/cms-guard"

export const dynamic = "force-dynamic"

const API = "https://api.github.com"
const deny = (status: number, message: string) => NextResponse.json({ message }, { status })

/** Forwards the editor's GitHub calls with the server's token, inside the limits of lib/cms-guard.ts. */
async function handle(request: NextRequest) {
  const auth = (request.headers.get("authorization") ?? "").replace(/^(token|bearer)\s+/i, "")
  const session = cmsSession(auth)
  if (!session) return deny(401, "Bad credentials")
  const token = process.env.CMS_GITHUB_TOKEN?.trim()
  if (!token) return deny(503, "CMS_GITHUB_TOKEN is not set on the server")

  const url = new URL(request.url)
  const raw = url.pathname.slice("/api/cms/github".length)
  let path: string
  try {
    path = decodeURIComponent(raw)
  } catch {
    return deny(400, "Bad path")
  }
  let text = ["GET", "HEAD"].includes(request.method) ? "" : await request.text()
  let body = null
  try {
    body = text ? JSON.parse(text) : null
  } catch {
    return deny(400, "Bad JSON")
  }

  const verdict = checkCmsRequest(request.method, path, body)
  if (!verdict.ok) return deny(403, `Not allowed: ${verdict.reason}`)

  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
    Accept: request.headers.get("accept") ?? "application/vnd.github+json",
    "User-Agent": "tecxmate-cms",
    "X-GitHub-Api-Version": "2022-11-28",
  }
  if (text) headers["Content-Type"] = "application/json"

  // The editor signs in with a password, not a GitHub account; it has no user of its own.
  if (path === "/user") return NextResponse.json({ login: "tecxmate-editor", name: "TECXMATE editor", id: 0 })

  if (verdict.checkMerge) {
    const pr = await fetch(`${API}/repos/${CMS_REPO}/pulls/${verdict.checkMerge}`, { headers, cache: "no-store" })
    const data = pr.ok ? await pr.json() : null
    const own = data?.head?.repo?.full_name === CMS_REPO && data?.head?.ref?.startsWith("cms/") && data?.base?.ref === CMS_BRANCH
    if (!own) return deny(403, "Not allowed: that draft was not made in the editor")
    // A branch can point at any commit, also one made outside the editor. So look at what is really being published,
    // and publish exactly the version that was looked at.
    if (path.endsWith("/merge")) {
      const list = await fetch(`${API}/repos/${CMS_REPO}/pulls/${verdict.checkMerge}/files?per_page=100`, { headers, cache: "no-store" })
      const files: { filename: string; previous_filename?: string }[] = list.ok ? await list.json() : []
      const fine = files.length > 0 && files.length === data.changed_files &&
        files.every((f) => isWritablePath(f.filename) && (!f.previous_filename || isWritablePath(f.previous_filename)))
      if (!fine) return deny(403, "Not allowed: that draft changes more than content files")
      text = JSON.stringify({ ...(body ?? {}), sha: data.head.sha })
      headers["Content-Type"] = "application/json"
    }
  }

  if (!["GET", "HEAD"].includes(request.method))
    console.log(JSON.stringify({ message: "editor change", admin: session.sub ?? "password", method: request.method, path }))
  const res = await fetch(API + raw + url.search, {
    method: request.method,
    headers,
    body: text || undefined,
    cache: "no-store",
  })
  const out = new Headers({ "Cache-Control": "no-store" })
  for (const h of ["content-type", "link", "etag"]) if (res.headers.get(h)) out.set(h, res.headers.get(h)!)
  return new NextResponse(res.status === 204 ? null : res.body, { status: res.status, headers: out })
}

export { handle as GET, handle as POST, handle as PUT, handle as PATCH, handle as DELETE }
