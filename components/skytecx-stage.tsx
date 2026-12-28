"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { ChevronDown, Pause, Play } from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { END, MAIL, SCREEN_H, SCREEN_W, makePhoto, makeScreen, onto, type SkySceneKey } from "@/components/skytecx-demo"

/**
 * The opening. The laptop is there from the start, under the words, and opens by itself; its screen shows Sky and asks for
 * its colour (Niko, 2026-12-27: "have the laptop on the hero section, and when the laptop first opens, it tells the user
 * to select the sky color"). Scrolling goes into the screen until the app fills the window. That is the first scene, the
 * email: its window then steps to the side and its words come beside it. The other scenes follow, each over the whole
 * window, with the words in the photo's free room.
 *
 * The scenes don't follow the scroll by the pixel (Niko: "constantly being caught in the middle of the next page"): each
 * has its own stretch of the road, and at its edge the whole scene changes by itself. The demos run at their
 * own speed, always ("because then the user cannot read anything").
 * A scene that has finished gives way to the next by itself.
 * The wheel and the trackpad stop at the top of the page and at each scene ("There should be anchor… when I scroll too fast, I don't see anything
 * but flashing"): one swipe is one scene, and what is left of a flick's momentum is not used. The scroll bar and the
 * keyboard are left alone.
 *
 * On phones and tablets nothing follows the finger: Safari there drops about one picture in seven while the page
 * scrolls (measured on Niko's iPhone, 2026-12-27; none on a Mac), and that shows as shaking. There the laptop stands
 * still and opens by itself, and the other scenes are a list below (SkyHero). With reduced motion the laptop is
 * a still picture and the scenes are the same list; without 3D there is an ordinary picture of it.
 */
export type SkyScene = { key: SkySceneKey; title: string; text: string }

const STILL = 0.52
/** The wait before the lid moves, and how long it takes, in seconds. */
const WAIT = 0.5, OPENS = 1.9
/** The road down the page, in window heights: the laptop until its screen fills the window, a rest there, then each scene. */
const LAPTOP = 1.8, REST = 0.4, SCENE = 0.9
/**
 * Into the screen and to the side is one motion, the same both ways, which only follows the place on the road (Niko,
 * 2026-12-28: "zoom out is not as smooth as zooming in", and a jerk where the email appears). The laptop's surroundings
 * turn into the screen's colours before the app leaves the middle, so nothing changes at once. In window heights:
 */
const MELT = [1.1, 1.5], BARE = [1.5, 1.72], ASIDE = [1.45, 2.45]
/** The least time a scene stays, in seconds. */
const STAY = 0.45

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const ease = (x: number) => { const c = clamp(x); return c * c * (3 - 2 * c) }

