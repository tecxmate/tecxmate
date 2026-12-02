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
 * Every submission is saved to the site's own private storage, then sent on
 * by email and as a GitHub issue in a private repository. One failing must
 * never lose the lead, so all are attempted and only a total failure is an error.
 */

export const SERVICE_OPTIONS = [
  "ai-agents",
  "apps",
  "modernize",
  "ai-seo",
  "data",
  "ai-integration",
  "tecxmap",
  "voltecx",
  "voicetecx",
  "voicetecx-enterprise",
  "coretecx",
  "alphatecx",
  "not-sure",
] as const

/** Products a visitor can preselect on /quote with ?product=<id>. */
export const PRODUCT_OPTIONS = ["tecxmap", "voltecx", "voicetecx", "voicetecx-enterprise", "coretecx", "alphatecx"] as const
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

export type DeliveryResult = { stored: boolean; email: boolean; github: boolean }

/**
 * Every request is first saved to the site's own storage (R2, under private/, which the media route never serves),
 * then sent on by email and as a GitHub issue. The saved copy needs no secret, so a lead survives even when both channels
 * fail; a channel that is not configured is logged as an error, never skipped silently (2026-11-30: the email and
 * Jira secrets copied from Vercel had arrived empty, and every request since the move was lost without a trace).
 */
export async function deliverQuote(quote: QuoteRequest, meta: { receivedAt: string }): Promise<DeliveryResult> {
  const [stored, email, github] = await Promise.allSettled([
    storeQuote(quote, meta.receivedAt),
    sendQuoteEmail(quote, meta.receivedAt),
    createGithubIssue(quote, meta.receivedAt),
  ])

  if (stored.status === "rejected") console.error("[quote] saving the request failed:", stored.reason)
  if (email.status === "rejected") console.error("[quote] email delivery failed:", email.reason)
  if (github.status === "rejected") console.error("[quote] github delivery failed:", github.reason)
  if (email.status === "fulfilled" && !email.value) console.error("[quote] email is not configured: RESEND_API_KEY is empty")
  if (github.status === "fulfilled" && !github.value) console.error("[quote] github is not configured: GITHUB_LEADS_REPO or GITHUB_LEADS_TOKEN is empty")

  const result = {
    stored: stored.status === "fulfilled" && stored.value,
    email: email.status === "fulfilled" && email.value,
    github: github.status === "fulfilled" && github.value,
  }
  if (!result.email && !result.github) console.error("[quote] NOBODY WAS NOTIFIED of this request; saved:", result.stored)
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
 * Opens a GitHub issue for the request, in the repository named by GITHUB_LEADS_REPO ("owner/name") with the token in
 * GITHUB_LEADS_TOKEN (fine-grained: Issues read and write on that one repository). The issue holds the person's name,
 * email and phone, so it is only ever filed in a PRIVATE repository: the repository is checked first, and a public
 * one is refused (tecxmate/tecxmate, the website's own, is public). Replaces Jira (Niko, 2026-11-30).
 */
async function createGithubIssue(quote: QuoteRequest, receivedAt: string): Promise<boolean> {
  const repo = process.env.GITHUB_LEADS_REPO
  const token = process.env.GITHUB_LEADS_TOKEN
  if (!repo || !token || !/^[\w.-]+\/[\w.-]+$/.test(repo)) return false
  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "tecxmate-website",
  }

  const info = await fetch(`https://api.github.com/repos/${repo}`, { headers, signal: AbortSignal.timeout(10_000) })
  if (!info.ok) throw new Error(`GitHub could not open ${repo}: ${info.status}`)
  const { private: isPrivate } = (await info.json()) as { private?: boolean }
  if (isPrivate !== true) throw new Error(`${repo} is public; a lead holds personal data, so it is not filed there`)

  const fence = "~~~"
  const response = await fetch(`https://api.github.com/repos/${repo}/issues`, {
    method: "POST",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({
      title: `Lead: ${quote.name}${quote.company ? ` (${quote.company})` : ""}, ${quote.service}`,
      body: `${fence}\n${formatQuote(quote, receivedAt).replaceAll(fence, "~ ~ ~")}\n${fence}`,
    }),
    signal: AbortSignal.timeout(10_000),
  })
  if (!response.ok) {
    const detail = await response.text().catch(() => "")
    throw new Error(`GitHub returned ${response.status}: ${detail.slice(0, 300)}`)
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
