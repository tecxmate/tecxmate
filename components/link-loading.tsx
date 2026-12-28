"use client"

import { useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import { useLanguage } from "@/components/language-provider"

/**
 * Shows that a tap on a link was received (Niko, 2026-12-29): the link dims at once, and a line runs along the bottom of
 * the top bar until the next page is there. A page that was fetched beforehand opens before the line appears.
 */
const LONGEST = 12_000

function leadsToAnotherPage(e: MouseEvent): HTMLAnchorElement | null {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return null
  const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null
  if (!a || a.hasAttribute("download") || (a.target && a.target !== "_self")) return null
  const to = new URL(a.href, location.href)
  if (to.origin !== location.origin || to.pathname === location.pathname) return null
  // files and API addresses leave the visitor on this page
  if (to.pathname.startsWith("/api/") || /\/download$/.test(to.pathname) || /\.[a-z0-9]+$/i.test(to.pathname)) return null
  return a
}

export function LinkLoading() {
  const pathname = usePathname()
  const { language } = useLanguage()
  const [link, setLink] = useState<HTMLAnchorElement | null>(null)

  useEffect(() => {
    const click = (e: MouseEvent) => { const a = leadsToAnotherPage(e); if (a) setLink(a) }
    const stop = () => setLink(null)
    document.addEventListener("click", click, true)
    window.addEventListener("pageshow", stop)
    window.addEventListener("popstate", stop)
    return () => {
      document.removeEventListener("click", click, true)
      window.removeEventListener("pageshow", stop)
      window.removeEventListener("popstate", stop)
    }
  }, [])

  // the new page is here
  useEffect(() => setLink(null), [pathname])

  useEffect(() => {
    if (!link) return
    link.setAttribute("data-loading", "")
    const t = setTimeout(() => setLink(null), LONGEST)
    return () => { clearTimeout(t); link.removeAttribute("data-loading") }
  }, [link])

  if (!link) return null
  return (
    <div role="progressbar" aria-label={language === "zh" ? "載入中" : "Loading"} className="link-loading pointer-events-none fixed inset-x-0 top-[45px] z-[60] h-[3px] overflow-hidden">
      <div className="link-loading-line h-full bg-primary" />
    </div>
  )
}
