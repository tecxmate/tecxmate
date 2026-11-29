"use client"

import { useLanguage } from "@/components/language-provider"

/**
 * Home hero background for VoiceTecx: a simpler, background-only version of the VoiceTecx scene
 * (components/voicetecx-hero-art.tsx): a screen, the Listening pill and a sentence typing itself.
 */
// speech-like loudness: a few phrases with pauses between them, a fixed shape (no randomness)
const WAVE = Array.from({ length: 100 }, (_, i) => {
  const phrase = Math.max(0, Math.sin((i / 100) * Math.PI * 5.3)) ** 0.6
  const ripple = 0.55 + 0.45 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.63))
  return Math.round(12 + 300 * phrase * ripple)
})

export default function VoiceTecxBg() {
  const { t } = useLanguage()
  return (
    <div className="hbg-svg flex items-center justify-center md:justify-end md:pr-[6%]" aria-hidden="true">
      {/* wider screens: the voice itself, a waveform across the whole frame, behind the screen and under the text */}
      <svg className="hbg-svg hidden md:block" viewBox="0 0 1600 880" preserveAspectRatio="xMidYMid slice">
        {WAVE.map((h, i) => (
          <rect
            key={i}
            x={i * 16 + 5}
            y={440 - h / 2}
            width={6}
            height={h}
            rx={3}
            className={i % 9 === 4 ? "hbg-wbar hbg-wbar-accent" : "hbg-wbar"}
            style={{ animationDelay: `${((i * 37) % 23) * 0.06}s` }}
          />
        ))}
      </svg>
      <div className="relative w-[80%] md:w-[44%] max-w-[720px] aspect-[16/10] rounded-[18px] border border-[rgb(var(--hero-fg)/0.15)] bg-[rgb(var(--hero-bg))] shadow-[0_0_0_1px_rgb(var(--hero-fg)/0.04)]">
        <div className="absolute left-1/2 top-[7%] -translate-x-1/2 flex items-center gap-2 rounded-full bg-[rgb(var(--hero-bg)/0.85)] px-3 py-1.5 ring-1 ring-[rgb(var(--hero-fg)/0.1)]">
          <span className="h-2 w-2 rounded-full bg-[#8c52ff] hbg-blink" />
          <span className="text-[11px] text-[rgb(var(--hero-fg)/0.8)] whitespace-nowrap">{t("hero_bg_vt_listening")}</span>
          <span className="flex items-end gap-[3px] h-3">
            {[0, 1, 2, 3, 4].map((i) => (
              <span key={i} className="w-[3px] rounded-full bg-[rgb(var(--hero-fg)/0.7)] hbg-bar" style={{ animationDelay: `${i * 90}ms` }} />
            ))}
          </span>
        </div>
        <div className="absolute left-[8%] right-[8%] top-[28%] bottom-[14%] rounded-md border border-[rgb(var(--hero-fg)/0.1)] bg-[rgb(var(--hero-fg)/0.04)] p-[4%]">
          <div className="flex gap-1.5 mb-4">
            {[0, 1, 2].map((i) => (
              <span key={i} className="h-2 w-2 rounded-full bg-[rgb(var(--hero-fg)/0.2)]" />
            ))}
          </div>
          {/* typed one character at a time with opacity only (no clipping, so no glyph is ever cut in half) */}
          <p className="text-[rgb(var(--hero-fg)/0.8)] text-xs sm:text-base md:text-lg leading-relaxed break-words">
            {Array.from(t("hero_bg_vt_typed")).map((ch, i) => (
              <span key={i} className="hbg-char" style={{ animationDelay: `${0.4 + i * 0.07}s` }}>
                {ch}
              </span>
            ))}
          </p>
        </div>
      </div>
    </div>
  )
}
