"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { Pause, Play } from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import SEQ from "@/components/skytecx-stage.json"

/**
 * The SkyTecx opening follows the scroll (Niko, 2026-12-27: "make the laptop react to the scroll of the people? so it
 * open and zoom in"; one laptop, "1 is enough"): it opens, its screen wakes, and the camera moves in. The move is a row
 * of rendered pictures drawn on a canvas, dense while the lid turns; SEQ holds, for each picture, where the corners of the screen are, so the film
 * of the app sits exactly on it. With reduced motion it is one still picture of the open laptop, under the text.
 */
type Quad = number[][]
type Shot = { mail: { q: Quad; f: number } }
const SHOTS = SEQ as Shot[]
/** A picture for every step until the lid is open, then every third: from there the camera only moves in, and the
 * pictures are stretched to follow it, so the zoom has no steps. */
const OPEN = 74
const PICTURES = SHOTS.map((_, i) => i).filter((i) => i <= OPEN || i % 3 === 0)
const LAST = SHOTS.length - 1
const FRAME_W = 1600
const FRAME_H = 900
const SCREEN_W = 1440
const SCREEN_H = 900
/** With reduced motion: open, before the camera moves in. */
const STILL = 74 / 141
const TALL_END = 0.56

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const ease = (x: number) => { const c = clamp(x); return c * c * (3 - 2 * c) }
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const frameSrc = (i: number, small: boolean) => `/products/skytecx/stage/${small ? "s" : "l"}${String(i).padStart(3, "0")}.webp`

/** The CSS matrix that puts a w by h box on four points (top left, top right, bottom right, bottom left). */
function onQuad(w: number, h: number, p: number[][]) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = p
  const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3
  const dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3
  const det = dx1 * dy2 - dx2 * dy1
  const g = (dx3 * dy2 - dx2 * dy3) / det
  const k = (dx1 * dy3 - dx3 * dy1) / det
  const m = [
    (x1 - x0 + g * x1) / w, (y1 - y0 + g * y1) / w, 0, g / w,
    (x3 - x0 + k * x3) / h, (y3 - y0 + k * y3) / h, 0, k / h,
    0, 0, 1, 0,
    x0, y0, 0, 1,
  ]
  return `matrix3d(${m.map((v) => v.toFixed(8)).join(",")})`
}

