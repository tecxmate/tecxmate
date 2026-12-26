"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { Pause, Play } from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { keepPlaying } from "@/components/skytecx-play"

/**
 * The SkyTecx opening follows the scroll (Niko, 2026-12-27: "make the laptop react to the scroll of the people? so it
 * open and zoom in"; one laptop, "1 is enough"): it opens, its screen wakes, and the camera moves in on the app at
 * work. The laptop is drawn live (components/skytecx-laptop.ts), only when the page scrolls or the film has a new
 * picture, and never off screen. With reduced motion it stands open under the text; without 3D there is a picture.
 */
const STILL = 0.52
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
    const small = Math.min(window.innerWidth, window.innerHeight) < 600
    // The laptop is drawn towards the scroll like a heavy thing on a soft spring: phones report the scroll unevenly, and
    // following it exactly makes the laptop shake. It trails by about 2 / PULL seconds.
    const PULL = small ? 20 : 26
    // the film goes onto the screen picture by picture, so a small window gets a smaller film
    v.src = `/products/skytecx/screen-mail-${l}${small ? "-small" : ""}.mp4`
    let laptop: import("@/components/skytecx-laptop").Laptop | null = null
    let gone = false, raf = 0, now = -1, speed = 0, last = 0, moved = 0, rest = 0, inView = true, size = "", frameCb = 0

    const target = () => {
      // the last part of the scroll holds the final view, so the film can be watched
      return clamp((st.getBoundingClientRect().top - el.getBoundingClientRect().top) / (el.offsetHeight - st.offsetHeight) / 0.82)
    }
    const hush = () => { delete v.dataset.on; stop.current?.(); stop.current = null; v.pause() }
    const tick = (time: number) => {
      raf = 0
      const t = still ? STILL : target()
      let dt = last ? Math.min(0.1, (time - last) / 1000) : 1 / 60
      last = time
      if (now < 0 || still) now = t
      else {
        for (; dt > 0; dt -= 1 / 240) {
          const h = Math.min(dt, 1 / 240)
          speed += (PULL * PULL * (t - now) - 2 * PULL * speed) * h
          now += speed * h
        }
        if (Math.abs(t - now) < 0.0002 && Math.abs(speed) < 0.002) { now = t; speed = 0 }
      }
      const moving = now !== t
      if (moving) moved = time
      const shown = still ? 1 : 1 - ease((now - 0.03) / 0.2)
      tx.style.opacity = String(shown)
      tx.style.transform = still ? "" : `translateY(${(-60 * (1 - shown)).toFixed(1)}px)`
      tx.style.visibility = shown < 0.02 ? "hidden" : "visible"
      if (laptop) {
        const w = st.clientWidth, h = st.clientHeight, ratio = Math.min(small ? 3 : 2, window.devicePixelRatio || 1)
        const id = [w, h, ratio].join()
        if (id !== size) { size = id; laptop.resize(w, h, ratio) }
        laptop.draw(now, still ? tx.offsetHeight / h : undefined)
        // The film belongs to the lid (Niko, 2026-12-27): it starts from its beginning each time the laptop is opened, and
        // is wound back when the laptop is shut.
        if (laptop.awake(now) < 0.02 && v.currentTime > 0 && !v.seeking) v.currentTime = 0
        // The film waits while the laptop moves: putting its pictures on the screen would cost the movement frames.
        const play = inView && !still && laptop.awake(now) > 0.5 && !moving && time - moved > 140
        clearTimeout(rest)
        if (!play && !moving && laptop.awake(now) > 0.5) rest = window.setTimeout(wake, 160)
        if (!!v.dataset.on !== play) {
          if (play) { v.dataset.on = "1"; if (!pausedRef.current) stop.current = keepPlaying(v) } else hush()
        }
      }
      if (moving) wake()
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
      if (inView) { last = 0; wake() } else hush()
    })
    io.observe(st)
    window.addEventListener("scroll", wake, { passive: true })
    window.addEventListener("resize", wake)
    wake()
    return () => {
      gone = true
      hush()
      cancelAnimationFrame(raf)
      clearTimeout(rest)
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
    <div ref={outer} className={flat ? "relative" : "relative h-[300vh] motion-reduce:h-[calc(100svh-3rem)]"}>
      <div ref={stage} className={`sticky top-12 overflow-hidden bg-white ${flat ? "" : "h-[calc(100svh-3rem)]"}`}>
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
            className="absolute bottom-4 left-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/50 text-white transition-colors hover:bg-black/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8c52ff]"
          >
            {paused ? <Play className="ml-0.5 h-4 w-4" fill="currentColor" aria-hidden="true" /> : <Pause className="h-4 w-4" fill="currentColor" aria-hidden="true" />}
          </button>
        )}
      </div>
    </div>
  )
}
