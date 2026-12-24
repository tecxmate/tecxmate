// Admin sign-in, end to end in a browser: this website and the real TECXMATE Account server, both on this machine. NO_PASSWORD=1 checks the site after the password is retired.
//   ACCOUNTS_DIR=../accounts node scripts/check-admin-session.mjs      (tecxmate/accounts with `npm ci` done; Playwright installed)
import { execFileSync, spawn } from "node:child_process"
import { randomBytes } from "node:crypto"
import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import { join, resolve } from "node:path"

const accounts = resolve(process.env.ACCOUNTS_DIR ?? "../accounts")
const { start } = await import(join(accounts, "test/server.mjs"))
const { chromium } = createRequire("/")("playwright")
const PORT = 8890, site = `http://127.0.0.1:${PORT}`, PASSWORD = "local-test-password"
let failed = 0
const check = (name, ok, more = "") => { console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok ? "" : ` ${more}`}`); if (!ok) failed++ }

const s = await start({ port: 8880, demo: false })
const out = join(s.state, "website.secret")
execFileSync("node", ["scripts/client.mjs", "--id", "website", "--name", "Website admin", "--local", "--redirect", `${site}/api/admin/session/callback`, "--out", out], { cwd: accounts, stdio: "pipe" })
s.sql(readFileSync(join(s.state, "website.client.sql"), "utf8"))
// Ann is an admin from the start: the account server gives IDs at the first sign-in, so make hers first.
const ID = "annAdminAccountId000000000000001", now = new Date().toISOString()
s.sql(`INSERT INTO "user" (id, name, email, "emailVerified", "createdAt", "updatedAt") VALUES ('${ID}', 'Ann', 'ann@example.com', 1, '${now}', '${now}')`)

const web = spawn("node_modules/.bin/next", ["dev", "-H", "127.0.0.1", "-p", String(PORT)], { detached: true, stdio: ["ignore", "pipe", "pipe"], env: {
  ...process.env, ADMIN_PASSWORD: process.env.NO_PASSWORD ? "" : PASSWORD, ACCOUNT_SITE_URL: site, ACCOUNT_ISSUER: s.base, ACCOUNT_CLIENT_SECRET: readFileSync(out, "utf8"),
  ACCOUNT_COOKIE_SECRET: randomBytes(32).toString("base64"), ADMIN_ACCOUNT_IDS: ID, UPSTASH_REDIS_REST_URL: "", KV_REST_API_URL: "",
} })
let log = ""; for (const o of [web.stdout, web.stderr]) o.on("data", (d) => (log += d))
const browser = await chromium.launch()
const person = async () => { const c = await browser.newContext({ viewport: { width: 1200, height: 800 } }); c.setDefaultTimeout(15_000); return c }
const signIn = async (page, email) => {
  await page.waitForSelector("#email")
  await page.fill("#email", email)
  await page.click("#email-form button")
  await page.waitForSelector("#code:visible")
  let mail
  while (!(mail = s.mails.find((m) => !m.used && [m.to].flat().includes(email)))) await page.waitForTimeout(100)
  mail.used = true
  await page.fill("#code", mail.subject.slice(0, 8))
  await page.click("#code-form .button")
  await page.click("#allow")
}
try {
  for (let i = 0; i < 100; i++) { try { await fetch(`${site}/api/admin/session`); break } catch { await new Promise((r) => setTimeout(r, 300)) } }

  const ann = await person(), page = await ann.newPage()
  await page.goto(`${site}/admin/leads`)
  await page.click("text=Sign in with TECXMATE")
  await signIn(page, "ann@example.com")
  await page.waitForURL(`${site}/admin/leads`)
  await page.waitForSelector("aside >> text=Sign out")
  check("an admin account gets in and returns to the page it came from", true)
  const cookies = await ann.cookies(site)
  check("the page cannot read the session cookie", cookies.find((c) => c.name === "admin")?.httpOnly === true)
  const post = (headers = {}) => page.request.post(`${site}/api/admin/content`, { headers, multipart: {} }).then((r) => r.status())
  check("a change from our own page is accepted", (await post({ origin: site })) !== 401)
  check("a change from another website is refused", (await post({ origin: "https://evil.example" })) === 401)
  check("a change without an origin is refused", (await post()) === 401)

  const cms = await ann.newPage()
  const token = cms.waitForResponse((r) => r.url().endsWith("/api/cms/login"))
  await cms.goto(`${site}/cms`)
  const answer = await token
  check("the editor opens without a second sign-in", answer.status() === 200 && (await answer.json()).token.startsWith("cma."))

  // The editor's own log-out: with a pretend GitHub and no Decap, removing its session is the same thing it does.
  await cms.route("**/api/cms/github/**", (r) => r.fulfill({ json: {} }))
  await cms.route("https://unpkg.com/**", (r) => r.abort())
  await cms.goto(`${site}/cms`)
  await cms.waitForSelector("text=The editor could not load")
  const reloaded = cms.waitForResponse((r) => r.url().endsWith("/api/cms/login"))
  await cms.evaluate(() => localStorage.removeItem("decap-cms-user"))
  check("the reloaded editor asks for a sign-in", (await reloaded).status() === 401)
  await cms.waitForSelector("a.go:visible")
  check("logging out of the editor stays logged out", !(await ann.cookies(site)).some((c) => c.name === "admin" && c.value) && !(await cms.evaluate(() => localStorage.getItem("decap-cms-user"))))

  await ann.clearCookies({ name: "admin" })
  check("without the cookie the server refuses", (await page.evaluate(() => fetch("/api/admin/leads").then((r) => r.status))) === 401)
  await page.goto(`${site}/robots.txt`)
  await page.evaluate(() => new Promise((done) => { const f = document.createElement("iframe"); f.src = "/api/admin/session/login"; f.onload = () => setTimeout(done, 3000); document.documentElement.append(f) }))
  check("a hidden frame cannot sign in", !(await ann.cookies(site)).some((c) => c.name.startsWith("admin") && c.value))
  await page.goto(`${site}/admin`)
  await page.click("text=Sign in with TECXMATE")
  await page.waitForSelector("aside >> text=Sign out")
  check("signing in again is instant while the TECXMATE account is signed in", true)
  await page.evaluate(() => localStorage.setItem("decap-cms-user", "{}"))
  await page.locator("aside >> text=Sign out").dispatchEvent("click") // Next's own dev button lies on top of it.
  await page.waitForSelector("text=Sign in with TECXMATE")
  check("signing out also leaves the editor", (await page.evaluate(() => localStorage.getItem("decap-cms-user"))) === null)
  check("signing out clears the session", !(await ann.cookies(site)).some((c) => c.name === "admin" && c.value))

  const bob = await person(), other = await bob.newPage()
  await other.goto(`${site}/admin`)
  await other.click("text=Sign in with TECXMATE")
  await signIn(other, "bob@example.com")
  await other.waitForSelector("text=not an admin yet")
  check("another account is refused and sees its ID", /[\w-]{20,}/.test(await other.textContent("code")))
  check("and has no session", !(await bob.cookies(site)).some((c) => c.name === "admin" && c.value))

  if (process.env.NO_PASSWORD) {
    for (const at of ["/admin", "/cms"]) {
      await other.goto(site + at)
      await other.waitForSelector("a:visible >> text=Sign in with TECXMATE")
      check(`${at} shows no password form`, (await other.locator("input[type=password]:visible, summary:visible").count()) === 0)
    }
    check("the old password opens nothing", !(await (await other.request.get(`${site}/api/admin/session`, { headers: { "x-admin-password": PASSWORD } })).json()).signedIn)
  } else {
    await other.goto(`${site}/admin`)
    await other.click("text=Use the admin password")
    await other.fill("input[type=password]", "wrong")
    await other.click("text=Sign in with the password")
    await other.waitForSelector("text=Invalid password")
    check("a wrong password is refused", true)
    await other.fill("input[type=password]", PASSWORD)
    await other.click("text=Sign in with the password")
    await other.waitForSelector("aside >> text=Sign out")
    check("the password still works until it is retired", true)
  }
  if (process.argv[2]) {
    const c = await (await person()).newPage()
    for (const [p, n] of [["/admin", "admin"], ["/cms", "cms"]]) { await c.goto(site + p); await c.waitForSelector("text=Sign in with TECXMATE"); await c.waitForTimeout(500); await c.screenshot({ path: `${process.argv[2]}/login-${n}.png` }) }
  }
} catch (error) {
  check("the run", false, error.message.slice(0, 500)); console.log(log.slice(-1500))
} finally {
  await browser.close(); try { process.kill(-web.pid) } catch {} ; await s.stop()
}
process.exit(failed ? 1 : 0)
