"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { Pause, Play } from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { END, SCREEN_H, SCREEN_W, SHOWN, STILL_AT, makePhoto, makeScreen, onto, type SkySceneKey } from "@/components/skytecx-demo"

/**
 * The opening follows the scroll (Niko, 2026-12-27: "make the laptop react to the scroll of the people? so it open and
 * zoom in"; one laptop, "1 is enough"). It opens, its screen wakes, and the camera moves in until the app fills the
 * window. That is the first scene, the email, and it is not shown twice: the same screen steps to the side and its words
 * come beside it. The other scenes then take its place there, one by one.
 *
 * The scenes don't follow the scroll by the pixel (Niko: "constantly being caught in the middle of the next page"): each
 * has its own stretch of the road, and at its edge the whole scene changes by itself. If the page is ahead of the scene,
 * the demo hurries to its end first ("accelerate the demo if they scroll very fast so they can get to the next one").
 *
 * On phones and tablets nothing follows the finger: Safari there drops about one picture in seven while the page
 * scrolls (measured on Niko's iPhone, 2026-12-27; none on a Mac), and that shows as shaking. There the laptop stands
 * under the text and opens by itself, and the other scenes are a list below (SkyHero). With reduced motion the laptop is
 * a still picture and the scenes are the same list; without 3D there is an ordinary picture of it.
 */
export type SkyScene = { key: SkySceneKey; title: string; text: string }

const STILL = 0.52
/** On phones: the wait before the lid moves, and how long it takes, in seconds. */
const WAIT = 0.5, OPENS = 1.9
/** The road down the page, in window heights: the laptop until the app fills the window, a rest there, then each scene. */
const LAPTOP = 2, REST = 0.4, SCENE = 1.1
/** How long a demo may take to hurry to its end when the page is one scene ahead, or more, in seconds. */
const HURRY = 0.9, RUSH = 0.35

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const ease = (x: number) => { const c = clamp(x); return c * c * (3 - 2 * c) }