export function SkyStage({ children }: { children: ReactNode }) {
  const { language } = useLanguage()
  const zh = language === "zh"
  const l = zh ? "zh" : "en"
  const outer = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const text = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const screen = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const [moving, setMoving] = useState(false)
  const [paused, setPaused] = useState(false)
  const pausedRef = useRef(false)

  useEffect(() => {
    pausedRef.current = paused
    const v = video.current
    if (!v) return
    if (paused) v.pause()
    else if (v.dataset.on) v.play().catch(() => {})
  }, [paused])

  useEffect(() => {
    const el = outer.current, st = stage.current, cv = canvas.current, tx = text.current
    const ctx = cv?.getContext("2d")
    if (!el || !st || !cv || !tx || !ctx) return
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    setMoving(!still)
    // Phones, and computers with little memory or a data saver, get pictures of a third of the size, and every second one
    // of the opening.
    const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }
    const small = Math.min(window.innerWidth, window.innerHeight) < 600 || (nav.deviceMemory ?? 8) <= 4 || !!nav.connection?.saveData
    const list = small ? PICTURES.filter((i) => i % 2 === 0 || i > OPEN) : PICTURES
    const shots: (HTMLImageElement | undefined)[] = []
    let gone = false, raf = 0, now = -1, drawn = "", inView = true

    const target = () => {
      if (still) return STILL
      const run = el.offsetHeight - st.offsetHeight
      // the last part of the scroll holds the final picture, so the film can be watched
      return clamp((st.getBoundingClientRect().top - el.getBoundingClientRect().top) / run / 0.82)
    }

    const paint = () => {
      const vw = st.clientWidth, vh = st.clientHeight
      const tall = vw / vh < 1.1
      // a tall window stops where the whole laptop still fits its width; a wide one goes on into the screen
      const at = now * LAST * (tall ? TALL_END : 1)
      let i = -1
      for (const k of list) if (shots[k] && (i < 0 || Math.abs(k - at) < Math.abs(i - at))) i = k
      const img = shots[i]
      if (!img) return
      const u = at / LAST, zoom = ease((u - 0.42) / 0.56)
      const cover = Math.max(vw / FRAME_W, vh / FRAME_H)
      // still: the open laptop sits in the room under the text
      const under = tx.offsetHeight, room = vh - under
      const s = still ? Math.min((vw * (tall ? 1.7 : 1)) / FRAME_W, room / (FRAME_H * 0.8)) : tall ? (vw / FRAME_W) * mix(2.1, 1.75, ease(u / TALL_END)) : mix(cover, Math.min(cover, (vh / FRAME_H) * 1.02), zoom)
      let w = FRAME_W * s, h = FRAME_H * s
      let x = (vw - w) / 2
      let y = still ? under - h * 0.13 : tall ? mix(vh * 0.68 - h * 0.7, vh * 0.47 - h * 0.5, ease(u / TALL_END)) : mix(Math.min(vh - h, (vh - h) * 0.7), (vh - h) / 2, zoom)
      if (at > OPEN - 1 && Math.abs(i - at) < 4) {
        // between two pictures of the zoom: stretch the nearest one until its screen is where the screen should be now
        const lo = Math.floor(at), t = at - lo, A = SHOTS[lo].mail.q, B = SHOTS[Math.min(LAST, lo + 1)].mail.q, Q = SHOTS[i].mail.q
        const p = A.map((a, k) => [mix(a[0], B[k][0], t), mix(a[1], B[k][1], t)])
        const g = (p[1][0] - p[0][0]) / (Q[1][0] - Q[0][0])
        const cx = (q: Quad) => (q[0][0] + q[1][0]) / 2, cy = (q: Quad) => (q[0][1] + q[3][1]) / 2
        x += (cx(p) - cx(Q) * g) * w
        y += (cy(p) - cy(Q) * g) * h
        w *= g
        h *= g
      }
      const id = [i, vw, vh, x.toFixed(1), y.toFixed(1), w.toFixed(1)].join()
      if (id === drawn) return
      drawn = id
      const dpr = Math.min(1.5, window.devicePixelRatio || 1) // the pictures have no more detail than this
      if (cv.width !== Math.round(vw * dpr) || cv.height !== Math.round(vh * dpr)) { cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr) }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.fillStyle = "#fff"
      ctx.fillRect(0, 0, vw, vh)
      ctx.imageSmoothingQuality = "high"
      ctx.drawImage(img, x, y, w, h)
      const { q, f } = SHOTS[i].mail
      const show = clamp((f - 0.3) / 0.4)
      const box = screen.current, v = video.current
      if (box) {
        box.style.opacity = String(show)
        box.style.visibility = show ? "visible" : "hidden"
        if (show) box.style.transform = onQuad(SCREEN_W, SCREEN_H, q.map(([a, b]) => [x + a * w, y + b * h]))
      }
      const play = inView && !still && f > 0.5
      if (v && !!v.dataset.on !== play) {
        if (play) { v.dataset.on = "1"; if (!pausedRef.current) v.play().catch(() => {}) } else { delete v.dataset.on; v.pause() }
      }
    }

    const tick = () => {
      raf = 0
      const t = target()
      now = now < 0 || still ? t : Math.abs(t - now) < 0.0008 ? t : mix(now, t, 0.2)
      const fade = still ? 1 : 1 - ease((now - 0.03) / 0.2)
      tx.style.opacity = String(fade)
      tx.style.transform = still ? "" : `translateY(${(-60 * (1 - fade)).toFixed(1)}px)`
      tx.style.visibility = fade < 0.02 ? "hidden" : "visible"
      paint()
      if (now !== t) wake()
    }
    const wake = () => { if (!raf && !gone) raf = requestAnimationFrame(tick) }

    const load = (i: number) => new Promise<void>((done) => {
      if (shots[i]) return done()
      const im = new Image()
      im.onload = () => { (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(() => { shots[i] = im; drawn = ""; wake(); done() }) }
      im.onerror = () => done()
      im.src = frameSrc(i, small)
    })
    // the first picture, then every sixth so any scroll has something to show, then the rest
    ;(async () => {
      if (still) return load(OPEN)
      const first = clamp(target()) * LAST
      await load(list.reduce((a, b) => (Math.abs(b - first) < Math.abs(a - first) ? b : a)))
      const rough = list.filter((_, n) => n % 6 === 0)
      await Promise.all(rough.map(load))
      const rest = list.filter((i) => !rough.includes(i))
      while (rest.length && !gone) await Promise.all(rest.splice(0, 6).map(load))
    })()

    const io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; drawn = ""; wake() })
    io.observe(st)
    const resize = () => { drawn = ""; wake() }
    window.addEventListener("scroll", wake, { passive: true })
    window.addEventListener("resize", resize)
    wake()
    return () => { gone = true; cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener("scroll", wake); window.removeEventListener("resize", resize) }
  }, [])

  return (
    <div ref={outer} className="relative h-[300vh] motion-reduce:h-[calc(100svh-3rem)]">
      <div ref={stage} className="sticky top-12 h-[calc(100svh-3rem)] overflow-hidden bg-white">
        <canvas ref={canvas} className="absolute inset-0 h-full w-full" aria-hidden="true" />
        <div ref={screen} className="pointer-events-none invisible absolute left-0 top-0 origin-top-left overflow-hidden" style={{ width: SCREEN_W, height: SCREEN_H, borderRadius: SCREEN_W * 0.025 }} aria-hidden="true">
          <video
            key={l}
            ref={video}
            src={`/products/skytecx/screen-mail-${l}.mp4`}
            poster={`/products/skytecx/screen-mail-${l}.webp`}
            muted loop playsInline preload="metadata" tabIndex={-1}
            className="block h-full w-full"
          />
        </div>
        <div ref={text} className="relative z-10 pt-10 md:pt-14">{children}</div>
        {moving && (
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? (zh ? "播放動畫" : "Play the animation") : zh ? "暫停動畫" : "Pause the animation"}
            className="absolute bottom-4 right-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur transition-colors hover:bg-black/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8c52ff]"
          >
            {paused ? <Play className="ml-0.5 h-4 w-4" fill="currentColor" aria-hidden="true" /> : <Pause className="h-4 w-4" fill="currentColor" aria-hidden="true" />}
          </button>
        )}
      </div>
    </div>
  )
}
