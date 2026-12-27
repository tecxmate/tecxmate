"use client"

import { localPath } from "@/lib/local-path"
import { Fragment, useEffect, useState } from "react"
import { useLanguage } from "@/components/language-provider"
import { pageButton } from "@/components/ui/page-button"
import { VOICETECX_WIN_ZIP, WINDOWS_PAUSED, WINDOWS_PAUSED_HREF, WINDOWS_PAUSED_LINE, MAC_ONLY_LINE, isLinuxDesktop, type Bi, type ProductSpec } from "@/lib/product-specs"

/**
 * Helpers for the VoiceTecx page. The hero itself is the family's (components/product-story-page.tsx, Niko, 2026-12-23);
 * these are its line breaks and its buttons.
 */
/**
 * A line set as its phrases, so it breaks after a comma or a full stop and not inside one
 * ("Your / AI talks back", "Meetings, in / Chinese and English"). A phrase longer than the line still wraps.
 */
export function phrases(text: string) {
  return text
    .replace(/([,.;]\s+|[，。；])/g, "$1\n")
    .split("\n")
    .filter(Boolean)
    .map((part, i) => (
      <Fragment key={i}>
        <span className="inline-block">{part.trimEnd()}</span>
        {part.endsWith(" ") ? " " : null}
      </Fragment>
    ))
}

/**
 * VoiceTecx's calls to action, in the hero and the closing band: one Download button and the waitlist, then the other
 * ways in as small text links. `ctas` is spec.ctas: the first two are buttons, the rest links.
 */
export function SkyTecxCtas({ ctas, className = "", rowClassName = "justify-center" }: { ctas: ProductSpec["ctas"]; className?: string; rowClassName?: string }) {
  const { language } = useLanguage()
  const tx = (v: Bi) => v[language === "zh" ? "zh" : "en"]
  // Download gives the file for this computer, as the top bar's button does.
  const [onWindows, setOnWindows] = useState(false)
  const [onLinux, setOnLinux] = useState(false)
  useEffect(() => {
    setOnWindows(/Windows/i.test(navigator.userAgent))
    setOnLinux(isLinuxDesktop(navigator.userAgent))
  }, [])
  return (
    <div className={`flex flex-col gap-3 ${className}`}>
      <div className={`flex flex-wrap gap-2 sm:gap-2.5 ${rowClassName}`}>
        {ctas.slice(0, 2).filter((c) => !(c.primary && (onLinux || (WINDOWS_PAUSED && onWindows)))).map((c) => (
          <a key={c.href} href={c.primary && onWindows ? VOICETECX_WIN_ZIP : localPath(c.href, language)} className={pageButton(!!c.primary)}>
            {tx(c.label)}
          </a>
        ))}
      </div>
      <p className="text-sm text-muted-foreground">
        {onLinux && <>{tx(MAC_ONLY_LINE)}<span aria-hidden="true"> · </span></>}
        {ctas.slice(2).map((c, i) => (
          <Fragment key={c.href}>
            {i > 0 && <span aria-hidden="true"> · </span>}
            {c.href === WINDOWS_PAUSED_HREF ? tx(WINDOWS_PAUSED_LINE) : <a href={localPath(c.href, language)} className="inline-block py-1 underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8c52ff]">
              {tx(c.label)}
            </a>}
          </Fragment>
        ))}
      </p>
    </div>
  )
}
