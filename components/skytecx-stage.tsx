"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { Pause, Play } from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { keepPlaying } from "@/components/skytecx-play"

/**
 * The SkyTecx opening follows the scroll (Niko, 2026-12-27: "make the laptop react to the scroll of the people? so it
 * open and zoom in"; one laptop, "1 is enough"): it opens, its screen wakes, and the camera moves in until the film of
 * the app fills the window. The laptop is drawn live (components/skytecx-laptop.ts), only when something changes, and
 * never off screen. With reduced motion it stands open under the text; without 3D there is a picture.
 *
 * On phones and tablets it does not follow the finger: Safari there drops about one picture in seven while the page
 * scrolls (measured on Niko's iPhone, 2026-12-27; none on a Mac), and that shows as shaking. There the laptop stands
 * under the text and opens by itself when it comes into view.
 */
const STILL = 0.52
/** On phones: the wait before the lid moves, and how long it takes, in seconds. */
const WAIT = 0.5, OPENS = 1.9
const clamp = (x: number) => Math.min(1, Math.max(0, x))
const ease = (x: number) => { const c = clamp(x); return c * c * (3 - 2 * c) }

export function SkyStage({ children }: { children: ReactNode }) {
  const { language } = useLanguage()
  const zh = language === "zh"
  const l = zh ? "zh" : "en"
  const outer = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const text = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const poster = useRef<HTMLImageElement>(null)
  const ring = useRef<SVGCircleElement>(null)
  const [state, setState] = useState<"wait" | "live" | "still" | "flat">("wait")
  const [paused, setPaused] = useState(false)
  const pausedRef = useRef(false)
  const stop = useRef<(() => void) | null>(null)

  useEffect(() => {
    pausedRef.current = paused
    const v = video.current
    if (!v) return
    stop.current?.()
    stop.current = null
    if (paused) v.pause()
    else if (v.dataset.on) stop.current = keepPlaying(v)
  }, [paused])

  useEffect(() => {
    if (typeof window === "undefined") return // keeps the 3D code out of the server's bundle
    const el = outer.current, st = stage.current, cv = canvas.current, tx = text.current, v = video.current, im = poster.current
    if (!el || !st || !cv || !tx || !v || !im) return
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const alone = !still && window.matchMedia("(pointer: coarse)").matches
    const small = Math.min(window.innerWidth, window.innerHeight) < 600
    // The laptop is drawn towards the scroll like a heavy thing on a soft spring, so a mouse wheel's jumps don't show.
    // It trails by about 2 / PULL seconds.
    const PULL = 26
    // the film goes onto the screen picture by picture, so a small window gets a smaller film
    v.src = `/products/skytecx/screen-mail-${l}${small ? "-small" : window.innerWidth * Math.min(2, window.devicePixelRatio || 1) > 1700 ? "-large" : ""}.mp4`
    let laptop: import("@/components/skytecx-laptop").Laptop | null = null
    let gone = false, raf = 0, now = -1, speed = 0, last = 0, clock = 0, inView = true, size = "", frameCb = 0

    const target = () => {
      // the last third of the scroll holds the final view, so the film can be watched
      return clamp((st.getBoundingClientRect().top - el.getBoundingClientRect().top) / (el.offsetHeight - st.offsetHeight) / 0.66)
    }
    const hush = () => { delete v.dataset.on; stop.current?.(); stop.current = null; v.pause() }
    const tick = (time: number) => {
      raf = 0
      if (alone && laptop && last) clock += Math.min(0.05, (time - last) / 1000)
      const t = still ? STILL : alone ? STILL * ease((clock - WAIT) / OPENS) : target()
      let dt = last ? Math.min(0.1, (time - last) / 1000) : 1 / 60
      last = time
      if (now < 0 || still || alone) now = t
      else {
        for (; dt > 0; dt -= 1 / 240) {
          const h = Math.min(dt, 1 / 240)
          speed += (PULL * PULL * (t - now) - 2 * PULL * speed) * h
          now += speed * h
        }
        if (Math.abs(t - now) < 0.0002 && Math.abs(speed) < 0.002) { now = t; speed = 0 }
      }
      const moving = alone ? now < STILL : now !== t
      const flow = still || alone
      const shown = flow ? 1 : 1 - ease((now - 0.03) / 0.2)
      tx.style.opacity = String(shown)
      tx.style.transform = flow ? "" : `translateY(${(-60 * (1 - shown)).toFixed(1)}px)`
      tx.style.visibility = shown < 0.02 ? "hidden" : "visible"
      if (laptop) {
        const w = st.clientWidth, h = st.clientHeight, ratio = Math.min(2, window.devicePixelRatio || 1)
        const id = [w, h, ratio].join()
        if (id !== size) { size = id; laptop.resize(w, h, ratio) }
        laptop.draw(now, flow ? tx.offsetHeight / h : undefined)
        // The film belongs to the lid (Niko, 2026-12-27): it starts from its beginning each time the laptop is opened, and
        // is wound back when the laptop is shut.
        if (laptop.awake(now) < 0.02 && v.currentTime > 0 && !v.seeking) v.currentTime = 0
        const play = inView && !still && laptop.awake(now) > 0.6 && (!alone || !moving)
        // the ring around the button fills as the film plays, so it is seen to be a film
        ring.current?.style.setProperty("stroke-dashoffset", String(1 - (v.duration ? v.currentTime / v.duration : 0)))
        if (!!v.dataset.on !== play) {
          if (play) { v.dataset.on = "1"; if (!pausedRef.current) stop.current = keepPlaying(v) } else hush()
        }
      }
      if (moving && (laptop || !alone)) wake()
      else last = 0
    }
    const wake = () => { if (!raf && !gone && inView) raf = requestAnimationFrame(tick) }

    // draw again when the film has a new picture
    const frame = () => { wake(); if (!gone) frameCb = v.requestVideoFrameCallback(frame) }
    const timed = () => wake()
    if ("requestVideoFrameCallback" in v) frameCb = v.requestVideoFrameCallback(frame)
    else (v as HTMLVideoElement).addEventListener("timeupdate", timed)

    ;(async () => {
      try {
        if (still) im.src = `/products/skytecx/screen-mail-${l}.webp` // the words already written
        const [{ makeLaptop }] = await Promise.all([import("@/components/skytecx-laptop"), im.decode().catch(() => {})])
        if (gone) return
        laptop = makeLaptop(cv, v, im, small)
        setState(still ? "still" : "live")
        wake()
      } catch {
        if (!gone) setState("flat")
      }
    })()
    const lost = (e: Event) => { e.preventDefault(); laptop = null; setState("flat") }
    cv.addEventListener("webglcontextlost", lost)

    const io = new IntersectionObserver(([e]) => {
      inView = e.isIntersecting
      if (inView) { last = 0; wake() } else {
        hush()
        // out of sight the lid shuts again, ready to open when the person comes back
        if (alone) { clock = 0; v.currentTime = 0 }
      }
    }, { threshold: alone ? [0, 0.01] : 0 })
    io.observe(st)
    window.addEventListener("scroll", wake, { passive: true })
    window.addEventListener("resize", wake)
    wake()
    return () => {
      gone = true
      hush()
      cancelAnimationFrame(raf)
      if ("cancelVideoFrameCallback" in v && frameCb) v.cancelVideoFrameCallback(frameCb)
      v.removeEventListener("timeupdate", timed)
      cv.removeEventListener("webglcontextlost", lost)
      io.disconnect()
      window.removeEventListener("scroll", wake)
      window.removeEventListener("resize", wake)
      laptop?.dispose()
    }
  }, [l])

  const flat = state === "flat"
  return (
    <div ref={outer} className={flat ? "relative" : "relative h-[400vh] motion-reduce:h-auto [@media(pointer:coarse)]:h-auto"}>
      <div ref={stage} className={`sticky top-12 overflow-hidden bg-white motion-reduce:relative motion-reduce:top-0 motion-reduce:max-h-[860px] [@media(pointer:coarse)]:relative [@media(pointer:coarse)]:top-0 [@media(pointer:coarse)]:max-h-[860px] ${flat ? "" : "h-[calc(100svh-3rem)]"}`}>
        {!flat && <canvas key={l} ref={canvas} className={`absolute inset-0 h-full w-full transition-opacity duration-500 ${state === "wait" ? "opacity-0" : "opacity-100"}`} aria-hidden="true" />}
        <div ref={text} className="relative z-10 pt-10 md:pt-14">{children}</div>
        {flat && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={`/products/skytecx/laptop-${l}.webp`} alt="" width={1600} height={900} className="mx-auto mt-6 block h-auto w-full max-w-5xl" />
        )}
        {/* the film and its first picture feed the laptop's screen; they are not shown themselves */}
        <div className="pointer-events-none absolute left-0 top-0 h-px w-px overflow-hidden opacity-0" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img key={`i${l}`} ref={poster} src={`/products/skytecx/screen-mail-${l}-start.webp`} alt="" width={1440} height={900} />
          <video key={l} ref={video} muted loop playsInline preload="auto" tabIndex={-1} />
        </div>
        {state === "live" && (
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? (zh ? "播放動畫" : "Play the animation") : zh ? "暫停動畫" : "Pause the animation"}
            className="absolute bottom-4 left-4 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-black/50 text-white transition-colors hover:bg-black/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8c52ff]"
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
