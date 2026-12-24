import { NextRequest, NextResponse } from "next/server"
import { isAccountSignInReady } from "@/lib/account-admin"
import { isAdmin, isPasswordOn } from "@/lib/admin-auth"

export const dynamic = "force-dynamic"

/** Tells the admin pages whether this browser may enter (account session, or the password in its header), and which ways in are set up. */
export async function GET(request: NextRequest) {
  return NextResponse.json({ signedIn: await isAdmin(request), ready: isAccountSignInReady(), password: isPasswordOn() }, { headers: { "Cache-Control": "no-store" } })
}
