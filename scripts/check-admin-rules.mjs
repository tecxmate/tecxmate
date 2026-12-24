// The rules behind the admin and the editor, without a browser or a network.
//   ACCOUNTS_DIR=../accounts node scripts/check-admin-rules.mjs      (tecxmate/accounts with `npm ci` done; only its esbuild is used)
import { rm } from "node:fs/promises"
import { createRequire } from "node:module"
import { resolve } from "node:path"

const { build } = createRequire(resolve(process.env.ACCOUNTS_DIR ?? "../accounts", "package.json"))("esbuild")

const file = new URL("../.admin-rules.tmp.mjs", import.meta.url).pathname, root = new URL("..", import.meta.url).pathname
await build({ stdin: { resolveDir: root, contents: `export * from "./lib/account-admin"; export * from "./lib/cms-auth"; export * from "./lib/cms-guard"; export { PUT } from "./app/api/cms/github/[...path]/route"` },
  alias: { "@": root }, bundle: true, format: "esm", platform: "node", packages: "external", outfile: file, plugins: [{ name: "next", setup: (b) => b.onResolve({ filter: /^next\/server$/ }, () => ({ path: "next/server.js", external: true })) }] })
let m; try { m = await import(file) } finally { await rm(file) }
let failed = 0
const check = (name, ok) => { console.log(`${ok ? "ok  " : "FAIL"} ${name}`); if (!ok) failed++ }

const env = (e) => Object.assign(process.env, { ACCOUNT_CLIENT_SECRET: "s", ACCOUNT_COOKIE_SECRET: "x".repeat(43), ACCOUNT_SITE_URL: "", ACCOUNT_ISSUER: "", ADMIN_ACCOUNT_IDS: "ann", CMS_GITHUB_TOKEN: "t", ...e })
const quiet = console.error; console.error = () => {}
env({}); check("empty addresses mean the usual ones", m.isAccountSignInReady())
env({ ACCOUNT_SITE_URL: "www.tecxmate.com" }); check("a mistyped site address turns account sign-in off, without an error", m.isAccountSignInReady() === false)
env({ ACCOUNT_ISSUER: "accounts" }); check("so does a mistyped account address", m.isAccountSignInReady() === false)
env({ ACCOUNT_SITE_URL: "https://www.tecxmate.com/" })
check("a slash at the end does not matter", (await m.logout(new Request("https://www.tecxmate.com/", { method: "POST", headers: { origin: "https://www.tecxmate.com" } }))).status === 303)
globalThis.fetch = async () => { throw new Error("down") }
const down = await m.login(new Request("https://www.tecxmate.com/api/admin/session/login?back=/cms"))
check("when the account server is down, the page points to the password", down.status === 503 && (await down.text()).includes('href="/cms"'))
console.error = quiet

for (const [path, ok] of [["public/uploads/a.png", 1], ["public/uploads/A.JPG", 1], ["public/learn/samples/a.xlsx", 1], ["content/news/a.json", 1],
  ["public/uploads/a.html", 0], ["public/uploads/a.svg", 0], ["public/uploads/a.png.html", 0], ["public/uploads/a", 0], ["public/uploads/../a.png", 0], ["lib/a.ts", 0]])
  check(`${path} ${ok ? "may" : "may not"} be saved`, m.isWritablePath(path) === Boolean(ok))

const publish = async (files, changed = files.length) => {
  let sent = null
  globalThis.fetch = async (url, init) => {
    if (url.endsWith("/merge")) { sent = JSON.parse(init.body); return Response.json({ merged: true }) }
    if (url.includes("/files")) return Response.json(files)
    return Response.json({ head: { ref: "cms/a", sha: "seen", repo: { full_name: m.CMS_REPO } }, base: { ref: "main" }, changed_files: changed })
  }
  const log = console.log; console.log = () => {}
  const res = await m.PUT(new Request(`https://www.tecxmate.com/api/cms/github/repos/${m.CMS_REPO}/pulls/1/merge`, { method: "PUT", body: '{"merge_method":"merge","sha":"other"}', headers: { authorization: `token ${m.makeCmsToken("ann")}` } }))
  console.log = log
  return { status: res.status, sent }
}
const good = await publish([{ filename: "content/news/a.json" }])
check("a draft with content files is published, as the version that was checked", good.status === 200 && good.sent.sha === "seen" && good.sent.merge_method === "merge")
for (const [name, files, n] of [["code", [{ filename: "content/news/a.json" }, { filename: "app/page.tsx" }]], ["code renamed into content", [{ filename: "content/news/a.json", previous_filename: "lib/a.ts" }]], ["more files than could be checked", [{ filename: "content/news/a.json" }], 101], ["nothing readable", []]]) {
  const r = await publish(files, n); check(`a draft with ${name} is not published`, r.status === 403 && r.sent === null)
}
process.exit(failed ? 1 : 0)
