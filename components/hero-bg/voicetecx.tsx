"use client"

import { useEffect, useState } from "react"
import { useLanguage } from "@/components/language-provider"

/**
 * Home hero background for VoiceTecx (Niko, 2026-11-29): how dictation happens, told symbolically, not technically.
 * Sound comes in (a waveform swelling left to right) → the voice model (a chip whose cells light in turn, rings
 * pulsing out) → a raw transcript, word by word → three correction passes, each lighting its pill: words (fry day →
 * Friday), names (amy → Amy), punctuation (Send … Friday, thanks.). Fixed words stay purple; a check closes it.
 * The whole story plays inside one slide (about 4.5 s). Every change is opacity or transform; with reduced motion
 * the finished state shows at once.
 */

// one waveform bar every few units: speech-like loudness, a fixed shape (no randomness)
const WAVE = Array.from({ length: 64 }, (_, i) => {
  const phrase = Math.max(0, Math.sin((i / 64) * Math.PI * 3.3)) ** 0.6
  const ripple = 0.5 + 0.5 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.63))
  return Math.round(8 + 84 * phrase * ripple)
})

// when each step lands, in seconds from the slide's start
const T = { words: 1.35, pass1: 2.3, pass2: 2.9, pass3: 3.5, done: 4.0 }
type Version = { text: string; at: number; fixed?: boolean }
// each word: its versions in order; a later version replaces the one before it at its time
const SENTENCE: Record<"en" | "zh", Version[][]> = {
  en: [
    [{ text: "send", at: 0 }, { text: "Send", at: T.pass3, fixed: true }],
    [{ text: "the", at: 0 }],
    [{ text: "deck", at: 0 }],
    [{ text: "to", at: 0 }],
    [{ text: "amy", at: 0 }, { text: "Amy", at: T.pass2, fixed: true }],
    [{ text: "by", at: 0 }],
    [{ text: "fry day", at: 0 }, { text: "Friday", at: T.pass1, fixed: true }, { text: "Friday,", at: T.pass3, fixed: true }],
    [{ text: "thanks", at: 0 }, { text: "thanks.", at: T.pass3, fixed: true }],
  ],
  zh: [
    [{ text: "明天跟", at: 0 }],
    [{ text: "david", at: 0 }, { text: "David", at: T.pass2, fixed: true }],
    [{ text: "開", at: 0 }],
    [{ text: "米聽", at: 0 }, { text: "meeting", at: T.pass1, fixed: true }, { text: "meeting，", at: T.pass3, fixed: true }],
    [{ text: "記得帶報告", at: 0 }, { text: "記得帶報告。", at: T.pass3, fixed: true }],
  ],
}
// Chinese takes a space only next to a Latin word (明天跟 David 開 meeting，…): before words 1, 2 and 3
const ZH_SPACE_BEFORE = new Set([1, 2, 3])
const PASSES: Record<"en" | "zh", string[]> = {
  en: ["Words", "Names", "Punctuation"],
  zh: ["字詞", "專有名詞", "標點"],
}

function Wave({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 640 100" preserveAspectRatio="none" aria-hidden="true">
      {/* four interleaved groups of bars swell and fall as groups, so only four things animate continuously */}
      {[0, 1, 2, 3].map((g) => (
        <g key={g} className="hbg-vt-group" style={{ animationDelay: `${0.8 + g * 0.27}s` }}>
          {WAVE.map((h, i) =>
            i % 4 === g ? (
              <rect
                key={i}
                x={i * 10 + 2}
                y={50 - h / 2}
                width={5}
                height={h}
                rx={2.5}
                className={i % 7 === 3 ? "hbg-vt-bar hbg-wbar-accent" : "hbg-vt-bar"}
                // the sound arrives left to right
                style={{ animationDelay: `${(i * 0.012).toFixed(3)}s` }}
              />
            ) : null,
          )}
        </g>
      ))}
    </svg>
  )
}

// a short connector with data moving along it
function Link({ vertical }: { vertical?: boolean }) {
  return (
    <svg
      className={vertical ? "h-6 w-3 shrink-0" : "h-3 w-10 lg:w-14 shrink-0"}
      viewBox={vertical ? "0 0 10 40" : "0 0 40 10"}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {vertical ? (
        <>
          <line x1={5} y1={0} x2={5} y2={40} className="hbg-line" vectorEffect="non-scaling-stroke" />
          <line x1={5} y1={0} x2={5} y2={40} pathLength={1000} className="hbg-flow" vectorEffect="non-scaling-stroke" />
        </>
      ) : (
        <>
          <line x1={0} y1={5} x2={40} y2={5} className="hbg-line" vectorEffect="non-scaling-stroke" />
          <line x1={0} y1={5} x2={40} y2={5} pathLength={1000} className="hbg-flow" vectorEffect="non-scaling-stroke" />
        </>
      )}
    </svg>
  )
}

