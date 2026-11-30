import "server-only"

import { createHash } from "crypto"
import { Redis } from "@upstash/redis"
import { Resend } from "resend"
import { z } from "zod"
import { company } from "./company"
import { bucket, useR2 } from "./storage"

/**
 * Quote requests: a short qualification form the assistant can hand people to
 * when they would rather fill something in than keep chatting.
 *
 * Every submission goes to two places on purpose — email for immediate
 * awareness, Jira for the pipeline. One failing must never lose the lead, so
 * both are attempted and only a total failure is an error.
 */

export const SERVICE_OPTIONS = [
  "ai-agents",
  "apps",
  "modernize",
  "ai-seo",
  "data",
  "ai-integration",
  "tecxmap",
  "datatecx",
  "alphatecx",
  "etecx",
  "voicetecx",
  "voicetecx-enterprise",
  "not-sure",
] as const

/** Products a visitor can preselect on /quote with ?product=<id>. */
export const PRODUCT_OPTIONS = ["tecxmap", "datatecx", "alphatecx", "etecx", "voicetecx", "voicetecx-enterprise"] as const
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

export type DeliveryResult = { stored: boolean; email: boolean; jira: boolean }

/**
 * Every request is first saved to the site's own storage (R2, under private/, which the media route never serves),
 * then sent on by email and to Jira. The saved copy needs no secret, so a lead survives even when both channels
 * fail; a channel that is not configured is logged as an error, never skipped silently (2026-11-30: the email and
 * Jira secrets copied from Vercel had arrived empty, and every request since the move was lost without a trace).
 */
export async function deliverQuote(quote: QuoteRequest, meta: { receivedAt: string }): Promise<DeliveryResult> {
  const [stored, email, jira] = await Promise.allSettled([
    storeQuote(quote, meta.receivedAt),
    sendQuoteEmail(quote, meta.receivedAt),
    createJiraIssue(quote, meta.receivedAt),
  ])

  if (stored.status === "rejected") console.error("[quote] saving the request failed:", stored.reason)
  if (email.status === "rejected") console.error("[quote] email delivery failed:", email.reason)
  if (jira.status === "rejected") console.error("[quote] jira delivery failed:", jira.reason)
  if (email.status === "fulfilled" && !email.value) console.error("[quote] email is not configured: RESEND_API_KEY is empty")
  if (jira.status === "fulfilled" && !jira.value) console.error("[quote] jira is not configured: JIRA_PROJECT_KEY, JIRA_EMAIL or JIRA_API_TOKEN is empty")

  const result = {
    stored: stored.status === "fulfilled" && stored.value,
    email: email.status === "fulfilled" && email.value,
    jira: jira.status === "fulfilled" && jira.value,
  }
  if (!result.email && !result.jira) console.error("[quote] NOBODY WAS NOTIFIED of this request; saved:", result.stored)
  return result
}

async function storeQuote(quote: QuoteRequest, receivedAt: string): Promise<boolean> {
  if (!useR2()) return false
  const day = receivedAt.slice(0, 10)
  const key = `private/leads/${day}/${receivedAt.replace(/[:.]/g, "-")}-${crypto.randomUUID().slice(0, 8)}.json`
  await (await bucket()).put(key, JSON.stringify({ receivedAt, ...quote }, null, 2), {
    httpMetadata: { contentType: "application/json" },
  })
  return true
}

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

async function sendQuoteEmail(quote: QuoteRequest, receivedAt: string): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) return false
  const resend = new Resend(apiKey)
  const to = process.env.QUOTE_NOTIFY_EMAIL || process.env.CHATBOT_TRANSCRIPT_EMAIL || company.contactEmail
  const from = process.env.RESEND_FROM_EMAIL || "Tecxmate Website <onboarding@resend.dev>"
  // Resend reports failures in the response body rather than throwing, so an
  // unchecked call would report a delivered lead that never arrived.
  const { error } = await resend.emails.send({
    from,
    to,
    subject: `Quote request — ${quote.name}${quote.company ? ` (${quote.company})` : ""}`,
    replyTo: quote.email || undefined,
    text: formatQuote(quote, receivedAt),
  })
  if (error) throw new Error(`Resend: ${error.name} — ${error.message}`)
  return true
}

/**
 * Files the lead as a Jira issue. Uses REST v3, which requires the description
 * in Atlassian Document Format rather than a plain string — a raw string is
 * accepted by the API and then renders empty, so it is built explicitly here.
 */
async function createJiraIssue(quote: QuoteRequest, receivedAt: string): Promise<boolean> {
  const baseUrl = (process.env.JIRA_BASE_URL || "https://tecxmate.atlassian.net").replace(/\/$/, "")
  const projectKey = process.env.JIRA_PROJECT_KEY
  const email = process.env.JIRA_EMAIL
  const token = process.env.JIRA_API_TOKEN
  if (!projectKey || !email || !token) return false

  const auth = Buffer.from(`${email}:${token}`).toString("base64")
  const response = await fetch(`${baseUrl}/rest/api/3/issue`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      fields: {
        project: { key: projectKey },
        issuetype: { name: process.env.JIRA_ISSUE_TYPE || "Task" },
        summary: `Lead: ${quote.name}${quote.company ? ` — ${quote.company}` : ""} (${quote.service})`,
        description: toAdf(formatQuote(quote, receivedAt)),
      },
    }),
    signal: AbortSignal.timeout(10_000),
  })

  if (!response.ok) {
    const detail = await response.text().catch(() => "")
    throw new Error(`Jira returned ${response.status}: ${detail.slice(0, 300)}`)
  }
  return true
}

/** Minimal Atlassian Document Format: one paragraph per line, blanks skipped. */
function toAdf(text: string) {
  return {
    type: "doc",
    version: 1,
    content: text
      .split("\n")
      .filter((line) => line.trim().length > 0)
      .map((line) => ({
        type: "paragraph",
        content: [{ type: "text", text: line }],
      })),
  }
}

let redisClient: Redis | null | undefined
function getRedis(): Redis | null {
  if (redisClient !== undefined) return redisClient
  const url = process.env.KV_REST_API_URL
  const token = process.env.KV_REST_API_TOKEN
  redisClient = url && token ? new Redis({ url, token }) : null
  return redisClient
}
