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
 * VoiceTecx's calls to action in the opening: one Download button, then the other ways in as small text links. The
 * Premium waitlist is not here (Niko, 2026-12-27: "put the premium button somewhere else"): its box is in the price
 * section. `ctas` is spec.ctas.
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
  return (
    <div className={`flex flex-col gap-3 ${className}`}>
      {download && (
        <div className={`flex ${rowClassName}`}>
          <a href={onWindows ? VOICETECX_WIN_ZIP : localPath(download.href, language)} className={pageButton(true)}>{onWindows ? tx({ en: "Download for Windows", zh: "下載 Windows 版" }) : tx(download.label)}</a>
        </div>
      )}
      {/* Intel Macs can't run it, so it is said before the download (Niko, 2026-12-27). */}
      {download && !onWindows && <p className="text-sm text-muted-foreground">{tx({ en: "Needs an M1 or later and macOS 14 or later. Intel Macs are not supported.", zh: "需要 M1 或更新的晶片、macOS 14 以上。不支援 Intel Mac。" })}</p>}
      <p className="text-sm text-muted-foreground">
        {onLinux && <>{tx(MAC_ONLY_LINE)}<span aria-hidden="true"> · </span></>}
        {ctas.filter((c) => !c.primary && !c.href.endsWith("#pricing")).map((c, i) => (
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
