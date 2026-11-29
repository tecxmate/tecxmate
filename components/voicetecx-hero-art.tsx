"use client"

import { useEffect, useState } from "react"
import { Check } from "lucide-react"
import { useLanguage } from "@/components/language-provider"

/**
 * The VoiceTecx hero (Niko, 2026-11-29): a Mac with the VoiceTecx mark, a person presses the shortcut (⌥ Space, the
 * app's default), says a sentence, and the text appears at the cursor. Same language as the site's other animations:
 * gray for the world, purple for what VoiceTecx adds. A short loop; with reduced motion it shows the finished state.
 */
const LINES = {
  zh: {
    app: "備忘錄",
    said: "明天下午三點跟 David 開 meeting",
    typed: "明天下午 3 點跟 David 開 meeting。",
    listening: "聆聽中",
    done: "完成",
  },
  en: {
    app: "Notes",
    said: "send the deck to Amy by friday thanks",
    typed: "Send the deck to Amy by Friday, thanks.",
    listening: "Listening",
    done: "Done",
  },
}

// idle → press → speak → write → hold, then again
type Phase = "idle" | "press" | "speak" | "write" | "hold"
const TIMES: Record<Phase, number> = { idle: 900, press: 700, speak: 2400, write: 1300, hold: 2600 }
const NEXT: Record<Phase, Phase> = { idle: "press", press: "speak", speak: "write", write: "hold", hold: "idle" }

