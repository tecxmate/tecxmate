import { NextResponse } from "next/server"
import { VOICETECX_DMG } from "@/lib/product-specs"

/**
 * One download address under our own name (Niko, 2026-12-22, docs/launch/LAUNCH-PLAN.md in tecxmate/voicetecx):
 * www.tecxmate.com/products/skytecx/download, and sky.tecxmate.com/download once the Cloudflare redirect points here.
 * It sends people on to the current Mac file, so when the M5 renames it SkyTecx.dmg only VOICETECX_DMG changes.
 * A temporary (302) redirect, so browsers and search engines never remember the file's own address.
 */
export const dynamic = "force-static"

export function GET() {
  return NextResponse.redirect(VOICETECX_DMG, 302)
}
