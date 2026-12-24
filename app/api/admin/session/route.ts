import { NextRequest, NextResponse } from "next/server"
import { isAccountSignInReady } from "@/lib/account-admin"
import { isAdmin } from "@/lib/admin-auth"

export const dynamic = "force-dynamic"

/** Tells the admin pages whether this browser may enter (account session, or the password in its header), and whether account sign-in is set up. */
export async function GET(request: NextRequest) {
  return NextResponse.json({ signedIn: await isAdmin(request), ready: isAccountSignInReady() }, { headers: { "Cache-Control": "no-store" } })
}
