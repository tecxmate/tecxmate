"use client"

import { useEffect, useState } from "react"
import { Check } from "lucide-react"
import { useLanguage } from "@/components/language-provider"

/**
 * The VoiceTecx hero (Niko, 2026-11-29): a MacBook Pro 16-inch screen (thin bezel, no notch), the VoiceTecx pill at
 * the top as in the app, a shortcut key, a person speaking, and the text appearing at the cursor. The key says
 * "Shortcut", not ⌥ Space: people set their own (Niko, 2026-11-29).
 * It loops silently, as a picture only: no sound and no "try it" (Niko: pressing a shortcut can't really dictate on a
 * web page). With reduced motion it shows the finished text.
 */
const LINES = {
  zh: {
    app: "備忘錄",
    said: "明天跟 David 開 meeting 記得帶報告",
    typed: "明天跟 David 開 meeting，記得帶報告。",
    listening: "聆聽中",
    done: "完成",
    key: "快捷鍵",
    replay: "按快捷鍵，重播示範",
  },
  en: {
    app: "Notes",
    said: "send the deck to Amy by friday thanks",
    typed: "Send the deck to Amy by Friday, thanks.",
    listening: "Listening",
    done: "Done",
    key: "Shortcut",
    replay: "Press the shortcut to replay the demo",
  },
}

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
    const id = window.setTimeout(() => {
      const next = NEXT[phase]
      setPhase(next)
    }, TIMES[phase])
    return () => window.clearTimeout(id)
  }, [phase, still])

  useEffect(() => {
    if (still) return setChars(L.typed.length)
    if (phase === "idle" || phase === "press") return setChars(0)
    if (phase !== "write") return
    const step = Math.max(1, Math.ceil(L.typed.length / 14))
    const id = window.setInterval(() => setChars((c) => Math.min(L.typed.length, c + step)), 45)
    return () => window.clearInterval(id)
  }, [phase, still, L.typed.length])

  // The shortcut key can be clicked to play the scene again from the start (Niko, 2026-11-29).
  const replay = () => {
    setStill(false)
    setChars(0)
    setPhase("press")
  }

  const pressed = phase === "press" || phase === "speak"
  const pill = phase === "press" || phase === "speak" || phase === "write"
  const speaking = phase === "speak"
  const shown = phase === "write" || phase === "hold" ? L.typed.slice(0, chars) : ""

  return (
    <div className="relative w-full select-none">
      <div className="flex items-end gap-3 sm:gap-4">
        {/* MacBook Pro 16-inch screen: thin black bezel, rounded corners, no notch */}
        <div className="flex-1 min-w-0">
          <div className="rounded-[16px] bg-[#0b0b0c] p-[1.1%] shadow-[0_24px_50px_-12px_rgba(0,0,0,0.45)] ring-1 ring-black/40">
            <div className="relative aspect-[3456/2234] overflow-hidden rounded-[11px] bg-[#f5f5f7] dark:bg-[#2c2c2e]">
              {/* the VoiceTecx pill, at the top as in the app: listens, then done */}
              <div
                aria-hidden="true"
                className={`absolute left-1/2 top-[4%] z-10 flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#141414]/95 px-3 py-1.5 text-white shadow-lg transition-all duration-300 ${
                  pill ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2"
                }`}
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
              {/* the note window */}
              <div aria-hidden="true" className="absolute left-[8%] right-[8%] top-[21%] bottom-[22%] rounded-md bg-white shadow-sm dark:bg-[#1c1c1e]">
                <div className="flex items-center gap-1 border-b border-zinc-200 px-[4%] py-[2.5%] dark:border-zinc-700">
                  {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
                    <span key={c} className="h-[7px] w-[7px] rounded-full" style={{ background: c }} />
                  ))}
                  <span className="ml-2 text-[9px] sm:text-[11px] text-zinc-500">{L.app}</span>
                </div>
                <p className="px-[5%] pt-[5%] text-[11px] sm:text-[14px] leading-snug text-zinc-900 dark:text-zinc-50">
                  {shown}
                  <span className="ml-px inline-block h-[1.05em] w-[1.5px] translate-y-[2px] bg-primary motion-safe:animate-pulse" />
                </p>
              </div>
              {/* The shortcut, pressed by the animation, inside the screen frame; click it to replay (Niko, 2026-11-29) */}
              <div className="absolute inset-x-0 bottom-[5%] flex justify-center">
                <button
                  type="button"
                  onClick={replay}
                  aria-label={L.replay}
                  className={`w-28 sm:w-36 h-7 sm:h-9 cursor-pointer rounded-md border text-xs sm:text-sm font-medium flex items-center justify-center transition-all duration-150 hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    pressed
                      ? "translate-y-[2px] border-primary bg-primary text-white shadow-none"
                      : "border-zinc-300 bg-white text-zinc-700 shadow-[0_2px_0_#d4d4d8] dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-200 dark:shadow-[0_2px_0_#3f3f46]"
                  }`}
                >
                  {L.key}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* The person, speaking: on the left, facing the screen, the sound going right towards it (Niko, 2026-11-29) */}
        <div aria-hidden="true" className="relative hidden w-[24%] shrink-0 sm:block order-first">
          <div
            className={`absolute bottom-[calc(100%+10px)] left-0 w-[230%] rounded-2xl rounded-bl-sm border border-border bg-card px-3 py-2 text-xs sm:text-sm text-foreground shadow-md transition-all duration-300 ${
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
        className={`sm:hidden mt-2 text-center text-sm text-muted-foreground transition-opacity duration-300 ${
          speaking ? "opacity-100" : "opacity-0"
        }`}
        aria-hidden="true"
      >
        “{L.said}”
      </p>
    </div>
  )
}
