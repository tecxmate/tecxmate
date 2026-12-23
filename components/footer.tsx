"use client"

import { useEffect, useState } from "react"
import Link from "@/components/local-link"
import { Wordmark } from "@/components/brand/logo"
import { CalendarDays } from "lucide-react"
import { SocialIconSvg } from "@/components/brand/social-icons"
import { useLanguage } from "@/components/language-provider"
import { ThemeToggle } from "@/components/theme-toggle"
import { Globe } from "lucide-react"
import { useConsent } from "@/components/consent/consent-provider"
import { company } from "@/lib/company"
import { SHOW_LEARN } from "@/lib/features"
import type { CompanyInfo } from "@/lib/site-content"

// The contact row, in the order people reach for them: chat apps first, then socials, then booking a call.
const CONTACT_LINKS = (co: { social: Record<string, string> }, bookLabel: string) => [
  { label: "LINE", href: "https://lin.ee/PHAOtCo", icon: <SocialIconSvg name="line" /> },
  { label: "WhatsApp", href: "https://wa.me/886966860602", icon: <SocialIconSvg name="whatsapp" /> },
  { label: "LinkedIn", href: co.social.linkedin, icon: <SocialIconSvg name="linkedin" /> },
  // Facebook, Instagram and X are off until we are on them (Niko, 2026-11-30); their icons stay in
  // components/brand/social-icons.tsx and their links in lib/company.ts, so turning one back on is one line here.
  { label: "Hugging Face", href: "https://huggingface.co/tecxmate", icon: <SocialIconSvg name="huggingface" /> },
  { label: bookLabel, href: co.social.booking, icon: <CalendarDays className="h-5 w-5" /> },
]

