// The rules behind the admin and the editor, without a browser or a network.
//   ACCOUNTS_DIR=../accounts node scripts/check-admin-rules.mjs      (tecxmate/accounts with `npm ci` done; only its esbuild is used)
import { rm } from "node:fs/promises"
import { createRequire } from "node:module"
import { resolve } from "node:path"

const { build } = createRequire(resolve(process.env.ACCOUNTS_DIR ?? "../accounts", "package.json"))("esbuild")

const file = new URL("../.admin-rules.tmp.mjs", import.meta.url).pathname, root = new URL("..", import.meta.url).pathname
await build({ stdin: { resolveDir: root, contents: `export * from "./lib/account-admin"; export * from "./lib/cms-auth"; export * from "./lib/cms-guard"; export { PUT, POST, PATCH } from "./app/api/cms/github/[...path]/route"` },
  alias: { "@": root }, bundle: true, format: "esm", platform: "node", packages: "external", outfile: file, plugins: [{ name: "next", setup: (b) => b.onResolve({ filter: /^next\/server$/ }, () => ({ path: "next/server.js", external: true })) }] })
let m; try { m = await import(file) } finally { await rm(file) }
let failed = 0
const check = (name, ok) => { console.log(`${ok ? "ok  " : "FAIL"} ${name}`); if (!ok) failed++ }

const env = (e) => Object.assign(process.env, { ACCOUNT_CLIENT_SECRET: "s", ACCOUNT_COOKIE_SECRET: "x".repeat(43), ACCOUNT_SITE_URL: "", ACCOUNT_ISSUER: "", ADMIN_ACCOUNT_IDS: "ann", CMS_GITHUB_TOKEN: "t", ...e })
const quiet = console.error; console.error = () => {}
env({}); check("empty addresses mean the usual ones", m.isAccountSignInReady())
env({ ACCOUNT_SITE_URL: "www.tecxmate.com" }); check("a mistyped site address turns account sign-in off, without an error", m.isAccountSignInReady() === false)
env({ ACCOUNT_SITE_URL: "www.tecxmate.com:443" }); check("also one that looks like an address", m.isAccountSignInReady() === false)
env({ ACCOUNT_ISSUER: "accounts" }); check("so does a mistyped account address", m.isAccountSignInReady() === false)
env({ ACCOUNT_SITE_URL: "https://www.tecxmate.com/" })
check("a slash at the end does not matter", (await m.logout(new Request("https://www.tecxmate.com/", { method: "POST", headers: { origin: "https://www.tecxmate.com" } }))).status === 303)
globalThis.fetch = async () => { throw new Error("down") }
const down = await m.login(new Request("https://www.tecxmate.com/api/admin/session/login?back=/cms"))
check("when the account server is down, the page points to the password", down.status === 503 && (await down.text()).includes('href="/cms"'))
for (const h of [{ "sec-purpose": "prefetch;prerender", "sec-fetch-dest": "document" }, { "sec-fetch-dest": "iframe" }])
  check(`sign-in refuses ${Object.values(h)[0]}`, (await m.login(new Request("https://www.tecxmate.com/", { headers: h }))).status === 403 && (await m.callback(new Request("https://www.tecxmate.com/", { headers: h }))).status === 403)
console.error = quiet

for (const [path, ok] of [["public/uploads/a.png", 1], ["public/uploads/A.JPG", 1], ["public/learn/samples/a.xlsx", 1], ["content/news/a.json", 1],
  ["public/uploads/a.html", 0], ["public/uploads/a.svg", 0], ["public/uploads/a.png.html", 0], ["public/uploads/a", 0], ["public/uploads/../a.png", 0], ["lib/a.ts", 0]])
  check(`${path} ${ok ? "may" : "may not"} be saved`, m.isWritablePath(path) === Boolean(ok))

// A pretend GitHub: main has a post and code; the draft is commit d.
const main = [["content", "040000", "tree", "t"], ["content/news/a.json", "100644", "blob", "1"], ["lib/a.ts", "100644", "blob", "2"]]
const draft = "d".repeat(40), entry = ([path, mode, type, sha]) => ({ path, mode, type, sha })
const ask = async (method, rest, body, { tree = main, parents = [1], total = parents.length, truncated = false } = {}) => {
  let sent = null
  globalThis.fetch = async (url, init) => {
    const at = url.split(`${m.CMS_REPO}/`)[1]
    if ((init.method ?? "GET") !== "GET") { sent = JSON.parse(init.body); return Response.json({}) }
    if (at.startsWith("compare/")) return Response.json({ merge_base_commit: { sha: "base" }, total_commits: total, commits: parents.map((n) => ({ parents: Array(n).fill({}) })) })
    if (at.startsWith("git/trees/")) return Response.json({ truncated, tree: (at.includes("base") ? main : tree).map(entry) })
    return Response.json({ head: { ref: "cms/a", sha: draft, repo: { full_name: m.CMS_REPO } }, base: { ref: "main" } })
  }
  const log = console.log; console.log = () => {}
  const res = await m[method](new Request(`https://www.tecxmate.com/api/cms/github/repos/${m.CMS_REPO}/${rest}`, { method, body: JSON.stringify(body), headers: { authorization: `token ${m.makeCmsToken("ann")}` } }))
  console.log = log
  return { status: res.status, sent }
}
const ways = { published: ["PUT", "pulls/1/merge", { merge_method: "merge", sha: "other" }], saved: ["POST", "git/refs", { ref: "refs/heads/cms/a", sha: draft }], "saved again": ["PATCH", "git/refs/heads/cms/a", { sha: draft, force: true }] }
const with_ = (...e) => [...main.filter((x) => !e.some((y) => y[0] === x[0])), ...e]
const post = ["content/news/a.json", "100644", "blob", "9"]
const cases = [
  ["a changed post and a new picture", 1, { tree: with_(post, ["public/uploads/a.png", "100644", "blob", "8"]) }],
  ["a deleted post", 1, { tree: main.filter((x) => x[0] !== post[0]) }],
  ["changed code", 0, { tree: with_(post, ["lib/a.ts", "100644", "blob", "9"]) }],
  ["deleted code", 0, { tree: main.slice(0, 2) }],
  ["a link", 0, { tree: with_(["public/uploads/x.txt", "120000", "blob", "9"]) }],
  ["another repository inside", 0, { tree: with_(["content/news/x", "160000", "commit", "9"]) }],
  ["a program file", 0, { tree: with_(["content/news/a.json", "100755", "blob", "1"]) }],
  ["a merge commit", 0, { tree: with_(post), parents: [1, 2] }],
  ["more commits than could be read", 0, { tree: with_(post), total: 300 }],
  ["more files than could be read", 0, { tree: with_(post), truncated: true }],
]
for (const [way, args] of Object.entries(ways)) for (const [name, ok, git] of cases) {
  const r = await ask(...args, git)
  check(`${name}: ${ok ? "is" : "is not"} ${way}`, ok ? r.status === 200 && r.sent : r.status === 403 && r.sent === null)
}
const merge = (await ask(...ways.published, { tree: with_(post) })).sent
check("what is published is the version that was checked", merge.sha === draft && merge.merge_method === "squash")
check("a branch needs a full commit hash", (await ask("POST", "git/refs", { ref: "refs/heads/cms/a", sha: "main" })).status === 403)
check("a draft can be closed", (await ask("PATCH", "pulls/1", { state: "closed" })).status === 200)
check("a draft cannot be moved to another branch", (await ask("PATCH", "pulls/1", { base: "other" })).status === 403)
process.exit(failed ? 1 : 0)