// the voice model: a chip whose cells light in turn while it listens, rings pulsing out
function Model() {
  return (
    <div className="relative grid h-14 w-14 md:h-20 md:w-20 shrink-0 place-items-center">
      <span className="hbg-vt-ring absolute inset-0 rounded-2xl border-2 border-[#8c52ff]" />
      <span className="hbg-vt-ring absolute inset-0 rounded-2xl border-2 border-[#8c52ff]" style={{ animationDelay: "0.9s" }} />
      <div className="relative grid h-full w-full grid-cols-3 gap-1.5 md:gap-2 rounded-2xl border-2 border-[#8c52ff] bg-[rgb(var(--hero-bg))] p-2.5 md:p-3.5">
        {Array.from({ length: 9 }, (_, i) => (
          <span key={i} className="hbg-vt-cell rounded-full bg-[#8c52ff]" style={{ animationDelay: `${(0.5 + ((i * 4) % 9) * 0.09).toFixed(2)}s` }} />
        ))}
      </div>
    </div>
  )
}

// Seconds since the scene mounted (it remounts each time VoiceTecx is featured), ticking at each moment the text
// changes. With reduced motion it jumps straight to the end: the corrected sentence, no steps.
function useClock() {
  const [now, setNow] = useState(-1)
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setNow(99)
      return
    }
    const marks = [...Array.from({ length: 8 }, (_, i) => T.words + i * 0.09), T.pass1, T.pass2, T.pass3, T.done]
    const ids = marks.map((m) => window.setTimeout(() => setNow(m), m * 1000))
    return () => ids.forEach((id) => window.clearTimeout(id))
  }, [])
  return now
}

export default function VoiceTecxBg() {
  const { language } = useLanguage()
  const lang = language === "zh" ? "zh" : "en"
  const words = SENTENCE[lang]
  const now = useClock()
  return (
    <div
      className="hbg-svg flex flex-col items-center justify-center gap-0 px-6 md:flex-row md:justify-end md:gap-0 md:pr-[6%] md:pl-0"
      aria-hidden="true"
    >
      {/* sound in: across the top on phones; on wider screens it runs in from the left edge, under the text */}
      <Wave className="h-14 w-full max-w-[420px] md:h-28 md:max-w-none md:flex-1" />
      <span className="md:hidden"><Link vertical /></span>
      <span className="hidden md:block"><Link /></span>
      <Model />
      <span className="md:hidden"><Link vertical /></span>
      <span className="hidden md:block"><Link /></span>

      {/* the transcript and the passes that correct it */}
      <div className="relative w-full max-w-[420px] md:w-[34%] md:max-w-[520px] shrink-0 rounded-2xl border border-[rgb(var(--hero-fg)/0.15)] bg-[rgb(var(--hero-bg))] p-4 md:p-6">
        <p className="text-[15px] md:text-xl leading-relaxed text-[rgb(var(--hero-fg)/0.85)] min-h-[3.4em]">
          {words.map((versions, w) => {
            if (now < T.words + w * 0.09) return null
            // the word as it stands now: its latest version whose time has come; it swaps in place, so the line
            // reflows like real text and no word keeps the width of an older spelling
            const v = [...versions].reverse().find((x) => x.at <= now) ?? versions[0]
            return (
              <span key={w}>
                {w > 0 && (lang === "en" || ZH_SPACE_BEFORE.has(w)) ? " " : ""}
                <span key={v.text} className={`hbg-vt-word ${v.fixed ? "text-[#8c52ff] font-medium" : ""}`}>
                  {v.text}
                </span>
              </span>
            )
          })}
        </p>
        <div className="mt-3 md:mt-4 flex flex-wrap items-center gap-1.5 md:gap-2">
          {PASSES[lang].map((label, i) => (
            <span
              key={label}
              className="hbg-vt-pass inline-flex items-center gap-1.5 rounded-full border border-[#8c52ff]/50 px-2.5 py-1 text-[11px] md:text-xs text-[rgb(var(--hero-fg)/0.8)] whitespace-nowrap"
              style={{ animationDelay: `${[T.pass1, T.pass2, T.pass3][i]}s` }}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#8c52ff]" />
              {label}
            </span>
          ))}
          <span className="hbg-vt-done ml-auto grid h-6 w-6 place-items-center rounded-full bg-[#8c52ff] text-white" style={{ animationDelay: `${T.done}s` }}>
            <svg viewBox="0 0 12 12" className="h-3 w-3" aria-hidden="true">
              <path d="M2.5 6.2l2.3 2.3 4.7-5" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </div>
      </div>
    </div>
  )
}
