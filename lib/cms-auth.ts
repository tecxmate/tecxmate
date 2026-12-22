import { createHash, createHmac, timingSafeEqual } from "crypto"

/**
 * Sessions for the content editor at /cms. The password is the admin one (ADMIN_PASSWORD); after login the
 * browser holds a signed token for 7 days. The signing key comes from ADMIN_PASSWORD, so changing the password
 * signs everyone out and there is no second secret to keep.
 */
const DAYS = 7

function key(): Buffer | null {
  const password = process.env.ADMIN_PASSWORD?.trim()
  return password ? createHash("sha256").update(`cms-session:${password}`).digest() : null
}

const sign = (k: Buffer, payload: string) => createHmac("sha256", k).update(payload).digest("base64url")

export function makeCmsToken(now = Date.now()): string | null {
  const k = key()
  if (!k) return null
  const payload = Buffer.from(JSON.stringify({ exp: now + DAYS * 864e5 })).toString("base64url")
  return `cms.${payload}.${sign(k, payload)}`
}

export function isCmsToken(token: string, now = Date.now()): boolean {
  const k = key()
  const [prefix, payload, sig] = token.split(".")
  if (!k || prefix !== "cms" || !payload || !sig) return false
  const expected = Buffer.from(sign(k, payload))
  const given = Buffer.from(sig)
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return false
  try {
    return JSON.parse(Buffer.from(payload, "base64url").toString()).exp > now
  } catch {
    return false
  }
}
