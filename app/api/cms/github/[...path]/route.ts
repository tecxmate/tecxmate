import { NextRequest, NextResponse } from "next/server"
import { cmsSession } from "@/lib/cms-auth"
import { CMS_BRANCH, CMS_REPO, checkCmsRequest, isWritablePath } from "@/lib/cms-guard"

export const dynamic = "force-dynamic"

const API = "https://api.github.com"
const deny = (status: number, message: string) => NextResponse.json({ message }, { status })

type Entry = { path: string; mode: string; type: string; sha: string }

/**
 * Does this commit change only content, compared with where it left main? A branch can point at any commit, also one made
 * outside the editor (the repository is public), so the server compares the two versions file by file. Commits are named by
 * their hash, so the answer cannot change afterwards. A plain line of commits only: a merge commit can undo changes on main unseen.
 */
async function onlyContent(sha: string, headers: Record<string, string>): Promise<boolean> {
  const get = async (path: string) => {
    const res = await fetch(`${API}/repos/${CMS_REPO}/${path}`, { headers: { ...headers, Accept: "application/vnd.github+json" }, cache: "no-store" })
    return res.ok ? res.json() : null
  }
  const line = await get(`compare/${CMS_BRANCH}...${sha}`)
  const base = line?.merge_base_commit?.sha
  if (!base || line.commits.length !== line.total_commits || !line.commits.every((c: { parents: unknown[] }) => c.parents.length === 1)) return false
  const [before, after] = await Promise.all([get(`git/trees/${base}?recursive=1`), get(`git/trees/${sha}?recursive=1`)])
  if (!before?.tree || !after?.tree || before.truncated !== false || after.truncated !== false) return false
  const files = (tree: Entry[]) => new Map(tree.filter((e) => e.type !== "tree").map((e) => [e.path, e]))
  const old = files(before.tree), now = files(after.tree)
  return [...new Set([...old.keys(), ...now.keys()])].every((path) => {
    const a = old.get(path), b = now.get(path)
    if (a && b && a.sha === b.sha && a.mode === b.mode) return true
    return isWritablePath(path) && (!b || (b.type === "blob" && b.mode === "100644")) // plain files: no links, no other repositories
  })
}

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
    if (path.endsWith("/merge")) {
      if (!(await onlyContent(data.head.sha, headers))) return deny(403, "Not allowed: that draft changes more than content files")
      // publish exactly the version that was looked at
      text = JSON.stringify({ commit_message: body?.commit_message, sha: data.head.sha, merge_method: "squash" })
      headers["Content-Type"] = "application/json"
    }
  }
  // Also when a draft is saved: code on a branch could already run in a build, before anyone publishes it.
  if (verdict.checkCommit && !(await onlyContent(verdict.checkCommit, headers)))
    return deny(403, "Not allowed: that draft changes more than content files")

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
