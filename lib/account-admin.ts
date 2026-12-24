// Admin sign-in through TECXMATE Account (tecxmate/accounts, docs/proposals/website-admin). Server only: never import it
// from a client component. Tests: scripts/check-admin-session.mjs.
import * as oauth from "oauth4webapi"

const PENDING_LIFE = 15 * 60
/** After this the browser goes back to TECXMATE Account, which answers at once when the person is still signed in there. */
const SESSION_LIFE = 60 * 60

interface Pending { state: string; nonce: string; verifier: string; back: string; exp: number }
interface AdminSession { sub: string; exp: number }

function settings() {
  const e = process.env
  if (!e.ACCOUNT_CLIENT_SECRET || (e.ACCOUNT_COOKIE_SECRET ?? "").length < 43) return null
  const home = URL.parse(e.ACCOUNT_SITE_URL || "https://www.tecxmate.com")
  const issuer = URL.parse(e.ACCOUNT_ISSUER || "https://accounts.tecxmate.com")
  // A mistyped address turns account sign-in off. It must not break the password or the rest of the admin.
  const usable = (u: URL | null) => u?.protocol === "https:" || (u?.protocol === "http:" && ["127.0.0.1", "localhost"].includes(u.hostname))
  if (!home || !issuer || !usable(home) || !usable(issuer)) { console.error(JSON.stringify({ message: "ACCOUNT_SITE_URL or ACCOUNT_ISSUER is not an address" })); return null }
  const site = home.origin, local = home.hostname === "127.0.0.1"
  return {
    site, local, issuer, client: { client_id: e.ACCOUNT_CLIENT_ID || "website" } as oauth.Client,
    secret: e.ACCOUNT_CLIENT_SECRET, cookieSecret: e.ACCOUNT_COOKIE_SECRET!,
    // Account IDs, not email addresses: an address can change hands. An empty list admits nobody.
    admins: new Set((e.ADMIN_ACCOUNT_IDS ?? "").split(/[\s,]+/).filter(Boolean)),
    http: { signal: () => AbortSignal.timeout(8000), ...(local ? { [oauth.allowInsecureRequests]: true } : {}) },
    redirectUri: `${site}/api/admin/session/callback`,
  }
}
type Settings = NonNullable<ReturnType<typeof settings>>

export const isAccountSignInReady = () => settings() !== null

const enc = new TextEncoder()
const aesKey = async (s: Settings) =>
  crypto.subtle.importKey("raw", await crypto.subtle.digest("SHA-256", enc.encode(s.cookieSecret)), "AES-GCM", false, ["encrypt", "decrypt"])

/** Encrypted and bound to its own name, so one cookie cannot stand in for another. */
async function seal(s: Settings, name: string, value: object) {
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: enc.encode(name) }, await aesKey(s), enc.encode(JSON.stringify(value)))
  return `${Buffer.from(iv).toString("base64url")}.${Buffer.from(data).toString("base64url")}`
}
async function unseal<T extends { exp: number }>(s: Settings, request: Request, name: string): Promise<T | null> {
  const found = (request.headers.get("cookie") ?? "").split(/;\s*/).find((c) => c.startsWith(`${cookieName(s, name)}=`))
  const [iv, data] = found?.slice(found.indexOf("=") + 1).split(".") ?? []
  if (!iv || !data) return null
  try {
    const plain = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: Buffer.from(iv, "base64url"), additionalData: enc.encode(name) }, await aesKey(s), Buffer.from(data, "base64url"))
    const value = JSON.parse(new TextDecoder().decode(plain)) as T
    return value.exp > Date.now() ? value : null
  } catch { return null }
}
const cookieName = (s: Settings, name: string) => (s.local ? name : `__Host-${name}`)
const cookie = (s: Settings, name: string, value: string, maxAge: number) =>
  `${cookieName(s, name)}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${s.local ? "" : "; Secure"}`

let known: { at: number; as: oauth.AuthorizationServer } | undefined
async function server(s: Settings) {
  if (!known || Date.now() - known.at > 300_000)
    known = { at: Date.now(), as: await oauth.processDiscoveryResponse(s.issuer, await oauth.discoveryRequest(s.issuer, s.http)) }
  return known.as
}

