/**
 * VoiceTecx checkout: Paddle Billing (Paddle.js v2) on the pricing page, then instant activation.
 * Sandbox now; switch to live by setting the NEXT_PUBLIC_ variables below (environment "production",
 * a live client token, live price IDs). The client token is public by design.
 */
export const VOICETECX_CHECKOUT = {
  environment: process.env.NEXT_PUBLIC_PADDLE_ENV ?? "sandbox",
  token: process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN ?? "test_f3e91a9b5c5a41e28e5c914683d",
  prices: {
    monthly: process.env.NEXT_PUBLIC_VOICETECX_PRICE_MONTHLY ?? "pri_01m8kmba1x8cx5rrntb4p3hyb0",
    yearly: process.env.NEXT_PUBLIC_VOICETECX_PRICE_YEARLY ?? "pri_01m8kmba7tttxdw6cw0skx962x",
  },
  /** The founder offer is the monthly price with this discount code. */
  founderDiscountCode: process.env.NEXT_PUBLIC_VOICETECX_FOUNDER_CODE ?? "FOUNDER",
  claimUrl: process.env.NEXT_PUBLIC_VOICETECX_CLAIM_URL ?? "https://licence.tecxmate.com/claim",
  consentVersion: "placeholder-2026-11-29",
} as const

export type VoiceTecxPlan = "founder" | "yearly" | "monthly"

export const PADDLE_JS_URL = "https://cdn.paddle.com/paddle/v2/paddle.js"

const MAC_ID_PATTERN = /^[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}$/

/** Uppercases and trims; adds the dash when someone types the 8 characters without it. */
export function normalizeMacId(raw: string): string {
  const s = raw.trim().toUpperCase()
  return /^[0-9A-Z]{8}$/.test(s) ? `${s.slice(0, 4)}-${s.slice(4)}` : s
}

export function isValidMacId(value: string): boolean {
  return MAC_ID_PATTERN.test(value)
}

export function activationLink(key: string): string {
  return `voicetecx://activate?key=${encodeURIComponent(key)}`
}

const CLAIM_INTERVAL_MS = 2000
const CLAIM_TIMEOUT_MS = 60000

/**
 * Polls the licence server for the key of a finished transaction.
 * 202 = not ready yet; 200 {key} = done; 404 or timeout = null (the key goes out by email).
 */
export async function claimLicenceKey(txn: string, mac: string, isCancelled: () => boolean): Promise<string | null> {
  const url = `${VOICETECX_CHECKOUT.claimUrl}?txn=${encodeURIComponent(txn)}&mac=${encodeURIComponent(mac)}`
  const deadline = Date.now() + CLAIM_TIMEOUT_MS
  while (Date.now() < deadline && !isCancelled()) {
    try {
      const res = await fetch(url, { cache: "no-store" })
      if (res.status === 200) {
        const body: unknown = await res.json()
        const key = (body as { key?: unknown })?.key
        return typeof key === "string" && key ? key : null
      }
      if (res.status === 404) return null
    } catch {
      // Network hiccup: keep trying until the deadline.
    }
    await new Promise((r) => setTimeout(r, CLAIM_INTERVAL_MS))
  }
  return null
}

/** The small part of the Paddle.js v2 global this page uses. */
export type PaddleEvent = { name?: string; data?: { transaction_id?: string } }
export type PaddleGlobal = {
  Environment: { set: (env: string) => void }
  Initialize: (opts: { token: string; eventCallback?: (e: PaddleEvent) => void }) => void
  Initialized?: boolean
  Checkout: {
    open: (opts: {
      items: { priceId: string; quantity: number }[]
      discountCode?: string
      customData?: Record<string, string>
      settings?: { displayMode?: "overlay" | "inline"; theme?: "light" | "dark"; locale?: string }
    }) => void
    close: () => void
  }
}

export function getPaddle(): PaddleGlobal | undefined {
  return (window as unknown as { Paddle?: PaddleGlobal }).Paddle
}
