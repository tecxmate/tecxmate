import { createHash, createHmac, timingSafeEqual } from "crypto"
import { isAdminAccount } from "./account-admin"

/**
 * Sessions for the content editor at /cms. After login the browser holds a signed token.
 * "cma": given to an admin account, for one day. It names the account, and the list of admins is checked on each use.
 * "cms": given for the shared password (ADMIN_PASSWORD), for 7 days, until the password is retired. The signing key comes
 * from the password, so changing it signs everyone out.
 */
const LIFE = { cma: 864e5, cms: 7 * 864e5 }
type Kind = keyof typeof LIFE

function key(kind: Kind): Buffer | null {
  const secret = (kind === "cma" ? process.env.ACCOUNT_COOKIE_SECRET : process.env.ADMIN_PASSWORD)?.trim()
  return secret ? createHash("sha256").update(`cms-session:${kind === "cma" ? "account:" : ""}${secret}`).digest() : null
}

const sign = (k: Buffer, payload: string) => createHmac("sha256", k).update(payload).digest("base64url")

export function makeCmsToken(sub: string | null, now = Date.now()): string | null {
  const kind: Kind = sub ? "cma" : "cms"
  const k = key(kind)
  if (!k) return null
  const payload = Buffer.from(JSON.stringify({ exp: now + LIFE[kind], ...(sub ? { sub } : {}) })).toString("base64url")
  return `${kind}.${payload}.${sign(k, payload)}`
}

/** Who holds this token (`sub` is null for the shared password), or null when it is not valid. */
export function cmsSession(token: string, now = Date.now()): { sub: string | null } | null {
  const [prefix, payload, sig] = token.split(".")
  if ((prefix !== "cms" && prefix !== "cma") || !payload || !sig) return null
  const k = key(prefix)
  if (!k) return null
  const expected = Buffer.from(sign(k, payload))
  const given = Buffer.from(sig)
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null
  try {
    const { exp, sub } = JSON.parse(Buffer.from(payload, "base64url").toString())
    if (!(exp > now)) return null
    if (prefix === "cms") return { sub: null }
    return typeof sub === "string" && isAdminAccount(sub) ? { sub } : null
  } catch {
    return null
  }
}
