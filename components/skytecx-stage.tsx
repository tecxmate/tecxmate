"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { Pause, Play } from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { keepPlaying } from "@/components/skytecx-play"

/**
 * The SkyTecx opening follows the scroll (Niko, 2026-12-27: "make the laptop react to the scroll of the people? so it
 * open and zoom in"; one laptop, "1 is enough"). It opens, its screen wakes, and the camera moves in until the film of
 * the app fills the window. Then the scenes follow "one by one as the continue flow from the hero section" (Niko): the
 * camera pulls back out of the film into the photo of someone writing that same email, and the other scenes come after
 * it, each filling the window. The laptop is drawn live (components/skytecx-laptop.ts), only when something changes.
 *
 * On phones and tablets nothing follows the finger: Safari there drops about one picture in seven while the page
 * scrolls (measured on Niko's iPhone, 2026-12-27; none on a Mac), and that shows as shaking. There the laptop stands
 * under the text and opens by itself, and the scenes are a list below (SkyHero). With reduced motion the laptop is a
 * still picture and the scenes are the same list; without 3D there is an ordinary picture of it.
 */
export type SkyScene = { key: string; title: string; text: string }

const STILL = 0.52
/** On phones: the wait before the lid moves, and how long it takes, in seconds. */
const WAIT = 0.5, OPENS = 1.9
/** The road down the page, in window heights: the laptop until its film fills the window, a rest there, then each scene. */
const LAPTOP = 2, REST = 0.75, SCENE = 1.35, CHANGE = 0.75
/** Where the laptop's screen is in the email photo, as parts of its width and height. */
const MAIL = { x: 0.512, y: 0.525, w: 0.573, h: 0.528 }

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const ease = (x: number) => { const c = clamp(x); return c * c * (3 - 2 * c) }