/** `scenes[0]` is the email, on the laptop itself. */
export function SkyStage({ children, line, scenes }: { children: ReactNode; line: string; scenes: SkyScene[] }) {
  const { language } = useLanguage()
  const zh = language === "zh"
  const l = zh ? "zh" : "en"
  const outer = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const text = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const screen = useRef<HTMLDivElement>(null)
  const ring = useRef<SVGCircleElement>(null)
  const frames = useRef<(HTMLDivElement | null)[]>([])
  const [state, setState] = useState<"wait" | "live" | "still" | "flat">("wait")
  const [paused, setPaused] = useState(false)
  const pausedRef = useRef(false)
  const nudge = useRef<() => void>(() => {})

  useEffect(() => { pausedRef.current = paused; nudge.current() }, [paused])

  useEffect(() => {
    if (typeof window === "undefined") return // keeps the 3D code out of the server's bundle
    const el = outer.current, st = stage.current, cv = canvas.current, tx = text.current, sc = screen.current
    if (!el || !st || !cv || !tx || !sc) return
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const alone = !still && window.matchMedia("(pointer: coarse)").matches
    const flow = still || alone
    const small = Math.min(window.innerWidth, window.innerHeight) < 600
    // The page is followed like a heavy thing on a soft spring, so a mouse wheel's jumps don't show. It trails by about
    // 2 / PULL seconds.
    const PULL = 26
    let laptop: import("@/components/skytecx-laptop").Laptop | null = null
    let gone = false, raf = 0, now = -1, speed = 0, last = 0, clock = 0, inView = true, drawn = ""
    /** The scene that is shown (-1: the laptop follows the scroll), its moment, whether it was seen to the end, and how long the page has been ahead. */
    let step = -1, t = 0, seen = false, ahead = 0

    const mail = makeScreen(sc, "mail", zh)
    const photos = flow ? [] : scenes.slice(1).map((s, i) => makePhoto(frames.current[i]!, s.key as Exclude<SkySceneKey, "mail">, zh))
    const go = (to: number) => {
      // the laptop's screen and the first scene are one demo
      if (Math.max(0, to) !== Math.max(0, step)) { t = 0; seen = false }
      step = to
      ahead = 0
      st.dataset.step = String(to)
      frames.current.forEach((f, i) => f?.toggleAttribute("data-on", i + 1 <= to))
      st.querySelectorAll("[data-words]").forEach((x, i) => x.toggleAttribute("data-on", i === to))
    }

    /** How far down the road the page is, in window heights. */
    const target = () => (st.getBoundingClientRect().top - el.getBoundingClientRect().top) / window.innerHeight
    const tick = (time: number) => {
      raf = 0
      const dt = last ? Math.min(0.1, (time - last) / 1000) : 1 / 60
      last = time
      if (alone && laptop) clock += Math.min(0.05, dt)
      const to = flow ? 0 : target()
      if (now < 0 || flow || Math.abs(to - now) > 3) { now = to; speed = 0 }
      else {
        for (let left = dt; left > 0; left -= 1 / 240) {
          const h = Math.min(left, 1 / 240)
          speed += (PULL * PULL * (to - now) - 2 * PULL * speed) * h
          now += speed * h
        }
        if (Math.abs(to - now) < 0.0004 && Math.abs(speed) < 0.004) { now = to; speed = 0 }
      }
      const p = still ? STILL : alone ? STILL * ease((clock - WAIT) / OPENS) : clamp(now / LAPTOP)
      const moving = alone ? p < STILL : now !== to
      const shown = flow ? 1 : 1 - ease((p - 0.03) / 0.2)
      tx.style.opacity = String(shown)
      tx.style.transform = flow ? "" : `translateY(${(-60 * (1 - shown)).toFixed(1)}px)`
      tx.style.visibility = shown < 0.02 ? "hidden" : "visible"
      const wake = laptop ? laptop.awake(p) : 0

      // which scene the page asks for, and when to give it
      let hurry = 1
      if (!flow) {
        const want = to < LAPTOP + REST ? -1 : Math.min(scenes.length - 1, Math.floor((to - LAPTOP - REST) / SCENE))
        if (p > 0.3) photos.forEach((x, i) => { if (i <= Math.max(0, step)) x.load() })
        if (want < step) go(want)
        else if (want > step && p > 0.985) {
          const limit = want - step > 1 ? RUSH : HURRY
          if (step < 0 || seen || t >= SHOWN || ahead >= limit || pausedRef.current) go(step + 1)
          else { hurry = Math.max(1, (SHOWN - t) / Math.max(dt, limit - ahead)); ahead += dt }
        } else ahead = 0
      }

      // the demo's own time: it begins when the screen is awake, and at its beginning each time the laptop is opened
      const playing = !still && !pausedRef.current && wake > 0.6 && (!alone || !moving)
      if (still) t = STILL_AT
      else if (wake < 0.02) { t = 0; seen = false }
      else if (playing) { t += dt * hurry; if (t >= END) { t -= END; seen = true } }

      if (laptop) {
        const w = st.clientWidth, h = st.clientHeight, ratio = Math.min(2, window.devicePixelRatio || 1)
        const id = [w, h, ratio, p, tx.offsetHeight].join()
        if (id !== drawn) {
          if (!drawn.startsWith([w, h, ratio, ""].join())) laptop.resize(w, h, ratio)
          drawn = id
          sc.style.transform = onto(SCREEN_W, SCREEN_H, laptop.draw(p, flow ? tx.offsetHeight / h : undefined))
          sc.style.opacity = String(wake)
          sc.style.visibility = wake > 0 ? "visible" : "hidden"
        }
      }
      if (step < 1) mail(t)
      else photos[step - 1].draw(t)
      // the ring around the button fills as the demo plays
      ring.current?.style.setProperty("stroke-dashoffset", String(1 - t / END))
      if (moving || playing || (alone && laptop && !pausedRef.current)) wakeUp()
      else last = 0
    }
    const wakeUp = () => { if (!raf && !gone && inView) raf = requestAnimationFrame(tick) }
    nudge.current = wakeUp
    go(-1)
    photos.forEach((x) => x.draw(0))

    import("@/components/skytecx-laptop").then(({ makeLaptop }) => {
      if (gone) return
      laptop = makeLaptop(cv, small)
      setState(still ? "still" : "live")
      wakeUp()
    }).catch(() => { if (!gone) setState("flat") })
    const lost = (e: Event) => { e.preventDefault(); laptop = null; setState("flat") }
    cv.addEventListener("webglcontextlost", lost)

    const io = new IntersectionObserver(([e]) => {
      inView = e.isIntersecting
      last = 0
      if (inView) wakeUp()
      // out of sight the lid shuts again, ready to open when the person comes back
      else if (alone) { clock = 0; t = 0 }
    })
    io.observe(st)
    window.addEventListener("scroll", wakeUp, { passive: true })
    window.addEventListener("resize", wakeUp)
    wakeUp()
    return () => {
      gone = true
      cancelAnimationFrame(raf)
      cv.removeEventListener("webglcontextlost", lost)
      io.disconnect()
      window.removeEventListener("scroll", wakeUp)
      window.removeEventListener("resize", wakeUp)
      photos.forEach((x) => x.dispose())
      laptop?.dispose()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [l])

  const flat = state === "flat"
  // without 3D the scenes are the list below, as on phones
  useEffect(() => {
    document.documentElement.toggleAttribute("data-sky-flat", flat)
    return () => document.documentElement.removeAttribute("data-sky-flat")
  }, [flat])

  return (
    <div
      ref={outer}
      className={flat ? "relative" : "sky-road relative"}
      style={{ "--sky-road": `${((LAPTOP + REST + SCENE * scenes.length + 1) * 100).toFixed(0)}vh` } as React.CSSProperties}
    >
      <div ref={stage} className={`sky-stage overflow-hidden bg-white ${flat ? "relative" : "sticky top-12 h-[calc(100svh-3rem)]"}`}>
        {!flat && (
          <div key={l} className={`sky-lap absolute inset-0 overflow-hidden ${state === "wait" ? "opacity-0" : "opacity-100"}`} aria-hidden="true">
            <canvas ref={canvas} className="absolute inset-0 h-full w-full" />
            <div ref={screen} className="sky-screen" />
          </div>
        )}
        <div ref={text} className="relative z-10 pt-10 md:pt-14">{children}</div>
        {flat && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={`/products/skytecx/laptop-${l}.webp`} alt="" width={1600} height={900} className="mx-auto mt-6 block h-auto w-full max-w-5xl" />
        )}
        {!flat && scenes.slice(1).map((s, i) => (
          <div key={`${s.key}${l}`} ref={(n) => { frames.current[i] = n }} className="sky-frame" aria-hidden="true" />
        ))}
        {!flat && (
          <div className="sky-words">
            <p className="text-base font-medium text-[#6e6e73] md:text-lg">{line}</p>
            <div className="mt-2 grid">
              {scenes.map((s) => (
                <div key={s.key} data-words className="sky-word">
                  <h2 className="text-4xl font-semibold leading-[1.1] tracking-tight [text-wrap:balance] xl:text-5xl">{s.title}</h2>
                  <p className="mt-4 text-lg leading-relaxed text-[#6e6e73] [text-wrap:pretty]">{s.text}</p>
                </div>
              ))}
            </div>
          </div>
        )}
        {state === "live" && (
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? (zh ? "播放動畫" : "Play the animation") : zh ? "暫停動畫" : "Pause the animation"}
            className="absolute bottom-4 left-4 z-30 flex h-11 w-11 items-center justify-center rounded-full bg-black/50 text-white transition-colors hover:bg-black/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8c52ff]"
          >
            <svg viewBox="0 0 36 36" className="absolute inset-0 -rotate-90" aria-hidden="true">
              <circle ref={ring} cx="18" cy="18" r="16.5" fill="none" stroke="currentColor" strokeWidth="2.5" pathLength={1} strokeDasharray="1" strokeDashoffset="1" />
            </svg>
            {paused ? <Play className="ml-0.5 h-4 w-4" fill="currentColor" aria-hidden="true" /> : <Pause className="h-4 w-4" fill="currentColor" aria-hidden="true" />}
          </button>
        )}
      </div>
    </div>
  )
}