function Mark({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-block rounded-[22.5%] bg-[#141414] overflow-hidden ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/products/voicetecx-mark.svg" alt="" className="block w-full h-full" />
    </span>
  )
}

export function VoiceTecxHeroArt() {
  const { language } = useLanguage()
  const L = LINES[language === "zh" ? "zh" : "en"]
  const [phase, setPhase] = useState<Phase>("hold")
  const [chars, setChars] = useState(L.typed.length)
  const [still, setStill] = useState(true)

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    setStill(reduce)
    if (!reduce) {
      setPhase("idle")
      setChars(0)
    }
  }, [])

  useEffect(() => {
    if (still) return
    const id = window.setTimeout(() => setPhase(NEXT[phase]), TIMES[phase])
    return () => window.clearTimeout(id)
  }, [phase, still])

  // The text arrives fast once VoiceTecx writes: a few characters per frame, not a typewriter.
  useEffect(() => {
    if (still) return setChars(L.typed.length)
    if (phase === "idle") return setChars(0)
    if (phase !== "write") return
    const step = Math.max(1, Math.ceil(L.typed.length / 14))
    const id = window.setInterval(() => setChars((c) => Math.min(L.typed.length, c + step)), 45)
    return () => window.clearInterval(id)
  }, [phase, still, L.typed.length])

  const pressed = phase === "press" || phase === "speak"
  const pill = phase === "press" || phase === "speak" || phase === "write"
  const speaking = phase === "speak"
  const shown = phase === "write" || phase === "hold" ? L.typed.slice(0, chars) : ""

  return (
    <div className="relative w-full select-none" aria-hidden="true">
      <div className="flex items-end gap-3 sm:gap-4">
        {/* The Mac */}
        <div className="flex-1 min-w-0">
          <div className="rounded-t-[14px] bg-[#1d1d1f] p-[3.5%] pb-0 shadow-[0_18px_40px_rgba(0,0,0,0.25)]">
            <div className="relative aspect-[16/10.4] overflow-hidden rounded-[4px] bg-[#f5f5f7] dark:bg-[#2c2c2e]">
              {/* menu bar with the VoiceTecx item */}
              <div className="flex h-[7%] items-center justify-end gap-1.5 bg-white/80 px-[3%] dark:bg-black/30">
                <span className="h-[3px] w-[10%] rounded-full bg-zinc-300 dark:bg-zinc-600" />
                <Mark className={`h-[70%] aspect-square transition-shadow ${pill ? "ring-2 ring-primary" : ""}`} />
              </div>
              {/* the note window */}
              <div className="absolute left-[8%] right-[8%] top-[16%] bottom-[10%] rounded-md bg-white shadow-sm dark:bg-[#1c1c1e]">
                <div className="flex items-center gap-1 border-b border-zinc-200 px-[4%] py-[2.5%] dark:border-zinc-700">
                  {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
                    <span key={c} className="h-[7px] w-[7px] rounded-full" style={{ background: c }} />
                  ))}
                  <span className="ml-2 text-[9px] sm:text-[11px] text-zinc-500">{L.app}</span>
                </div>
                <p className="px-[5%] pt-[5%] text-[11px] sm:text-[14px] leading-snug text-zinc-900 dark:text-zinc-100">
                  <span className={phase === "write" || phase === "hold" ? "text-zinc-900 dark:text-zinc-50" : ""}>{shown}</span>
                  <span className="ml-px inline-block h-[1.05em] w-[1.5px] translate-y-[2px] bg-primary motion-safe:animate-pulse" />
                </p>
              </div>
              {/* the VoiceTecx pill: appears on the shortcut, shows the voice, then done */}
              <div
                className={`absolute left-1/2 bottom-[5%] flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#141414]/95 px-3 py-1.5 text-white shadow-lg transition-all duration-300 ${
                  pill || phase === "hold" ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
                } ${phase === "hold" ? "!opacity-0" : ""}`}
              >
                <Mark className="h-4 w-4" />
                {phase === "write" ? (
                  <span className="flex items-center gap-1 text-[10px] sm:text-xs">
                    <Check className="h-3 w-3 text-primary" strokeWidth={3} />
                    {L.done}
                  </span>
                ) : (
                  <span className="flex items-center gap-[3px]">
                    {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                      <span
                        key={i}
                        className={`w-[3px] rounded-full bg-primary ${speaking ? "motion-safe:animate-[vt-bar_0.9s_ease-in-out_infinite]" : ""}`}
                        style={{ height: speaking ? 14 : 4, animationDelay: `${i * 90}ms` }}
                      />
                    ))}
                    <span className="ml-1 text-[10px] sm:text-xs text-white/80">{L.listening}</span>
                  </span>
                )}
              </div>
            </div>
            {/* the VoiceTecx mark on the Mac's chin */}
            <div className="flex items-center justify-center gap-1.5 py-[2.2%]">
              <img src="/products/voicetecx-mark.svg" alt="" className="h-4 w-4 sm:h-5 sm:w-5" />
              <span className="text-[9px] sm:text-[11px] font-semibold tracking-wide text-white/70">VoiceTecx</span>
            </div>
          </div>
          {/* the base with the shortcut keys: ⌥ and Space */}
          <div className="relative h-3 rounded-b-[10px] bg-gradient-to-b from-[#d1d1d6] to-[#a1a1a6] dark:from-[#48484a] dark:to-[#2c2c2e]">
            <span className="absolute left-1/2 top-0 h-1 w-[16%] -translate-x-1/2 rounded-b-md bg-black/15" />
          </div>
          <div className="mt-4 flex items-center justify-center gap-2">
            {[
              { k: "⌥", w: "w-11" },
              { k: language === "zh" ? "空白鍵" : "Space", w: "w-32" },
            ].map(({ k, w }) => (
              <span
                key={k}
                className={`${w} h-10 rounded-md border text-sm font-medium flex items-center justify-center transition-all duration-150 ${
                  pressed
                    ? "translate-y-[2px] border-primary bg-primary text-white shadow-none"
                    : "border-zinc-300 bg-white text-zinc-700 shadow-[0_2px_0_#d4d4d8] dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-200 dark:shadow-[0_2px_0_#3f3f46]"
                }`}
              >
                {k}
              </span>
            ))}
          </div>
        </div>

        {/* The person, speaking */}
        <div className="relative hidden w-[26%] shrink-0 sm:block">
          <div
            className={`absolute bottom-[calc(100%+10px)] right-0 w-[220%] rounded-2xl rounded-br-sm border border-border bg-card px-3 py-2 text-xs sm:text-sm text-foreground shadow-md transition-all duration-300 ${
              speaking ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
            }`}
          >
            “{L.said}”
          </div>
          <svg viewBox="0 0 100 120" className="w-full">
            <circle cx="50" cy="38" r="22" className="fill-zinc-300 dark:fill-zinc-600" />
            <path d="M8 120c0-30 18-48 42-48s42 18 42 48z" className="fill-zinc-300 dark:fill-zinc-600" />
            {speaking &&
              [0, 1, 2].map((i) => (
                <path
                  key={i}
                  d={`M${78 + i * 7} ${30 - i * 3}q${5 + i * 2} ${8 + i * 3} 0 ${16 + i * 6}`}
                  fill="none"
                  strokeWidth="3"
                  strokeLinecap="round"
                  className="stroke-primary motion-safe:animate-[vt-wave_1s_ease-in-out_infinite]"
                  style={{ animationDelay: `${i * 150}ms` }}
                />
              ))}
          </svg>
        </div>
      </div>
      {/* On phones the person is hidden: the spoken sentence shows under the keys instead */}
      <p
        className={`sm:hidden mt-3 text-center text-sm text-muted-foreground transition-opacity duration-300 ${
          speaking ? "opacity-100" : "opacity-0"
        }`}
      >
        “{L.said}”
      </p>
    </div>
  )
}
