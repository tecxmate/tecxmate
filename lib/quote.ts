import "server-only"

import { createHash } from "crypto"
import { Redis } from "@upstash/redis"
import { z } from "zod"
import { bucket, useR2 } from "./storage"

/**
 * Quote requests: a short qualification form the assistant can hand people to
 * when they would rather fill something in than keep chatting.
 *
 * Every submission is saved to the site's own private storage, then sent on
 * by email and as a GitHub issue in a private repository. One failing must
 * never lose the lead, so all are attempted and only a total failure is an error.
 */

export const SERVICE_OPTIONS = [
  "system-integration",
  "on-premises-ai",
  "forward-deployed",
  "custom-projects",
  "ai-workflow",
  // no longer in the list, accepted from a form that was already open
  "ai-integration",
  "ai-agents",
  "apps",
  "modernize",
  "ai-seo",
  "data",
  "voicetecx",
  "voicetecx-enterprise",
  "tecxmap",
  "voltecx",
  "coretecx",
  "robotecx",
  "alphatecx",
  "not-sure",
] as const

/** Products a visitor can preselect on /quote with ?product=<id>. */
export const PRODUCT_OPTIONS = ["voicetecx", "voicetecx-enterprise", "tecxmap", "voltecx", "coretecx", "robotecx", "alphatecx"] as const
/** Services a visitor can preselect on /quote with ?service=<id> (those on /services). */
export const SERVICE_PAGE_OPTIONS = ["system-integration", "on-premises-ai", "forward-deployed", "custom-projects", "ai-workflow"] as const
export type ProductOption = (typeof PRODUCT_OPTIONS)[number]

export const BUDGET_OPTIONS = ["under-10k", "10-30k", "30-100k", "over-100k", "not-decided"] as const
export const TIMELINE_OPTIONS = ["asap", "1-3-months", "3-6-months", "exploring"] as const
export const CONTACT_METHODS = ["email", "phone", "line", "whatsapp", "wechat"] as const

export const quoteSchema = z
  .object({
    name: z.string().trim().min(1, "Name is required").max(120),
    company: z.string().trim().max(160).optional().or(z.literal("")),
    email: z.string().trim().email("Enter a valid email").max(200).optional().or(z.literal("")),
    phone: z.string().trim().max(60).optional().or(z.literal("")),
    preferredContact: z.enum(CONTACT_METHODS).default("email"),
    service: z.enum(SERVICE_OPTIONS).default("not-sure"),
    budget: z.enum(BUDGET_OPTIONS).default("not-decided"),
    timeline: z.enum(TIMELINE_OPTIONS).default("exploring"),
    details: z.string().trim().min(1, "Tell us a little about the project").max(4000),
    language: z.enum(["en", "zh"]).catch("en"),
    /** Carried over when the assistant hands the visitor to the form. */
    conversationId: z.string().trim().max(80).optional().or(z.literal("")),
    /**
     * Honeypot. Deliberately permissive: a bot that fills it must pass
     * validation so the route can accept-and-discard silently. Rejecting it
     * here would tell the bot the field matters.
     */
    website: z.string().max(200).optional(),
  })
  .refine((v) => Boolean(v.email) || Boolean(v.phone), {
    message: "Give us either an email or a phone number so we can reply",
    path: ["email"],
  })

export type QuoteRequest = z.infer<typeof quoteSchema>

/** Separate bucket from the chatbot so chatting never blocks submitting. */
export async function enforceQuoteRateLimit(input: {
  ip: string
  limit?: number
}): Promise<{ ok: true } | { ok: false; retryAfterSeconds: number }> {
  const redis = getRedis()
  if (!redis) return { ok: true }
  const limit = input.limit ?? 5
  try {
    const identity = createHash("sha256").update(`quote:${input.ip}`).digest("hex").slice(0, 32)
    const key = `quote:rate:${identity}`
    const count = await redis.incr(key)
    if (count === 1) await redis.expire(key, 3600)
    if (count > limit) return { ok: false, retryAfterSeconds: 3600 }
  } catch (error) {
    console.warn("[quote] rate limit unavailable, allowing through:", error)
  }
  return { ok: true }
}

export type DeliveryResult = { stored: boolean; telegram: boolean; sheet: boolean }

/**
 * Every request is first saved to the site's own storage (R2, under private/, which the media route never serves;
 * listed at /admin/leads), then announced on Telegram and sent to the leads Google Sheet, whose Apps Script adds a row
 * and emails official@ (docs/quote-intake-setup.md). The saved copy needs no secret, so a lead survives even when both
 * channels fail; a channel that is not configured is logged as an error, never skipped silently.
 * Niko, 2026-12-02: our own form and our own channels; Resend, Jira and GitHub issues are gone.
 */
