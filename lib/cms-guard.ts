/**
 * What an editor login may do on GitHub, through /api/cms/github. The server's GitHub token could write any file;
 * these rules hold the editor to content files and to its own drafts (branches under cms/).
 */
export const CMS_REPO = "tecxmate/tecxmate"
export const CMS_BRANCH = "main"
const BASE = `/repos/${CMS_REPO}`
/** Folders the editor may write to. Everything else in the repository is code. */
const WRITABLE = ["content/pages/", "content/products/", "content/news/", "content/learn/", "public/uploads/", "public/learn/samples/"]

/** Files under public/ are served from our own address, so nothing there may be able to run a script (html, svg, xml). */
const PUBLIC_TYPES = /\.(png|jpe?g|gif|webp|avif|pdf|mp4|webm|csv|xlsx|docx|pptx|txt)$/i

export const isWritablePath = (path: string) =>
  WRITABLE.some((dir) => path.startsWith(dir)) && !path.split("/").includes("..") && !path.includes("\\") &&
  (!path.startsWith("public/") || PUBLIC_TYPES.test(path))

type Verdict = { ok: true; checkMerge?: number; checkCommit?: string } | { ok: false; reason: string }
const no = (reason: string): Verdict => ({ ok: false, reason })
const yes: Verdict = { ok: true }

type Tree = { tree?: { path?: string; type?: string; mode?: string }[] }
type Body = Tree & { ref?: string; sha?: string; force?: boolean; head?: string; base?: string }

/** `path` is the decoded GitHub API path, e.g. /repos/tecxmate/tecxmate/git/trees. */
export function checkCmsRequest(method: string, path: string, body: Body | null): Verdict {
  if (path.split("/").includes("..") || path.includes("\\") || path.includes("//")) return no("path")
  if (method === "GET" || method === "HEAD") {
    // /users/<name> is a public profile: the editor shows who last saved
    return path === "/user" || /^\/users\/[\w-]+$/.test(path) || path === BASE || path.startsWith(`${BASE}/`) ? yes : no("path")
  }
  if (!path.startsWith(`${BASE}/`)) return no("path")
  const rest = path.slice(BASE.length)
  const b = body ?? {}

  if (method === "POST" && rest === "/git/blobs") return yes
  if (method === "POST" && rest === "/git/trees") {
    const entries = b.tree ?? []
    // plain files only: no folders swapped in by hash, no links
    return entries.length > 0 && entries.every((e) => e.type === "blob" && e.mode === "100644" && isWritablePath(e.path ?? ""))
      ? yes
      : no("only content files can be changed here")
  }
  if (method === "POST" && rest === "/git/commits") return yes
  // a branch may only point at a commit the caller has looked at
  const commit = /^[0-9a-f]{40}$/.test(b.sha ?? "") ? b.sha : undefined
  if (method === "POST" && rest === "/git/refs")
    return (b.ref ?? "").startsWith("refs/heads/cms/") && commit ? { ok: true, checkCommit: commit } : no("branch")

  const ref = rest.match(/^\/git\/refs\/heads\/(.+)$/)?.[1]
  if (ref && method === "DELETE") return ref.startsWith("cms/") ? yes : no("branch")
  if (ref && method === "PATCH") return ref.startsWith("cms/") && commit ? { ok: true, checkCommit: commit } : no("branch")

  if (method === "POST" && rest === "/pulls") {
    const head = (b.head ?? "").replace(/^tecxmate:/, "")
    return head.startsWith("cms/") && b.base === CMS_BRANCH ? yes : no("branch")
  }
  // these name a pull request by number, so the caller looks up its branch first
  const pr =
    (method === "PUT" && rest.match(/^\/pulls\/(\d+)\/merge$/)) ||
    (method === "PATCH" && rest.match(/^\/pulls\/(\d+)$/)) ||
    (["POST", "PUT", "DELETE"].includes(method) && rest.match(/^\/issues\/(\d+)\/labels(?:\/[^/]+)?$/))
  // the editor closes and reopens drafts; it never moves one to another branch
  if (method === "PATCH" && pr && Object.keys(b).some((k) => !["state", "title", "body"].includes(k))) return no("field")
  if (pr) return { ok: true, checkMerge: Number(pr[1]) }
  return no("not allowed in the editor")
}
