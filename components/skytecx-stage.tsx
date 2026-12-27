"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { Pause, Play } from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { END, MAIL, SCREEN_H, SCREEN_W, STILL_AT, makePhoto, makeScreen, onto, type SkySceneKey } from "@/components/skytecx-demo"

/**
 * The opening follows the scroll (Niko, 2026-12-27: "make the laptop react to the scroll of the people? so it open and
 * zoom in"; one laptop, "1 is enough"). It opens, its screen wakes, and the camera moves in until the app fills the
 * window. That is the first scene, the email, and it is not shown twice: the same window steps to the side and its words
 * come beside it. The other scenes follow, each over the whole window, with the words in the photo's free room.
 *
 * The scenes don't follow the scroll by the pixel (Niko: "constantly being caught in the middle of the next page"): each
 * has its own stretch of the road, and at its edge the whole scene changes by itself. The demos run at their
 * own speed, always ("because then the user cannot read anything").
 * A scene that has finished gives way to the next by itself.
 * The wheel and the trackpad stop at Sky, at the shut laptop and at each scene ("There should be anchor… when I scroll too fast, I don't see anything
 * but flashing"): one swipe is one scene, and what is left of a flick's momentum is not used. The scroll bar and the
 * keyboard are left alone.
 *
 * On phones and tablets nothing follows the finger: Safari there drops about one picture in seven while the page
 * scrolls (measured on Niko's iPhone, 2026-12-27; none on a Mac), and that shows as shaking. There the laptop stands
 * still and opens by itself, and the other scenes are a list below (SkyHero). With reduced motion the laptop is
 * a still picture and the scenes are the same list; without 3D there is an ordinary picture of it.
 */
export type SkyScene = { key: SkySceneKey; title: string; text: string; /** A small line above the title. */ note?: string }

const STILL = 0.52
/** On phones: the wait before the lid moves, and how long it takes, in seconds. */
const WAIT = 0.5, OPENS = 1.9
/** The road down the page, in window heights: Sky's face becomes the laptop's (AWAY), the laptop until
 * the app fills the window, a rest there, then each scene. */
const LAPTOP = 2.8, AWAY = 1, REST = 0.4, SCENE = 0.9
/** The least time a scene stays, the step to the side, and how long the shut laptop rests before it opens, in seconds. */
const STAY = 0.45, GLIDE = 0.8, PAUSE = 0.9

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const ease = (x: number) => { const c = clamp(x); return c * c * (3 - 2 * c) }

