"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Check, Volume2 } from "lucide-react"
import { useLanguage } from "@/components/language-provider"

/**
 * The VoiceTecx hero (Niko, 2026-11-29): a MacBook Pro 16-inch screen (thin bezel, no notch), the VoiceTecx pill at
 * the top as in the app, the ⌥ Space shortcut, a person speaking, and the text appearing at the cursor.
 * It loops silently. When the visitor presses ⌥ Space themselves (or taps the keys), it runs once with the app's own
 * start and stop sounds (tecxmate/voicetecx Resources/sounds). Browsers allow sound only after a visitor's action,
 * so the loop never plays sound. With reduced motion it shows the finished text.
 */
const LINES = {
  zh: {
    app: "備忘錄",
    said: "明天跟 David 開 meeting 記得帶報告",
    typed: "明天跟 David 開 meeting，記得帶報告。",
    listening: "聆聽中",
    done: "完成",
    space: "空白鍵",
    try: "試試看：按 ⌥ 空白鍵",
  },
  en: {
    app: "Notes",
    said: "send the deck to Amy by friday thanks",
    typed: "Send the deck to Amy by Friday, thanks.",
    listening: "Listening",
    done: "Done",
    space: "Space",
    try: "Try it: press ⌥ Space",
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
  const userRun = useRef(false)
  const sounds = useRef<{ start?: HTMLAudioElement; stop?: HTMLAudioElement }>({})

  const play = (which: "start" | "stop") => {
    if (!userRun.current) return
    const s = sounds.current
    s[which] ??= new Audio(`/products/voicetecx-sounds/${which}.mp3`)
    const a = s[which]!
    a.currentTime = 0
    a.volume = 0.6
    a.play().catch(() => {})
  }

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
      if (next === "write") play("stop")
      if (next === "idle") userRun.current = false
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

  /** The visitor pressed the shortcut: start a run now, with the app's sounds. */
  const trigger = useCallback(() => {
    userRun.current = true
    play("start")
    if (still) {
      window.setTimeout(() => play("stop"), 900)
      return
    }
    setPhase("press")
  }, [still])

  // ⌥ Space on the visitor's own keyboard (not while typing in a field).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!e.altKey || e.code !== "Space") return
      const el = e.target as HTMLElement | null
      if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return
      e.preventDefault()
      trigger()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [trigger])

  const pressed = phase === "press" || phase === "speak"
  const pill = phase === "press" || phase === "speak" || phase === "write"
  const speaking = phase === "speak"
  const shown = phase === "write" || phase === "hold" ? L.typed.slice(0, chars) : ""

  return (
    <div className="relative w-full select-none">
      <div className="flex items-end gap-3 sm:gap-4" aria-hidden="true">
        {/* MacBook Pro 16-inch screen: thin black bezel, rounded corners, no notch */}
        <div className="flex-1 min-w-0">
          <div className="rounded-[16px] bg-[#0b0b0c] p-[1.1%] shadow-[0_24px_50px_-12px_rgba(0,0,0,0.45)] ring-1 ring-black/40">
            <div className="relative aspect-[3456/2234] overflow-hidden rounded-[11px] bg-[#f5f5f7] dark:bg-[#2c2c2e]">
              {/* menu bar with the VoiceTecx item */}
              <div className="flex h-[6%] items-center justify-end gap-1.5 bg-white/80 px-[3%] dark:bg-black/30">
                <span className="h-[3px] w-[10%] rounded-full bg-zinc-300 dark:bg-zinc-600" />
                <Mark className={`h-[70%] aspect-square ${pill ? "ring-2 ring-primary" : ""}`} />
              </div>
              {/* the VoiceTecx pill, at the top as in the app: listens, then done */}
              <div
                className={`absolute left-1/2 top-[9%] z-10 flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#141414]/95 px-3 py-1.5 text-white shadow-lg transition-all duration-300 ${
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
              <div className="absolute left-[8%] right-[8%] top-[22%] bottom-[8%] rounded-md bg-white shadow-sm dark:bg-[#1c1c1e]">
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
            </div>
          </div>
        </div>

        {/* The person, speaking */}
        <div className="relative hidden w-[24%] shrink-0 sm:block">
          <div
            className={`absolute bottom-[calc(100%+10px)] right-0 w-[230%] rounded-2xl rounded-br-sm border border-border bg-card px-3 py-2 text-xs sm:text-sm text-foreground shadow-md transition-all duration-300 ${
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

      {/* The shortcut: press it on your keyboard, or tap it, to try it with sound */}
      <button
        type="button"
        onClick={trigger}
        className="group mx-auto mt-5 flex flex-col items-center gap-2 focus-visible:outline-none"
        aria-label={L.try}
      >
        <span className="flex items-center justify-center gap-2" aria-hidden="true">
          {[
            { k: "⌥", w: "w-11" },
            { k: L.space, w: "w-32" },
          ].map(({ k, w }) => (
            <span
              key={k}
              className={`${w} h-10 rounded-md border text-sm font-medium flex items-center justify-center transition-all duration-150 group-focus-visible:ring-2 group-focus-visible:ring-primary ${
                pressed
                  ? "translate-y-[2px] border-primary bg-primary text-white shadow-none"
                  : "border-zinc-300 bg-white text-zinc-700 shadow-[0_2px_0_#d4d4d8] group-hover:border-primary dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-200 dark:shadow-[0_2px_0_#3f3f46]"
              }`}
            >
              {k}
            </span>
          ))}
        </span>
        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground group-hover:text-primary">
          <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
          {L.try}
        </span>
      </button>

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