export function Footer() {
  const { language, setLanguage, t } = useLanguage()
  const { openSettings } = useConsent()
  const cookieSettingsLabel =
    language === "zh" ? "Cookie 設定" : "Cookie settings"
  const [live, setLive] = useState<CompanyInfo | null>(null)

  useEffect(() => {
    fetch("/api/content", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((c) => {
        if (c?.company) setLive(c.company)
      })
      .catch(() => {})
  }, [])

  // Live content overrides the static defaults once it arrives.
  const co = live ?? company
  // Chinese takes the full-width colon (：), English a colon and a space
  const sep = language === "zh" ? "：" : ": "
  // The short address is set in code (Niko, 2026-11-18); Admin still stores the long one.
  // The full street address stays in the legal pages and the structured data.
  const displayAddress = company.addressDisplay?.[language] || company.addressDisplay?.en || t("address")

  return (
    <footer id="footer" className="bg-alt-black py-12 md:py-16 border-0">
      <div className="container px-4 md:px-6 max-w-6xl">
        <div className="grid gap-8 md:grid-cols-12 md:gap-6">
          {/* Brand & Social */}
          <div className="space-y-4 md:col-span-4">
            <Link href="/" className="flex items-baseline gap-2 max-md:min-h-11 max-md:items-center">
              <span className="text-2xl text-white">
                {/* all white on the black footer, the x too (Niko, 2026-12-24) */}
                <Wordmark className="block h-[0.78em] w-auto" />
              </span>
            </Link>
            {/* Contact as icons (Niko, 2026-11-29): socials, chat apps and booking in one row; the email is spelled out
                in the company block on the right, where the law asks for a contact method. Each target is 44px on phones, 40px above. */}
            <ul className="-ml-3 md:-ml-2.5 flex flex-wrap items-center">
              {CONTACT_LINKS(co, t("book_discovery_call")).map((l) => (
                <li key={l.label}>
                  <a
                    href={l.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={l.label}
                    className="grid h-11 w-11 md:h-10 md:w-10 place-items-center rounded-full text-gray-400 hover:text-white hover:bg-white/10 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    {l.icon}
                    <span className="sr-only">{l.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links */}
          <div className="space-y-3 md:col-span-2">
            <ul className="md:space-y-2 text-sm text-gray-300">
              <li>
                <Link href="/research" className="max-md:inline-flex max-md:min-h-11 max-md:items-center hover:text-white transition-colors duration-200">
                  {t("nav_research")}
                </Link>
              </li>
              {SHOW_LEARN && (
                <li>
                  <Link href="/learn" className="max-md:inline-flex max-md:min-h-11 max-md:items-center hover:text-white transition-colors duration-200">
                    {t("nav_learn")}
                  </Link>
                </li>
              )}
              <li>
                <Link href="/about" className="max-md:inline-flex max-md:min-h-11 max-md:items-center hover:text-white transition-colors duration-200">
                  {t("about")}
                </Link>
              </li>
              <li>
                <Link href="/blog" className="max-md:inline-flex max-md:min-h-11 max-md:items-center hover:text-white transition-colors duration-200">
                  {t("news_insights")}
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="max-md:inline-flex max-md:min-h-11 max-md:items-center hover:text-white transition-colors duration-200">
                  {t("privacy_policy")}
                </Link>
              </li>
              <li>
                <Link href="/terms-of-service" className="max-md:inline-flex max-md:min-h-11 max-md:items-center hover:text-white transition-colors duration-200">
                  {t("terms_of_service")}
                </Link>
              </li>
              <li>
                <button type="button" onClick={openSettings} className="max-md:inline-flex max-md:min-h-11 max-md:items-center hover:text-white transition-colors duration-200">
                  {cookieSettingsLabel}
                </button>
              </li>
            </ul>
          </div>

          {/* Legal & Contact - organized by country */}
          <div className="space-y-4 md:col-span-6">
            <div className="space-y-4 text-sm text-gray-300">
              <div className="space-y-2">
                <p className="font-medium text-white text-sm sm:text-base">{co.legalName.en}</p>
                <p className="text-gray-300 text-xs sm:text-sm leading-relaxed">{t("footer_add")}{sep}{displayAddress}</p>
                {/* Owner details a selling website in Vietnam shows: name, head-office address, business registration
                    number (the enterprise code, which is also the tax code) and a phone number or another online
                    contact (here the email). That list is Decree 52/2013 art. 29 as amended by Decree 85/2021; since
                    1 July 2026 the Law on E-commerce 2025 (122/2025/QH15) and Decree 248/2026 govern, and their
                    disclosure list still needs checking against the official text. */}
                <p className="text-gray-300 text-xs sm:text-sm">
                  {t("footer_tax")}{sep}{co.taxNumber}
                  {/* the certificate's date and place of issue, which the owner details also list */}
                  {language === "zh"
                    ? `，${company.registrationDate.replace(/^(\d+)-0?(\d+)-0?(\d+)$/, "$1 年 $2 月 $3 日")}於${company.registrationPlace.zh}核發`
                    : `, issued ${new Date(company.registrationDate + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}, ${company.registrationPlace.en}`}
                </p>
                <p className="text-gray-300 text-xs sm:text-sm">
                  {t("footer_mail")}{sep}
                  <a href={`mailto:${co.contactEmail}`} className="max-md:inline-flex max-md:min-h-11 max-md:items-center text-white hover:text-primary transition-colors duration-200">
                    {co.contactEmail}
                  </a>
                </p>
              </div>
              {/* Taiwan representative, below the Vietnamese company's details (Niko, 2026-11-30) */}
              <div className="space-y-2">
                <p className="text-gray-300 text-xs sm:text-sm">{t("footer_tw_rep")}{sep}Nikolas Doan 段皇方</p>
                {/* No phone number in the footer (Niko, 2026-12-23); email is the contact. */}
                <p className="text-gray-300 text-xs sm:text-sm">
                  {t("footer_mail")}{sep}
                  <a href="mailto:nikolas@tecxmate.com" className="max-md:inline-flex max-md:min-h-11 max-md:items-center text-white hover:text-primary transition-colors duration-200">nikolas@tecxmate.com</a>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Cookie settings sits in the link list above; the admin pages have no link: open /admin directly. */}
        <div className="mt-10 pt-6 text-sm text-white flex flex-wrap items-center gap-x-6 gap-y-3 sm:justify-between">
          {/* Language and theme also live here, so pages whose bar has no room for them (SkyTecx) keep them. */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLanguage(language === "zh" ? "en" : "zh")}
              className="inline-flex h-11 items-center gap-2 rounded-full px-3 text-white/80 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8c52ff]"
            >
              <Globe className="h-4 w-4" aria-hidden="true" />
              {language === "zh" ? "English" : "繁體中文"}
            </button>
            <span className="text-white/80 [&_button]:text-white/80 [&_button:hover]:text-white [&_button:hover]:bg-white/10">
              <ThemeToggle />
            </span>
          </div>
          <p className="whitespace-nowrap text-white">
            © {new Date().getFullYear()} {co.name.toUpperCase()}. {t("all_rights_reserved")}
          </p>
        </div>
      </div>
    </footer>
  )
}
