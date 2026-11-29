"use client"

import { useLanguage } from "@/components/language-provider"

/**
 * Home hero background for VoiceTecx: a simpler, background-only version of the VoiceTecx scene
 * (components/voicetecx-hero-art.tsx): a screen, the Listening pill and a sentence typing itself.
 */
export default function VoiceTecxBg() {
  const { t } = useLanguage()
  return (
    <div className="hbg-svg flex items-start justify-center pt-[24%] md:items-center md:pt-0" aria-hidden="true">
      <div className="relative w-[88%] md:w-[78%] max-w-[720px] opacity-80 md:opacity-100 aspect-[16/10] rounded-[18px] border border-white/15 bg-white/[0.03]">
        <div className="absolute left-1/2 top-[7%] -translate-x-1/2 flex items-center gap-2 rounded-full bg-black/80 px-3 py-1.5 ring-1 ring-white/10">
          <span className="h-2 w-2 rounded-full bg-[#8c52ff] hbg-blink" />
          <span className="text-[11px] text-white/80 whitespace-nowrap">{t("hero_bg_vt_listening")}</span>
          <span className="flex items-end gap-[3px] h-3">
            {[0, 1, 2, 3, 4].map((i) => (
              <span key={i} className="w-[3px] rounded-full bg-white/70 hbg-bar" style={{ animationDelay: `${i * 90}ms` }} />
            ))}
          </span>
        </div>
        <div className="absolute left-[8%] right-[8%] top-[28%] bottom-[14%] rounded-md border border-white/10 bg-white/[0.04] p-[4%]">
          <div className="flex gap-1.5 mb-4">
            {[0, 1, 2].map((i) => (
              <span key={i} className="h-2 w-2 rounded-full bg-white/20" />
            ))}
          </div>
          <p className="hbg-type text-white/80 text-sm sm:text-lg leading-relaxed">{t("hero_bg_vt_typed")}</p>
        </div>
      </div>
    </div>
  )
}
