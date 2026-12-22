import { isAdminPassword, matchesCronSecret } from "@/lib/admin-auth"
import { siteUrl as getSiteUrl } from "@/lib/site-url"
import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { assembleDailyPost, generatedPostSchema, type AiNewsLanguage } from "@/lib/ai-news-agent"
import { readStoredBlogPosts, upsertStoredBlogPost } from "@/lib/blog-store"
import { shareBlogPostToSocials } from "@/lib/social-share"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"
export const maxDuration = 300

/**
 * Authenticated endpoint for publishing an externally-authored daily brief
 * (e.g. from the Cowork scheduled task) into the Vercel Blob blog store.
 *
 * Auth: provide the secret as `Authorization: Bearer <secret>` or an
 * `x-admin-password: <password>` header. Never in the address, which ends up in logs.
 * Accepted secrets are CRON_SECRET (if set) and any value in ADMIN_PASSWORD.
 *
 * Body: the same structured shape the news agent produces, plus `language`:
 *   { language, title, excerpt, keyTakeaways, sections, tags, citations, force? }
 */

async function isAuthorized(request: NextRequest): Promise<boolean> {
  const authHeader = request.headers.get("authorization") || ""
  const bearer = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : ""
  if (matchesCronSecret(bearer)) return true
  // The admin password goes through the shared check, so wrong guesses here count towards the lockout too.
  return isAdminPassword(request, request.headers.get("x-admin-password")?.trim() || bearer || null)
}

function normalizeLanguage(value: string): AiNewsLanguage | null {
  const language = value.trim().toLowerCase()
  if (language === "en" || language === "english") return "en"
  if (language === "zh" || language === "zh-tw" || language === "traditional-chinese" || language === "tc") return "zh"
  if (language === "vi" || language === "vn" || language === "vietnamese") return "vi"
  return null
}

const publishSchema = generatedPostSchema.extend({
  language: z.string(),
  force: z.boolean().optional(),
})

export async function POST(request: NextRequest) {
  if (!(await isAuthorized(request))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 })
  }

  const parsed = publishSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.issues },
      { status: 422 },
    )
  }

  const { language: rawLanguage, force, ...generated } = parsed.data
  const language = normalizeLanguage(rawLanguage)
  if (!language) {
    return NextResponse.json(
      { error: `Unsupported language: ${rawLanguage}. Use en, zh, or vi.` },
      { status: 422 },
    )
  }

  const now = new Date()
  const post = assembleDailyPost(generated, now, language, "manual")

  const existing = await readStoredBlogPosts()
  const existingSameSlug = existing.find((item) => item.slug === post.slug)

  if (existingSameSlug && !force) {
    return NextResponse.json(
      { ok: false, skipped: true, reason: "A post with this slug already exists. Pass force:true to overwrite.", slug: post.slug },
      { status: 409 },
    )
  }

  if (existingSameSlug && force) {
    post.id = existingSameSlug.id
    post.publishedAt = existingSameSlug.publishedAt
  }

  try {
    await upsertStoredBlogPost(post)
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to store post" },
      { status: 500 },
    )
  }

  let socialShareResults: unknown = []
  try {
    socialShareResults = await shareBlogPostToSocials(post)
  } catch (error) {
    socialShareResults = [{ target: "social", ok: false, error: error instanceof Error ? error.message : "share failed" }]
  }

  const siteUrl = getSiteUrl()

  return NextResponse.json({
    ok: true,
    language,
    slug: post.slug,
    title: post.title,
    url: `${siteUrl}/blog/${encodeURIComponent(post.slug)}`,
    sourceCount: post.sourceUrls?.length ?? 0,
    socialShareResults,
  })
}
