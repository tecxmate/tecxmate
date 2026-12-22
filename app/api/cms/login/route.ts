import { NextRequest, NextResponse } from "next/server"
import { isAdmin, isAdminConfigured } from "@/lib/admin-auth"
import { makeCmsToken } from "@/lib/cms-auth"

export const dynamic = "force-dynamic"

/** The password arrives in x-admin-password, as for the rest of /admin, so the same lockout applies. */
export async function POST(request: NextRequest) {
  if (!isAdminConfigured()) return NextResponse.json({ error: "not_configured" }, { status: 503 })
  if (!(await isAdmin(request))) return NextResponse.json({ error: "wrong" }, { status: 401 })
  return NextResponse.json({ token: makeCmsToken() }, { headers: { "Cache-Control": "no-store" } })
}