const page = (text: string, status: number, headers: HeadersInit = {}) => {
  const h = new Headers(headers)
  h.set("content-type", "text/html; charset=utf-8")
  h.set("cache-control", "no-store")
  h.set("content-security-policy", "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'")
  return new Response(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="robots" content="noindex"><meta name="viewport" content="width=device-width"><title>TECXMATE Admin</title><body style="font:17px/1.5 system-ui;max-width:32rem;margin:15vh auto;padding:0 1.5rem">${text}`, { status, headers: h })
}
const go = (location: string, ...cookies: string[]) => {
  const headers = new Headers({ location, "cache-control": "no-store" })
  for (const c of cookies) headers.append("set-cookie", c)
  return new Response(null, { status: 303, headers })
}

/** Only our own admin pages. Anything else, such as //evil.example, becomes /admin. */
const safeBack = (value: string | null) => (value && /^\/(admin|cms)(\/[a-z0-9/-]*)?$/.test(value) ? value : "/admin")

/** Sign-in is a page the person sees. A hidden frame, a script or a page the browser loads ahead must not start or finish one. */
const isPageVisit = (request: Request) => ["document", null].includes(request.headers.get("sec-fetch-dest")) && !request.headers.has("sec-purpose")
const notAPage = () => page("<p>Open this page in its own window.</p>", 403)

/** GET /api/admin/session/login?back=/admin/leads */
export async function login(request: Request): Promise<Response> {
  if (!isPageVisit(request)) return notAPage()
  const s = settings()
  if (!s) return page("<p>Admin sign-in is not set up yet.</p>", 503)
  const back = safeBack(new URL(request.url).searchParams.get("back"))
  const as = await server(s).catch(() => null)
  if (!as) {
    console.error(JSON.stringify({ message: "TECXMATE Account does not answer" }))
    return page(`<p>TECXMATE Account does not answer right now. Try again in a minute, or <a href="${back}">go back</a> and use the admin password.</p>`, 503)
  }
  const pending: Pending = {
    state: oauth.generateRandomState(), nonce: oauth.generateRandomNonce(), verifier: oauth.generateRandomCodeVerifier(),
    back, exp: Date.now() + PENDING_LIFE * 1000,
  }
  const target = new URL(as.authorization_endpoint!)
  target.search = new URLSearchParams({
    client_id: s.client.client_id, redirect_uri: s.redirectUri, response_type: "code", scope: "openid", state: pending.state, nonce: pending.nonce,
    code_challenge: await oauth.calculatePKCECodeChallenge(pending.verifier), code_challenge_method: "S256",
  }).toString()
  return go(target.href, cookie(s, "admin_pending", await seal(s, "admin_pending", pending), PENDING_LIFE))
}

/** GET /api/admin/session/callback */
export async function callback(request: Request): Promise<Response> {
  if (!isPageVisit(request)) return notAPage()
  const s = settings()
  if (!s) return page("<p>Admin sign-in is not set up yet.</p>", 503)
  const clear = cookie(s, "admin_pending", "", 0)
  const again = '<p>Sign-in did not finish. <a href="/api/admin/session/login">Try again</a></p>'
  const pending = await unseal<Pending>(s, request, "admin_pending")
  if (!pending) return page(again, 400)
  let sub: string
  try {
    const as = await server(s)
    const params = oauth.validateAuthResponse(as, s.client, new URL(request.url), pending.state)
    const response = await oauth.authorizationCodeGrantRequest(as, s.client, oauth.ClientSecretBasic(s.secret), params, s.redirectUri, pending.verifier, s.http)
    const tokens = await oauth.processAuthorizationCodeResponse(as, s.client, response, { expectedNonce: pending.nonce, requireIdToken: true })
    await oauth.validateApplicationLevelSignature(as, response, s.http)
    sub = oauth.getValidatedIdTokenClaims(tokens)!.sub
  } catch (error) {
    console.error(JSON.stringify({ message: "admin sign-in failed", error: error instanceof Error ? error.name : "unknown" }))
    return page(again, 400, { "set-cookie": clear })
  }
  // The ID is safe to show and to send: it opens nothing by itself.
  if (!s.admins.has(sub)) return page(`<h1 style="font-size:1.5rem">You are signed in, but not an admin yet</h1><p>Send this account ID to the person who manages the website:</p><p><code>${sub.replace(/[^\w-]/g, "")}</code></p><p><a href="/api/admin/session/login">Try again</a></p>`, 403, { "set-cookie": clear })
  const session: AdminSession = { sub, exp: Date.now() + SESSION_LIFE * 1000 }
  return go(pending.back, clear, cookie(s, "admin", await seal(s, "admin", session), SESSION_LIFE))
}

/** POST /api/admin/session/logout. Signs out of the website only; the TECXMATE account stays signed in. */
export async function logout(request: Request): Promise<Response> {
  const s = settings()
  if (!s || request.headers.get("origin") !== s.site) return new Response(null, { status: 403 })
  return go("/admin", cookie(s, "admin", "", 0))
}

/**
 * The account ID of the admin who sends this request, or null. Checked against the list each time, so taking an ID off
 * the list works at once. The browser now sends the cookie by itself, so anything but a read must come from our own page.
 */
export async function adminOf(request: Request): Promise<string | null> {
  const s = settings()
  if (!s) return null
  if (!["GET", "HEAD"].includes(request.method) && request.headers.get("origin") !== s.site) return null
  const session = await unseal<AdminSession>(s, request, "admin")
  return session && s.admins.has(session.sub) ? session.sub : null
}

/** For a token that outlives the request: is this account still on the list? */
export const isAdminAccount = (sub: string) => settings()?.admins.has(sub) ?? false