export function SkyStage({ children, line, scenes }: { children: ReactNode; line: string; scenes: SkyScene[] }) {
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
  const layers = useRef<(HTMLDivElement | null)[]>([])
  const [state, setState] = useState<"wait" | "live" | "still" | "flat">("wait")
  const [paused, setPaused] = useState(false)
  const pausedRef = useRef(false)
  /** The film that should be playing now, and how to stop it. */
  const film = useRef<HTMLVideoElement | null>(null)
  const stop = useRef<(() => void) | null>(null)

  useEffect(() => {
    pausedRef.current = paused
    stop.current?.()
    stop.current = !paused && film.current ? keepPlaying(film.current) : null
  }, [paused])

  useEffect(() => {
    if (typeof window === "undefined") return // keeps the 3D code out of the server's bundle
    const el = outer.current, st = stage.current, cv = canvas.current, tx = text.current, v = video.current, im = poster.current
    if (!el || !st || !cv || !tx || !v || !im) return
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const alone = !still && window.matchMedia("(pointer: coarse)").matches
    const flow = still || alone
    const small = Math.min(window.innerWidth, window.innerHeight) < 600
    const large = window.innerWidth * Math.min(2, window.devicePixelRatio || 1) > 1700
    // The page is followed like a heavy thing on a soft spring, so a mouse wheel's jumps don't show. It trails by about
    // 2 / PULL seconds.
    const PULL = 26
    // the film goes onto the screen picture by picture, so a small window gets a smaller film
    v.src = `/products/skytecx/screen-mail-${l}${small ? "-small" : large ? "-large" : ""}.mp4`
    let laptop: import("@/components/skytecx-laptop").Laptop | null = null
    let gone = false, raf = 0, now = -1, speed = 0, last = 0, clock = 0, inView = true, size = "", frameCb = 0

    const films = layers.current.map((x) => x?.querySelector("video") ?? null)
    /** Fetch a scene's picture and film shortly before it is needed. */
    const ready = (i: number) => {
      const box = layers.current[i]
      if (!box || box.dataset.ready) return
      box.dataset.ready = "1"
      const src = `/products/skytecx/film-${scenes[i].key}-${l}${large ? "-large" : ""}`
      box.querySelector("img")!.src = `${src}.webp`
      const f = films[i]!
      f.src = `${src}.mp4`
      f.load()
    }
    const show = (f: HTMLVideoElement | null) => {
      if (film.current === f) return
      stop.current?.()
      stop.current = null
      film.current = f
      if (f && !pausedRef.current) stop.current = keepPlaying(f)
    }

    /** How far down the road the page is, in window heights. */
    const target = () => (st.getBoundingClientRect().top - el.getBoundingClientRect().top) / window.innerHeight
    const tick = (time: number) => {
      raf = 0
      if (alone && laptop && last) clock += Math.min(0.05, (time - last) / 1000)
      let dt = last ? Math.min(0.1, (time - last) / 1000) : 1 / 60
      last = time
      const t = flow ? 0 : target()
      if (now < 0 || flow || Math.abs(t - now) > 3) { now = t; speed = 0 }
      else {
        for (; dt > 0; dt -= 1 / 240) {
          const h = Math.min(dt, 1 / 240)
          speed += (PULL * PULL * (t - now) - 2 * PULL * speed) * h
          now += speed * h
        }
        if (Math.abs(t - now) < 0.0004 && Math.abs(speed) < 0.004) { now = t; speed = 0 }
      }
      const p = still ? STILL : alone ? STILL * ease((clock - WAIT) / OPENS) : clamp(now / LAPTOP)
      const moving = alone ? p < STILL : now !== t
      const shown = flow ? 1 : 1 - ease((p - 0.03) / 0.2)
      tx.style.opacity = String(shown)
      tx.style.transform = flow ? "" : `translateY(${(-60 * (1 - shown)).toFixed(1)}px)`
      tx.style.visibility = shown < 0.02 ? "hidden" : "visible"
      const w = st.clientWidth, h = st.clientHeight

      // the scenes: each one lies over the one before it
      const road = (now - LAPTOP - REST) / SCENE
      const at = flow ? -1 : Math.min(scenes.length - 1, Math.floor(road))
      if (!flow) {
        if (p > 0.55) ready(0)
        if (at >= 0) ready(Math.min(scenes.length - 1, at + 1))
        scenes.forEach((_, i) => {
          const box = layers.current[i]
          if (!box) return
          const c = clamp(((road - i) * SCENE) / CHANGE) // how far this scene has come in
          const covered = i < at && ((road - at) * SCENE) / CHANGE >= 1
          box.style.visibility = c > 0 && !covered ? "visible" : "hidden"
          if (c <= 0 || covered) return
          if (!box.dataset.ready) ready(i)
          const pic = box.firstElementChild as HTMLElement, words = box.lastElementChild as HTMLElement
          let say = ease((c - 0.6) / 0.4)
          if (i > 0) {
            // slides up over the scene before it
            box.style.transform = `translateY(${((1 - c) * 100).toFixed(3)}%)`
            say = 1
          } else {
            // start inside the photo's own screen, where the laptop's film has just filled the window
            const iw = Math.max(w, h * 1.5), ih = iw / 1.5
            const scale = Math.max(w / (MAIL.w * iw), h / (MAIL.h * ih))
            const out = ease((c - 0.2) / 0.8)
            pic.style.opacity = String(ease(c / 0.22))
            pic.style.transformOrigin = `${(w / 2 + (MAIL.x - 0.5) * iw).toFixed(1)}px ${(h / 2 + (MAIL.y - 0.5) * ih).toFixed(1)}px`
            pic.style.transform = `scale(${Math.exp(Math.log(scale) * (1 - out)).toFixed(4)})`
          }
          words.style.opacity = String(say)
        })
      }

      if (laptop) {
        const ratio = Math.min(2, window.devicePixelRatio || 1)
        const id = [w, h, ratio].join()
        if (id !== size) { size = id; laptop.resize(w, h, ratio) }
        // once a scene covers the laptop there is no need to draw it
        if (flow || road < CHANGE) laptop.draw(p, flow ? tx.offsetHeight / h : undefined)
        // The film belongs to the lid (Niko, 2026-12-27): it starts from its beginning each time the laptop is opened, and
        // is wound back when the laptop is shut.
        if (laptop.awake(p) < 0.02 && v.currentTime > 0 && !v.seeking) v.currentTime = 0
      }
      // a scene's film begins when the scene has mostly come in
      const on = at > 0 && ((road - at) * SCENE) / CHANGE < 0.55 ? at - 1 : at
      const next = on >= 0 ? films[on] : laptop && laptop.awake(p) > 0.6 && (!alone || !moving) ? v : null
      if (inView && !still && next !== film.current) {
        // the email photo carries on where the laptop's film is, from either side; the others begin at their beginning
        const from = film.current
        if (next && next === films[0] && from === v) next.currentTime = v.currentTime
        else if (next === v && from === films[0] && from) v.currentTime = from.currentTime
        else if (next && next !== v && next.readyState > 0) next.currentTime = 0
        show(next)
      }
      const f = film.current
      // the ring around the button fills as the film plays, so it is seen to be a film
      ring.current?.style.setProperty("stroke-dashoffset", String(1 - (f?.duration ? f.currentTime / f.duration : 0)))
      if (moving && (laptop || !alone)) wake()
      else last = 0
    }
    const wake = () => { if (!raf && !gone && inView) raf = requestAnimationFrame(tick) }

    // draw again when a film has a new picture
    const frame = () => { wake(); if (!gone) frameCb = v.requestVideoFrameCallback(frame) }
    if ("requestVideoFrameCallback" in v) frameCb = v.requestVideoFrameCallback(frame)
    const watched = [...("requestVideoFrameCallback" in v ? [] : [v as HTMLVideoElement]), ...films]
    for (const f of watched) f?.addEventListener("timeupdate", wake)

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
        show(null)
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
      show(null)
      cancelAnimationFrame(raf)
      if ("cancelVideoFrameCallback" in v && frameCb) v.cancelVideoFrameCallback(frameCb)
      for (const f of watched) f?.removeEventListener("timeupdate", wake)
      cv.removeEventListener("webglcontextlost", lost)
      io.disconnect()
      window.removeEventListener("scroll", wake)
      window.removeEventListener("resize", wake)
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
      style={{ "--sky-road": `${(LAPTOP + REST + SCENE * scenes.length + 1) * 100}vh` } as React.CSSProperties}
    >
      <div ref={stage} className={`sky-stage overflow-hidden bg-white ${flat ? "relative" : "sticky top-12 h-[calc(100svh-3rem)]"}`}>
        {!flat && <canvas key={l} ref={canvas} className={`absolute inset-0 h-full w-full transition-opacity duration-500 ${state === "wait" ? "opacity-0" : "opacity-100"}`} aria-hidden="true" />}
        <div ref={text} className="relative z-10 pt-10 md:pt-14">{children}</div>
        {flat && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={`/products/skytecx/laptop-${l}.webp`} alt="" width={1600} height={900} className="mx-auto mt-6 block h-auto w-full max-w-5xl" />
        )}
        {!flat && scenes.map((s, i) => (
          <div key={`${s.key}${l}`} ref={(n) => { layers.current[i] = n }} className="sky-scene invisible absolute inset-0 z-20 overflow-hidden">
            <div className="absolute inset-0" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt="" className={`absolute inset-0 h-full w-full object-cover ${i ? "object-[50%_35%]" : ""}`} />
              <video muted loop playsInline preload="none" tabIndex={-1} className={`absolute inset-0 h-full w-full object-cover ${i ? "object-[50%_35%]" : ""}`} />
            </div>
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 to-transparent px-6 pb-20 pt-40 text-center text-white md:pb-16">
              {i === 0 && <p className="text-base font-medium !text-white/85 md:text-lg">{line}</p>}
              <h2 className="mt-1 text-4xl font-semibold tracking-tight !text-white md:text-6xl">{s.title}</h2>
              <p className="mx-auto mt-3 max-w-2xl text-lg !text-white/90 [text-wrap:balance] md:text-xl">{s.text}</p>
            </div>
          </div>
        ))}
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
