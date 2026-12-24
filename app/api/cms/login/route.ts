import { NextRequest, NextResponse } from "next/server"
import { isAdmin, isAdminConfigured } from "@/lib/admin-auth"
import { adminOf } from "@/lib/account-admin"
import { makeCmsToken } from "@/lib/cms-auth"

export const dynamic = "force-dynamic"

/** For a signed-in admin account, or for the password in x-admin-password, as for the rest of /admin (same lockout). */
export async function POST(request: NextRequest) {
  if (!isAdminConfigured()) return NextResponse.json({ error: "not_configured" }, { status: 503 })
  if (!(await isAdmin(request))) return NextResponse.json({ error: "wrong" }, { status: 401 })
  return NextResponse.json({ token: makeCmsToken(await adminOf(request)) }, { headers: { "Cache-Control": "no-store" } })
}