export async function deliverQuote(quote: QuoteRequest, meta: { receivedAt: string }): Promise<DeliveryResult> {
  const [stored, telegram, sheet] = await Promise.allSettled([
    storeQuote(quote, meta.receivedAt),
    sendTelegram(quote, meta.receivedAt),
    sendToSheet(quote, meta.receivedAt),
  ])

  if (stored.status === "rejected") console.error("[quote] saving the request failed:", stored.reason)
  if (telegram.status === "rejected") console.error("[quote] telegram delivery failed:", telegram.reason)
  if (sheet.status === "rejected") console.error("[quote] sheet delivery failed:", sheet.reason)
  if (telegram.status === "fulfilled" && !telegram.value) console.error("[quote] telegram is not configured: TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is empty")
  if (sheet.status === "fulfilled" && !sheet.value) console.error("[quote] sheet is not configured: LEADS_SHEET_URL or LEADS_SHEET_SECRET is empty")

  const result = {
    stored: stored.status === "fulfilled" && stored.value,
    telegram: telegram.status === "fulfilled" && telegram.value,
    sheet: sheet.status === "fulfilled" && sheet.value,
  }
  if (!result.telegram && !result.sheet) console.error("[quote] NOBODY WAS NOTIFIED of this request; saved:", result.stored)
  return result
}

async function storeQuote(quote: QuoteRequest, receivedAt: string): Promise<boolean> {
  if (!useR2()) return false
  const day = receivedAt.slice(0, 10)
  const key = `${LEADS_PREFIX}${day}/${receivedAt.replace(/[:.]/g, "-")}-${crypto.randomUUID().slice(0, 8)}.json`
  await (await bucket()).put(key, JSON.stringify({ receivedAt, ...quote }, null, 2), {
    httpMetadata: { contentType: "application/json" },
  })
  return true
}

/** Where saved requests live in R2; the media route refuses anything under private/. */
export const LEADS_PREFIX = "private/leads/"

function formatQuote(quote: QuoteRequest, receivedAt: string): string {
  return [
    "New quote request from tecxmate.com",
    "",
    `Received:  ${receivedAt}`,
    `Name:      ${quote.name}`,
    `Company:   ${quote.company || "—"}`,
    `Email:     ${quote.email || "—"}`,
    `Phone:     ${quote.phone || "—"}`,
    `Prefers:   ${quote.preferredContact}`,
    `Service:   ${quote.service}`,
    `Budget:    ${quote.budget}`,
    `Timeline:  ${quote.timeline}`,
    `Language:  ${quote.language}`,
    quote.conversationId ? `Chat:      ${quote.conversationId}` : "Chat:      —",
    "",
    "Details:",
    quote.details,
  ].join("\n")
}

/**
 * Announces the request in the team's Telegram chat, through a bot (TELEGRAM_BOT_TOKEN from @BotFather) posting to
 * TELEGRAM_CHAT_ID (a group the bot was added to). Plain text, so nothing a visitor typed is read as formatting.
 */
async function sendTelegram(quote: QuoteRequest, receivedAt: string): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim()
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim()
  if (!token || !chatId) return false
  const text = formatQuote(quote, receivedAt).slice(0, 4000) // Telegram's limit is 4096 characters
  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text, disable_web_page_preview: true }),
    signal: AbortSignal.timeout(10_000),
  })
  if (!res.ok) {
    const detail = await res.text().catch(() => "")
    throw new Error(`Telegram returned ${res.status}: ${detail.slice(0, 200)}`)
  }
  return true
}

/**
 * Sends the request to the leads Google Sheet's Apps Script web app (LEADS_SHEET_URL), which appends a row and emails
 * official@ from the company's own Google account. LEADS_SHEET_SECRET goes with it, so the script ignores anyone else
 * who finds the URL. The script is in docs/quote-intake-setup.md.
 */
async function sendToSheet(quote: QuoteRequest, receivedAt: string): Promise<boolean> {
  const url = process.env.LEADS_SHEET_URL?.trim()
  const secret = process.env.LEADS_SHEET_SECRET?.trim()
  if (!url || !secret) return false
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ secret, receivedAt, ...quote, website: undefined }),
    redirect: "follow",
    signal: AbortSignal.timeout(15_000),
  })
  const body = await res.text().catch(() => "")
  if (!res.ok || !body.includes('"ok":true')) {
    throw new Error(`Sheet script returned ${res.status}: ${body.slice(0, 200)}`)
  }
  return true
}

let redisClient: Redis | null | undefined
function getRedis(): Redis | null {
  if (redisClient !== undefined) return redisClient
  const url = process.env.KV_REST_API_URL
  const token = process.env.KV_REST_API_TOKEN
  redisClient = url && token ? new Redis({ url, token }) : null
  return redisClient
}
