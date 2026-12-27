"use client"

import { localPath } from "@/lib/local-path"
import { Fragment, useEffect, useState } from "react"
import { useLanguage } from "@/components/language-provider"
import { pageButton } from "@/components/ui/page-button"
import { VOICETECX_WIN_ZIP, WINDOWS_PAUSED, WINDOWS_PAUSED_LINE, MAC_ONLY_LINE, isLinuxDesktop, type Bi, type ProductSpec } from "@/lib/product-specs"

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
 * VoiceTecx's calls to action in the opening: Download and Enterprise, side by side (Niko, 2026-12-27: "equally
 * important"). The Premium waitlist is not here ("put the premium button somewhere else"): its box is in the price section. `ctas` is spec.ctas.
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
  const download = onLinux || (WINDOWS_PAUSED && onWindows) ? undefined : ctas.find((c) => c.primary)
  const enterprise = ctas.find((c) => c.href.endsWith("/enterprise"))
  // Only the people it concerns read about it here; the others find it in the specifications.
  const note = onLinux ? MAC_ONLY_LINE : WINDOWS_PAUSED && onWindows ? WINDOWS_PAUSED_LINE : null
  return (
    <div className={`flex flex-col gap-3 ${className}`}>
      <div className={`flex flex-col gap-3 sm:flex-row ${rowClassName}`}>
        {download && (
          <a href={onWindows ? VOICETECX_WIN_ZIP : localPath(download.href, language)} className={pageButton(true)}>
            {onWindows ? tx({ en: "Download for Windows", zh: "下載 Windows 版" }) : tx(download.label)}
          </a>
        )}
        {enterprise && <a href={localPath(enterprise.href, language)} className={pageButton(false)}>{tx(enterprise.label)}</a>}
      </div>
      {/* Until the renamed build is out (planned 12 January 2027). */}
      {download && !onWindows && <p className="text-sm text-muted-foreground">{tx({ en: "The app shows its earlier name, SkyTecx, until the next update.", zh: "下次更新之前，App 仍顯示舊名 SkyTecx。" })}</p>}
      {note && <p className="text-sm text-muted-foreground">{tx(note)}</p>}
    </div>
  )
}
