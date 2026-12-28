"use client"

import Link from "@/components/local-link"
import { Mail, Phone } from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { company } from "@/lib/company"
import { SkyTecxPhoneDownload } from "@/components/skytecx-phone-download"

/** VoiceTecx support contacts (Niko, 2026-11-29): the company address and the Taiwan and Vietnam phone numbers. */
export const VOICETECX_SUPPORT_EMAIL = company.contactEmail

/**
 * The VoiceTecx links and support contact, shown on every VoiceTecx page above the site footer (Paddle's domain review
 * asks for pricing, terms, refund and privacy pages linked from the product, and a support email and phone number).
 */
export function VoiceTecxFooterLinks() {
  const { t, language } = useLanguage()
  const links: [string, Parameters<typeof t>[0]][] = [
    ["/products/voicetecx/support", "vtf_support"],
    ["/products/voicetecx#specs", "vtf_specs"],
    ["/products/voicetecx/whats-new", "vtf_new"],
    ["/products/voicetecx#pricing", "vtf_pricing"],
    ["/products/voicetecx/terms", "vtf_terms"],
    ["/products/voicetecx/refund", "vtf_refund"],
    ["/products/voicetecx/privacy", "vtf_privacy"],
    ["/products/voicetecx/enterprise", "vtf_enterprise"],
  ]
  return (
    <nav aria-label="VoiceTecx" className="border-t border-border bg-muted">
      <SkyTecxPhoneDownload />
      <div className="container px-4 md:px-6 max-w-6xl py-6 flex flex-col gap-3 text-sm">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <Link href="/products/voicetecx" className="font-semibold text-foreground">VoiceTecx</Link>
          {links.map(([href, key]) => (
            <Link key={href} href={href} className="whitespace-nowrap text-muted-foreground hover:text-primary">{t(key)}</Link>
          ))}
        </div>
        {/* Two rows, each item kept on one line (Niko, 2026-11-29: "do not let it cut lines") */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border pt-3 text-muted-foreground">
          <span className="font-medium text-foreground">{t("vtf_contact")}</span>
          <a href={`mailto:${VOICETECX_SUPPORT_EMAIL}`} className="inline-flex items-center gap-1.5 whitespace-nowrap hover:text-primary">
            <Mail className="h-4 w-4" aria-hidden="true" />
            {VOICETECX_SUPPORT_EMAIL}
          </a>
          {[company.phone.tw, company.phone.vn].map((ph) => (
            <a key={ph.tel} href={`tel:${ph.tel}`} className="inline-flex items-center gap-1.5 hover:text-primary whitespace-nowrap">
              <Phone className="h-4 w-4" aria-hidden="true" />
              {ph.display}
            </a>
          ))}
        </div>
        {/* Until the renamed build is out (planned 12 January 2027). */}
        <p className="text-muted-foreground">{language === "zh" ? "下次更新之前，App 仍顯示舊名 SkyTecx。" : "The app shows its earlier name, SkyTecx, until the next update."}</p>
      </div>
    </nav>
  )
}