/** `scenes[0]` is the email, on the laptop itself. */
export function SkyStage({ children, scenes }: { children: ReactNode; scenes: SkyScene[] }) {
  const { language } = useLanguage()
  const zh = language === "zh"
  const l = zh ? "zh" : "en"
  const outer = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const screen = useRef<HTMLDivElement>(null)
  const ring = useRef<SVGCircleElement>(null)
  const side = useRef<HTMLDivElement>(null)
  const frames = useRef<(HTMLDivElement | null)[]>([])
  const [state, setState] = useState<"wait" | "live" | "still" | "flat">("wait")
  const [paused, setPaused] = useState(false)
  const pausedRef = useRef(false)
  const nudge = useRef<() => void>(() => {})

  useEffect(() => { pausedRef.current = paused; nudge.current() }, [paused])

  useEffect(() => {
    if (typeof window === "undefined") return // keeps the 3D code out of the server's bundle
    const el = outer.current, st = stage.current, cv = canvas.current, sc = screen.current
    if (!el || !st || !cv || !sc) return
    const lap = sc.parentElement!
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const alone = !still && window.matchMedia("(pointer: coarse)").matches
    const flow = still || alone
    const small = Math.min(window.innerWidth, window.innerHeight) < 600
    // The page is followed like a heavy thing on a soft spring, so a mouse wheel's jumps don't show. It trails by about
    // 2 / PULL seconds.
    const PULL = 26
    let laptop: import("@/components/skytecx-laptop").Laptop | null = null
    let onward = () => {}, way = 1, rest = 0
    let gone = false, raf = 0, now = NaN, speed = 0, last = 0, clock = 0, inView = true, landed: boolean | null = null, drawn = "", aside = 0
    /** The scene that is shown (-1: the laptop follows the scroll), its moment, whether it was seen to the end, and how long it has been shown. */
    let step = -1, t = 0, seen = false, since = 0

    const mail = makeScreen(sc, "mail", zh)
    const photos = flow ? [] : scenes.slice(1).map((s, i) => makePhoto(frames.current[i]!, s.key as Exclude<SkySceneKey, "mail">, zh))
    const go = (to: number) => {
      // the laptop's screen and the first scene are one demo
      if (Math.max(0, to) !== Math.max(0, step)) { t = 0; seen = false }
      step = to
      since = 0
      st.dataset.step = String(to)
      frames.current.forEach((f, i) => f?.toggleAttribute("data-on", i + 1 <= to))
      st.querySelectorAll("[data-words]").forEach((x, i) => x.toggleAttribute("data-on", i === to))
    }

    /** How far down the road the page is, in window heights. */
    const target = () => (st.getBoundingClientRect().top - el.getBoundingClientRect().top) / window.innerHeight
    /**
     * The first moments (Niko, 2026-12-27): the words go, Sky's face stays just where it is, its pill melts away and the lid
     * of the laptop shows itself around it. `q`: 0 at the top of the page, 1 when the laptop is ready to open.
     */
    const MELT = 0.45
    const pose = (q: number) => {
      const r = face.getBoundingClientRect(), s = lap.getBoundingClientRect(), u = r.width / 804
      return { turn: clamp((q - MELT) / (1 - MELT)), x: r.left - s.left + 402 * u, y: r.top - s.top + 120.4 * u, eyes: 553.4 * u }
    }
    const intro = el.querySelector<HTMLElement>(".sky-intro")!, face = intro.querySelector<SVGElement>("[data-sky-face]")!
    const reveal = (q: number) => {
      intro.querySelectorAll<HTMLElement>("[data-fade]").forEach((x) => { x.style.opacity = String(1 - ease(x.dataset.fade === "words" ? q / 0.25 : (q - 0.12) / 0.3)) })
      intro.style.visibility = q >= MELT ? "hidden" : ""
      intro.style.pointerEvents = q > 0.12 ? "none" : ""
      ;(face.firstElementChild as SVGElement).style.animation = q > 0 ? "none" : ""
      cv.style.opacity = String(ease((q - 0.12) / 0.3))
    }
    const tick = (time: number) => {
      raf = 0
      const dt = last ? Math.min(0.1, (time - last) / 1000) : 1 / 60
      last = time
      if (alone && laptop) clock += Math.min(0.05, dt)
      const place = flow ? 0 : target()
      if (Number.isNaN(now) || flow || Math.abs(place - now) > 4) { now = place; speed = 0 }
      else {
        for (let left = dt; left > 0; left -= 1 / 240) {
          const h = Math.min(left, 1 / 240)
          speed += (PULL * PULL * (place - now) - 2 * PULL * speed) * h
          // the change from Sky to the laptop, and its opening, never run faster than this (window heights a second)
          const most = now < AWAY ? 0.65 : now < LAPTOP ? 0.95 : 9
          speed = Math.max(-most, Math.min(most, speed))
          now += speed * h
        }
        if (Math.abs(place - now) < 0.0004 && Math.abs(speed) < 0.004) { now = place; speed = 0 }
      }
      const p = still ? STILL : alone ? STILL * ease((clock - WAIT) / OPENS) : clamp((now - AWAY) / (LAPTOP - AWAY))
      const moving = alone ? p < STILL : now !== place
      const wake = laptop ? laptop.awake(p) : 0

      // which scene the page asks for, and when to give it
      if (!flow) {
        const want = place < LAPTOP + REST ? -1 : Math.min(scenes.length - 1, Math.floor((place - LAPTOP - REST) / SCENE))
        if (p > 0.3) photos.forEach((x, i) => { if (i <= Math.max(0, step)) x.load() })
        since += dt
        if (want < step) { if (since > STAY || want < 0) go(want) }
        else if (want > step && p > 0.985) {
          if (since > STAY || step < 0) go(want)
        }
      }

      // the shut laptop rests a moment, then opens by itself
      rest = !flow && way > 0 && now === place && Math.abs(place - AWAY) < 0.02 && !pausedRef.current ? rest + dt : 0
      if (rest > PAUSE) { rest = 0; onward() }

      // the app glides between the whole window and its place at the side
      aside = flow ? 0 : clamp(aside + (step < 0 ? -dt : dt) / GLIDE)
      const gliding = aside > 0 && aside < 1

      // the demo's own time: it begins when the screen is awake, and at its beginning each time the laptop is opened
      const playing = !still && !pausedRef.current && wake > 0.6 && (!alone || !moving)
      if (still) t = STILL_AT
      else if (wake < 0.02) { t = 0; seen = false }
      else if (playing) { t += dt; if (t >= END) { t -= END; seen = true; if (!flow && p > 0.985) onward() } }

      const q = flow ? 1 : clamp(now / AWAY)
      if (!flow) reveal(q)
      if (laptop && landed !== q >= MELT) {
        landed = q >= MELT
        laptop.mark(landed, getComputedStyle(document.documentElement).getPropertyValue("--sky-face").trim() || "#3b2a73")
        drawn = ""
      }
      if (laptop) {
        const w = lap.clientWidth, h = lap.clientHeight, ratio = Math.min(2, window.devicePixelRatio || 1)
        const id = [w, h, ratio, p, aside, q].join()
        if (id !== drawn) {
          if (!drawn.startsWith([w, h, ratio, ""].join())) laptop.resize(w, h, ratio)
          drawn = id
          let corners = laptop.draw(p, flow ? 0 : undefined, q < 1 ? pose(q) : undefined)
          const f = side.current, g = ease(aside)
          sc.parentElement!.style.setProperty("--g", g.toFixed(4))
          if (f) {
            // At the side the window fills the frame with the same room on all four sides (Niko, 2026-12-27: "let the
            // padding sit evenly"); the pill is in the room above it.
            const k = f.clientWidth / (MAIL.w + 2 * MAIL.room), x = f.offsetLeft, y = f.offsetTop
            const place = [[x, y], [x + SCREEN_W * k, y], [x + SCREEN_W * k, y + SCREEN_H * k], [x, y + SCREEN_H * k]]
            corners = corners.map(([cx, cy], i) => [cx + (place[i][0] - cx) * g, cy + (place[i][1] - cy) * g])
            const tall = f.clientHeight / k - 2 * MAIL.room
            const put = (name: string, from: number, to: number) => sc.style.setProperty(name, `${(from + (to - from) * g).toFixed(2)}px`)
            put("--x", MAIL.x, MAIL.room)
            put("--y", MAIL.y, MAIL.room)
            put("--h", MAIL.h, tall)
            put("--pt", MAIL.pill, (MAIL.room - 84) / 2)
            put("--cx", SCREEN_W / 2, MAIL.room + MAIL.w / 2)
            put("--cy", SCREEN_H / 2, MAIL.room + tall / 2)
          }
          sc.style.transform = onto(SCREEN_W, SCREEN_H, corners)
          sc.style.opacity = String(wake)
          sc.style.visibility = wake > 0 ? "visible" : "hidden"
        }
      }
      if (step < 1) mail(t)
      else photos[step - 1].draw(t)
      // the ring around the button fills as the demo plays
      ring.current?.style.setProperty("stroke-dashoffset", String(1 - t / END))
      if (moving || gliding || rest > 0 || playing || (alone && laptop && !pausedRef.current)) wakeUp()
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

    // The stops. A swipe goes on sending ever smaller steps after the fingers are gone; a new one begins after a pause,
    // turns round, or is suddenly stronger than the last steps; a mouse wheel's steps are all alike.
    const FIRST = LAPTOP + REST, LAST = FIRST + SCENE * scenes.length
    let when = 0, moved = -1e4, size = 0, before = 0, sum = 0, held = false, leaving = false, below = false
    const to = (road: number) => window.scrollTo({ top: window.scrollY + (road - target()) * window.innerHeight, behavior: "instant" })
    /** The stops, on the road: Sky, the shut laptop, then the scenes. */
    const STOPS = [0, AWAY, ...scenes.map((_, i) => FIRST + SCENE * (i + 0.5))]
    const nearest = (at: number) => STOPS.reduce((n, x, i) => (Math.abs(x - at) < Math.abs(STOPS[n] - at) ? i : n), 0)
    const stop = (i: number) => { to(STOPS[i]); held = true; moved = performance.now() }
    // A scene that has finished gives way to the next, if the person isn't scrolling (Niko, 2026-12-27). The last one stays.
    onward = () => {
      const i = nearest(target())
      if (i > 0 && i < STOPS.length - 1 && performance.now() - when > 800) { to(STOPS[i + 1]); moved = performance.now() }
    }
    const wheel = (e: WheelEvent) => {
      if (!laptop || e.ctrlKey || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !e.deltaY) return
      const at = target()
      if (at >= LAST - 0.002 || el.getBoundingClientRect().top > st.getBoundingClientRect().top + 1) { leaving = false; below = at >= LAST - 0.002; return }
      const d = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? window.innerHeight : 1), time = e.timeStamp
      const strong = Math.abs(d), calm = time - moved > 450
      const fresh = (calm && time - when > 160) || d * size < 0 || (calm && strong > Math.abs(size) * 1.5 + 6) || (time - moved > 700 && strong >= 60 && d === before)
      when = time
      before = d
      size = fresh ? d : size * 0.6 + d * 0.4
      if (fresh) { held = false; sum = 0 }
      if (leaving && d > 0) return
      leaving = false
      const i = nearest(at)
      if (i === 0 && d < 0 && at <= 0) return // above Sky is only the top of the page
      if (e.cancelable) e.preventDefault()
      else if (held) to(STOPS[i])
      if (below && d < 0) { below = false; stop(STOPS.length - 1) }
      below = false
      // one swipe is one stop, and the next one counts when the laptop has done moving
      if (held || !calm || Math.abs(Math.min(at, LAPTOP) - Math.min(now, LAPTOP)) > 0.12) return
      sum += d
      if (Math.abs(sum) < 10) return
      sum = 0
      way = Math.sign(d)
      if (i + way < 0) to(0)
      else if (i + way < STOPS.length) stop(i + way)
      else { to(LAST - 0.001); leaving = true; moved = time }
    }
    if (!flow) window.addEventListener("wheel", wheel, { passive: false })
    window.addEventListener("scroll", wakeUp, { passive: true })
    window.addEventListener("resize", wakeUp)
    wakeUp()
    return () => {
      gone = true
      cancelAnimationFrame(raf)
      cv.removeEventListener("webglcontextlost", lost)
      io.disconnect()
      window.removeEventListener("wheel", wheel)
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
        <div className="sky-intro">{children}</div>
        {!flat && (
          <div key={l} className={`sky-lap absolute inset-0 overflow-hidden ${state === "wait" ? "opacity-0" : "opacity-100"}`} aria-hidden="true">
            <canvas ref={canvas} className="absolute inset-0 h-full w-full" />
            <div className="sky-back" />
            <div ref={side} className="sky-side" />
            <div ref={screen} className="sky-screen" />
          </div>
        )}
        {flat && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={`/products/skytecx/laptop-${l}.webp`} alt="" width={1600} height={900} className="mx-auto mt-6 block h-auto w-full max-w-5xl" />
        )}
        {!flat && scenes.slice(1).map((s, i) => (
          <div key={`${s.key}${l}`} ref={(n) => { frames.current[i] = n }} className="sky-frame" aria-hidden="true" />
        ))}
        {!flat && (
          <div className="sky-words">
            <div className="grid">
              {scenes.map((s) => (
                <div key={s.key} data-words className="sky-word">
                  {s.note && <p className="mb-2 text-base font-medium !text-inherit opacity-80 md:text-lg">{s.note}</p>}
                  <h2 className="text-4xl font-semibold leading-[1.1] tracking-tight !text-inherit [text-wrap:balance] xl:text-5xl">{s.title}</h2>
                  <p className="mt-4 text-lg leading-relaxed !text-inherit opacity-80 [text-wrap:pretty]">{s.text}</p>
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
