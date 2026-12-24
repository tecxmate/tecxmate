"use client"

import { localPath } from "@/lib/local-path"
import { Fragment, useEffect, useState } from "react"
import { useLanguage } from "@/components/language-provider"
import { pillButton } from "@/components/ui/pill-button"
import { VOICETECX_WIN_ZIP, WINDOWS_PAUSED, WINDOWS_PAUSED_LINE, type Bi, type ProductSpec } from "@/lib/product-specs"

/**
 * Helpers for the SkyTecx page. The hero itself is the family's (components/product-story-page.tsx, Niko, 2026-12-23);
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
 * SkyTecx's calls to action, in the hero and the closing band: one Download button and the waitlist, then the other
 * ways in as small text links. `ctas` is spec.ctas: the first two are buttons, the rest links.
 */
export function SkyTecxCtas({ ctas, className = "", rowClassName = "justify-center" }: { ctas: ProductSpec["ctas"]; className?: string; rowClassName?: string }) {
  const { language } = useLanguage()
  const tx = (v: Bi) => v[language === "zh" ? "zh" : "en"]
  // Download gives the file for this computer, as the top bar's button does.
  const [onWindows, setOnWindows] = useState(false)
  useEffect(() => setOnWindows(/Windows/i.test(navigator.userAgent)), [])
  return (
    <div className={`flex flex-col gap-3 ${className}`}>
      <div className={`flex flex-wrap gap-2 sm:gap-2.5 ${rowClassName}`}>
        {ctas.slice(0, 2).filter((c) => !(WINDOWS_PAUSED && onWindows && c.primary)).map((c) => (
          <a key={c.href} href={c.primary && onWindows ? VOICETECX_WIN_ZIP : localPath(c.href, language)} className={pillButton(!!c.primary)}>
            {tx(c.label)}
          </a>
        ))}
      </div>
      <p className="text-sm text-muted-foreground">
        {ctas.slice(2).map((c, i) => (
          <Fragment key={c.href}>
            {i > 0 && <span aria-hidden="true"> · </span>}
            {WINDOWS_PAUSED && c.href.includes("SkyTecx-Windows") ? tx(WINDOWS_PAUSED_LINE) : <a href={localPath(c.href, language)} className="inline-block py-1 underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8c52ff]">
              {tx(c.label)}
            </a>}
          </Fragment>
        ))}
      </p>
    </div>
  )
}