/** `scenes[0]` is the email, on the laptop itself. */
export function SkyStage({ children, picker: colours, scenes }: { children: ReactNode; /** Sky and its colours, on the laptop's screen at first. */ picker: ReactNode; scenes: SkyScene[] }) {
  const { language } = useLanguage()
  const zh = language === "zh"
  const l = zh ? "zh" : "en"
  const outer = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const screen = useRef<HTMLDivElement>(null)
  const picker = useRef<HTMLDivElement>(null)
  const cue = useRef<HTMLButtonElement>(null)
  const down = useRef<() => void>(() => {})
  const ring = useRef<SVGCircleElement>(null)
  const side = useRef<HTMLDivElement>(null)
  const back = useRef<HTMLDivElement>(null)
  const frames = useRef<(HTMLDivElement | null)[]>([])
  const [state, setState] = useState<"wait" | "live" | "still" | "flat">("wait")
  const [paused, setPaused] = useState(false)
  const pausedRef = useRef(false)
  const nudge = useRef<() => void>(() => {})

  useEffect(() => { pausedRef.current = paused; nudge.current() }, [paused])

  useEffect(() => {
    if (typeof window === "undefined") return // keeps the 3D code out of the server's bundle
    const el = outer.current, st = stage.current, cv = canvas.current, sc = screen.current, pk = picker.current
    if (!el || !st || !cv || !sc || !pk) return
    const lap = sc.parentElement!
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const alone = !still && window.matchMedia("(pointer: coarse)").matches
    const flow = still || alone
    const small = Math.min(window.innerWidth, window.innerHeight) < 600
    // The page is followed like a heavy thing on a soft spring, so a mouse wheel's jumps don't show. It trails by about
    // 2 / PULL seconds.
    const PULL = 26
    let laptop: import("@/components/skytecx-laptop").Laptop | null = null
    const night = () => document.documentElement.classList.contains("dark")
    let onward = () => {}
    let unlockPage = () => {}
    let gone = false, raf = 0, now = NaN, speed = 0, last = 0, clock = 0, inView = true, drawn = ""
    /** The scene that is shown (-1: the laptop follows the scroll), its moment, whether it was seen to the end, and how long it has been shown. */
    let step = -1, t = 0, seen = false, since = 0

    const mail = makeScreen(sc.firstElementChild as HTMLElement, "mail", zh)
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
    const intro = el.querySelector<HTMLElement>(".sky-intro")!, words = intro.firstElementChild as HTMLElement
    const tick = (time: number) => {
      raf = 0
      const dt = last ? Math.min(0.1, (time - last) / 1000) : 1 / 60
      last = time
      if (laptop && !still) clock += Math.min(0.05, dt)
      const place = flow ? 0 : target()
      if (Number.isNaN(now) || flow || Math.abs(place - now) > 4) { now = place; speed = 0 }
      else {
        for (let left = dt; left > 0; left -= 1 / 240) {
          const h = Math.min(left, 1 / 240)
          speed += (PULL * PULL * (place - now) - 2 * PULL * speed) * h
          // the way into the screen never runs faster than this (window heights a second), however hard the swipe
          const most = now < ASIDE[1] ? (place < now ? 1.25 : 1) : 9
          speed = Math.max(-most, Math.min(most, speed))
          now += speed * h
        }
        if (Math.abs(place - now) < 0.0004 && Math.abs(speed) < 0.004) { now = place; speed = 0 }
      }
      // the lid opens by itself when the page is opened; the scroll goes into the screen
      const s = flow ? 0 : clamp(now / LAPTOP), lid = still ? STILL : STILL * ease((clock - WAIT) / OPENS), p = lid + (1 - STILL) * s
      const moving = lid < STILL || now !== place
      words.style.opacity = String(1 - ease(s / 0.25))
      intro.style.visibility = s > 0.25 ? "hidden" : ""
      // Sky leaves the screen first, then the email comes
      ;(pk.firstElementChild as HTMLElement).style.opacity = String(1 - ease((s - 0.02) / 0.16))
      pk.style.opacity = String(1 - ease((s - 0.18) / 0.17))
      pk.style.pointerEvents = s > 0.05 ? "none" : ""
      pk.style.visibility = s > 0.35 ? "hidden" : ""
      if (cue.current) { cue.current.style.opacity = String(ease((clock - WAIT - OPENS) / 0.5) * (1 - ease(s / 0.08))); cue.current.style.visibility = s > 0.08 ? "hidden" : "" }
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

      // the app's way between the whole window and its place at the side
      const aside = flow ? 0 : clamp((now - ASIDE[0]) / (ASIDE[1] - ASIDE[0]))
      const melt = flow ? 0 : ease((now - MELT[0]) / (MELT[1] - MELT[0]))
      if (back.current) back.current.style.opacity = melt.toFixed(3)
      // the screen gives up its own colours only when the same ones are behind it; else its dark glass would show
      sc.style.setProperty("--bg", (flow ? 1 : 1 - ease((now - BARE[0]) / (BARE[1] - BARE[0]))).toFixed(3))
      sc.style.setProperty("--clip", melt === 1 ? "visible" : "hidden")

      // the demo's own time: it begins when Sky and its colours have made room, each time at its beginning
      const playing = !flow && !pausedRef.current && s > 0.35
      if (s <= 0.18) { t = 0; seen = false } // under Sky and its colours, where it is not seen
      else if (playing) { t += dt; if (t >= END) { t -= END; seen = true; if (!flow && p > 0.985) onward() } }

      if (laptop) {
        const w = lap.clientWidth, h = lap.clientHeight, ratio = Math.min(2, window.devicePixelRatio || 1)
        const id = [w, h, ratio, p, aside, s > 0, melt < 1, words.offsetHeight].join()
        if (id !== drawn) {
          if (!drawn.startsWith([w, h, ratio, ""].join())) laptop.resize(w, h, ratio)
          drawn = id
          let corners = laptop.draw(p, flow ? 0 : (words.offsetTop + words.offsetHeight + 24) / h, flow ? 0 : 56 / h, melt < 1)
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
      if (moving || playing || (laptop && !still && clock < WAIT + OPENS + 0.6)) wakeUp()
      else last = 0
    }
    const wakeUp = () => { if (!raf && !gone && inView) raf = requestAnimationFrame(tick) }
    nudge.current = wakeUp
    go(-1)
    photos.forEach((x) => x.draw(0))

    import("@/components/skytecx-laptop").then(({ makeLaptop }) => {
      if (gone) return
      laptop = makeLaptop(cv, small)
      laptop.night(night())
      setState(still ? "still" : "live")
      wakeUp()
    }).catch(() => { if (!gone) setState("flat") })
    // the ground under the laptop is part of the 3D picture, so it is told when the theme changes
    const theme = new MutationObserver(() => { laptop?.night(night()); drawn = ""; wakeUp() })
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] })
    const lost = (e: Event) => { e.preventDefault(); laptop = null; setState("flat") }
    cv.addEventListener("webglcontextlost", lost)

    const io = new IntersectionObserver(([e]) => {
      inView = e.isIntersecting
      st.toggleAttribute("data-away", !inView) // Sky on the laptop stops moving too (app/globals.css)
      last = 0
      if (inView) wakeUp()
      // out of sight the lid shuts again, ready to open when the person comes back
      else if (alone) { clock = 0; t = 0 }
    })
    io.observe(st)

    // The stops: the top of the page, each scene, and the film. One swipe goes one stop, with its own damped motion, and
    // whatever is left of the swipe is not used (Niko, 2026-12-27: "some people flick their finger very fast. It should
    // be clean and damped"). After the last stop the page scrolls as any other; coming back up, the last stop catches it.
    const FIRST = LAPTOP + REST
    const filmBox = () => document.querySelector<HTMLElement>("[data-sky-film]")
    const top = (n: HTMLElement) => n.getBoundingClientRect().top + window.scrollY - 48
    /** The stops, in pixels down the page, and where the free part begins. */
    const measure = () => {
      const road = top(el), film = filmBox()
      const stops = [0, ...scenes.map((_, i) => road + (FIRST + SCENE * (i + 0.5)) * window.innerHeight)]
      if (film) stops.push(top(film))
      const last = film ?? el
      // the free part begins with the next section at the very top, under the bar, which then has nothing dark behind it
      return { stops: stops.map(Math.round), end: Math.round(top(last) + last.offsetHeight + 48) }
    }
    const SOFT = 9
    let glide = 0, stepped = -1e4, wanted = 0
    const stopGlide = () => { cancelAnimationFrame(glide); glide = 0 }
    /**
     * To a place on the page. Between scenes the stage itself does the motion; to and from the part below it the page
     * glides: it takes over the swipe's own speed (pixels a second) and lands softly. While the stage holds still there
     * is nothing to see, so that part of the way is skipped; gliding through it made the page stop dead at full speed
     * (Niko, 2026-12-27: "scrolling upward is a bit rough").
     */
    const travel = (y: number, glides: boolean, pace = 0) => {
      stopGlide()
      stepped = performance.now()
      const put = (to: number) => window.scrollTo({ top: to, behavior: "instant" })
      if (!glides) { put(y); return }
      const edge = Math.floor(top(el) + el.offsetHeight - st.offsetHeight)
      let from = window.scrollY, to = y
      if (from < edge && y > edge) put(from = edge)
      else if (from > edge && y < edge) to = edge
      // a critically damped spring, which never goes past its end
      const off = from - to, most = SOFT * Math.abs(off), v = Math.max(-most, Math.min(most, pace))
      const run = () => {
        const u = (performance.now() - stepped) / 1000, left = (off + (v + SOFT * off) * u) * Math.exp(-SOFT * u)
        if (Math.abs(left) < 0.5 || u > 1.4) { glide = 0; put(y); return }
        put(to + left)
        glide = requestAnimationFrame(run)
      }
      glide = requestAnimationFrame(run)
    }
    // never longer than the laptop's own way needs: a motion that is not seen (or a slow computer) must not hold the page
    const busy = () => {
      const past = performance.now() - stepped
      return past < 600 || (glide !== 0 && past < 800) || (inView && past < 2600 && Math.abs(Math.min(target(), LAPTOP) - Math.min(now, LAPTOP)) > 0.12)
    }
    /** One stop up or down from here. */
    const turn = (way: number) => {
      const { stops, end } = measure(), y = window.scrollY, near = window.innerHeight * 0.12
      const i = way > 0 ? stops.findIndex((x) => x > y + near) : stops.findLastIndex((x) => x < y - near)
      const scenesOnly = scenes.length
      if (i >= 0) travel(stops[i], i > scenesOnly || y > stops[scenesOnly] + near)
      else if (way > 0) travel(end, true)
      else travel(0, false)
    }
    // A scene that has finished gives way to the next, if the person isn't scrolling (Niko, 2026-12-27). The last one stays.
    let when = -1e4
    onward = () => {
      const { stops } = measure(), y = window.scrollY
      const i = stops.findIndex((x) => Math.abs(x - y) < window.innerHeight * 0.3)
      if (i > 0 && i < scenes.length && !busy() && performance.now() - when > 800) travel(stops[i + 1], false)
    }
    down.current = () => turn(1)

    // A swipe on a trackpad goes on sending ever smaller steps after the fingers are gone. A new swipe is one after a pause,
    // in the other direction, or one whose speed rises again after it fell. Speeds (pixels a millisecond) and not single
    // steps are compared, because a busy computer puts several steps together in one;
    // the steps themselves must grow too, because it also sends several at the same moment.
    let fresh = false, free = false, sum = 0, way = 0, peak = 0, floor = Infinity, least = Infinity, trail: [number, number][] = []
    let locked = false, unlock = 0
    // A swipe that began in the free part cannot be stopped event by event; the page is held still until it is over.
    const lock = () => {
      if (!locked) {
        const root = document.documentElement, bar = window.innerWidth - root.clientWidth
        locked = true
        root.style.overflow = "hidden"
        if (bar) root.style.paddingRight = `${bar}px`
      }
      window.clearTimeout(unlock)
      unlock = window.setTimeout(() => { if (glide) lock(); else release() }, 170)
    }
    const release = () => {
      window.clearTimeout(unlock)
      if (!locked) return
      locked = false
      document.documentElement.style.overflow = ""
      document.documentElement.style.paddingRight = ""
    }
    unlockPage = () => { stopGlide(); release() }
    const wheel = (e: WheelEvent) => {
      if (!laptop || e.ctrlKey || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !e.deltaY) return
      const d = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? window.innerHeight : 1), time = e.timeStamp
      const { stops, end } = measure(), y = window.scrollY, lastStop = stops[stops.length - 1]
      // a short gap in a fading swipe is only a slow computer
      const past = trail.length ? trail[trail.length - 1][1] : 0, fading = time - when < 400 && past > 4 && Math.abs(d) <= past * 1.05 && Math.abs(d) > past * 0.3
      const pause = time - when > 170 && !fading, turned = Math.sign(d) !== way
      if (pause || turned) {
        fresh = true
        free = y > lastStop + 2 && !glide
        if (free) release()
        sum = 0; peak = 0; floor = least = Infinity; trail = []
        wanted = 0
      }
      way = Math.sign(d)
      when = time
      trail.push([time, Math.abs(d)])
      while (trail.length > 2 && time - trail[0][0] > 60) trail.shift()
      if (trail.length > 1 && time > trail[0][0]) {
        const v = trail.slice(1).reduce((n, x) => n + x[1], 0) / (time - trail[0][0])
        peak = Math.max(peak, v)
        if (v < peak * 0.6 || floor < Infinity) { floor = Math.min(floor, v); least = Math.min(least, Math.abs(d)) }
        // the steps of a mouse wheel are large and all alike: each counts when the last motion is done
        const notch = Math.abs(d) >= 60 && trail.every((x) => x[1] === Math.abs(d))
        if (!fresh && !free && ((v > floor * 1.6 + 0.3 && Math.abs(d) > least * 1.5 + 2 && time - trail[0][0] > 24) || (notch && performance.now() - stepped > 700))) { fresh = true; sum = 0; peak = v; floor = least = Infinity }
      }
      if (free) {
        // down, or still below the last stop: an ordinary page
        if (d > 0 || y + d >= end) return
        // back at the film (or the last scene): it catches the page, and the rest of this swipe is not used
        free = fresh = false
        lock()
        if (e.cancelable) e.preventDefault()
        travel(lastStop, true, (d / 16) * 1000)
        return
      }
      if (y <= 0 && d < 0 && !glide) { fresh = false; return } // above Sky is only the top of the page
      if (e.cancelable) e.preventDefault()
      else lock()
      if (locked) lock()
      if (!fresh) return
      sum += d
      if (Math.abs(sum) < 6) return
      fresh = false
      // past the last stop the page is free, also for a swipe that came before the one ahead of it had faded
      // (Niko, 2026-12-27: "I can't go down from here")
      if (way > 0 && y >= end - 2) { free = true; stopGlide(); release(); return }
      if (busy()) { wanted = way; later() } // one more swipe during the motion is kept for after it
      else turn(way)
    }
    const later = () => requestAnimationFrame(() => {
      if (gone || !wanted) return
      if (busy()) { later(); return }
      const w = wanted
      wanted = 0
      turn(w)
    })
    if (!flow) window.addEventListener("wheel", wheel, { passive: false })
    window.addEventListener("scroll", wakeUp, { passive: true })
    window.addEventListener("resize", wakeUp)
    wakeUp()
    return () => {
      gone = true
      cancelAnimationFrame(raf)
      cv.removeEventListener("webglcontextlost", lost)
      io.disconnect()
      theme.disconnect()
      window.removeEventListener("wheel", wheel)
      unlockPage()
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
      <div ref={stage} className={`sky-stage overflow-hidden bg-background ${flat ? "relative" : "sticky top-12 h-[calc(100svh-3rem)]"}`}>
        <div className="sky-intro">{children}</div>
        {!flat && (
          <div key={l} className={`sky-lap absolute inset-0 overflow-hidden ${state === "wait" ? "opacity-0" : "opacity-100"}`}>
            <canvas ref={canvas} className="absolute inset-0 h-full w-full" aria-hidden="true" />
            <div ref={back} className="sky-back" />
            <div ref={side} className="sky-side" />
            <div ref={screen} className="sky-screen">
              <div aria-hidden="true" />
              <div ref={picker} className="sky-picker">{colours}</div>
            </div>
          </div>
        )}
        {flat && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/products/skytecx/laptop-${l}.webp`} alt="" width={1600} height={900} loading="lazy" className="mx-auto mt-6 block h-auto w-full max-w-5xl dark:hidden" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/products/skytecx/laptop-${l}-dark.webp`} alt="" width={1600} height={900} loading="lazy" className="mx-auto mt-6 hidden h-auto w-full max-w-5xl dark:block" />
          </>
        )}
        {!flat && scenes.slice(1).map((s, i) => (
          <div key={`${s.key}${l}`} ref={(n) => { frames.current[i] = n }} className="sky-frame" aria-hidden="true" />
        ))}
        {!flat && (
          <div className="sky-words">
            <div className="grid">
              {scenes.map((s) => (
                <div key={s.key} data-words className="sky-word">
                  <h2 className="text-4xl font-semibold leading-[1.1] tracking-tight !text-inherit [text-wrap:balance] xl:text-5xl">{s.title}</h2>
                  <p className="mt-4 text-lg leading-relaxed !text-inherit opacity-80 [text-wrap:pretty]">{s.text}</p>
                </div>
              ))}
            </div>
          </div>
        )}
        {state === "live" && (
          <button ref={cue} type="button" onClick={() => down.current()} className="sky-cue">
            {zh ? "往下看怎麼用" : "Scroll to see it work"}
            <ChevronDown className="sky-nod h-5 w-5" aria-hidden="true" />
          </button>
        )}
        {state === "live" && (
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? (zh ? "播放動畫" : "Play the animation") : zh ? "暫停動畫" : "Pause the animation"}
            className="sky-pause absolute bottom-4 left-4 z-30 flex h-11 w-11 items-center justify-center rounded-full bg-black/50 text-white transition-colors hover:bg-black/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8c52ff]"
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
