"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { Pause, Play } from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { END, SKIES, STILL_AT, makeFlat, makePhoto, pickSky, type SkyColour, type SkySceneKey } from "@/components/skytecx-demo"
import { SkyStage, type SkyScene } from "@/components/skytecx-stage"
import { ProductWordmark } from "@/components/brand/product-wordmark"

/**
 * Which scene of the list plays (Niko, 2026-12-28: "when I look at the video, the first thing I see is the pill pop down
 * and start working"): the one nearest the middle of the screen, always from its beginning, and only one, so a phone
 * never draws two. It waits until the page moves slowly, or the pill would drop while the scene is still flying past.
 */
type ListScene = { el: HTMLElement; start: () => void; stop: () => void }
const films = new Set<ListScene>()
let playing: ListScene | null = null
let settle = 0, lastY = 0, lastTime = 0
const TOP = 48 // the site's bar
function choose() {
  const middle = (TOP + window.innerHeight) / 2
  let best: ListScene | null = null, least = Infinity
  for (const f of films) {
    const r = f.el.getBoundingClientRect()
    const seen = Math.min(r.bottom, window.innerHeight) - Math.max(r.top, TOP)
    if (seen < Math.min(r.height, window.innerHeight - TOP) * 0.6) continue
    // the one that plays keeps playing unless another is clearly nearer
    const away = Math.abs((r.top + r.bottom) / 2 - middle) - (f === playing ? 30 : 0)
    if (away < least) { least = away; best = f }
  }
  if (!best || best === playing) return
  playing?.stop()
  playing = best
  best.start()
}
function onScroll() {
  const now = performance.now(), speed = Math.abs(window.scrollY - lastY) / Math.max(1, now - lastTime)
  lastY = window.scrollY
  lastTime = now
  window.clearTimeout(settle)
  if (speed < 0.3) choose()
  else settle = window.setTimeout(choose, 120)
}
function addFilm(f: ListScene) {
  if (!films.size) {
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
  }
  films.add(f)
  // the first look, once the page has its place
  window.clearTimeout(settle)
  settle = window.setTimeout(choose, 120)
  return () => {
    films.delete(f)
    if (playing === f) playing = null
    if (films.size) return
    window.clearTimeout(settle)
    window.removeEventListener("scroll", onScroll)
    window.removeEventListener("resize", onScroll)
  }
}

/**
 * The app in action, in a photo of someone using it (Niko, 2026-12-26: "make each pic animate skytecx in action", "i
 * prefer apple white", "no cat ear anymore, just face and custom colours"). It plays while it is the one looked at
 * (`choose`) and has a pause button; with reduced motion it stands still at the moment the words are written.
 */
function SkyFilm({ scene, className = "" }: { scene: SkySceneKey; className?: string }) {
  const { language } = useLanguage()
  const zh = language === "zh"
  const box = useRef<HTMLDivElement>(null)
  const [paused, setPaused] = useState(false)
  const [still, setStill] = useState(false)
  const pausedRef = useRef(false)
  useEffect(() => { pausedRef.current = paused }, [paused])

  useEffect(() => {
    const el = box.current
    if (!el) return
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    setStill(calm)
    const film = scene === "mail" ? makeFlat(el, zh) : makePhoto(el, scene, zh, true)
    // before it plays it stands at its first moment, without the pill
    let raf = 0, last = 0, t = calm ? STILL_AT : 0
    film.draw(t)
    const tick = (time: number) => {
      if (last && !pausedRef.current) { t = (t + Math.min(0.1, (time - last) / 1000)) % END; film.draw(t) }
      last = time
      raf = requestAnimationFrame(tick)
    }
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { film.load(); near.disconnect() } }, { rootMargin: "600px" })
    near.observe(el)
    const stop = () => { cancelAnimationFrame(raf); raf = 0; last = 0 }
    const me: ListScene = {
      el,
      start() { stop(); if (!pausedRef.current) t = 0; raf = requestAnimationFrame(tick) },
      stop,
    }
    const remove = calm ? () => {} : addFilm(me)
    const sight = new IntersectionObserver(([e]) => {
      if (e.isIntersecting || calm) return
      stop()
      if (playing === me) playing = null
      if (!pausedRef.current) film.draw((t = 0))
    })
    sight.observe(el)
    return () => { stop(); remove(); near.disconnect(); sight.disconnect(); film.dispose() }
  }, [scene, zh])

  return (
    <div className={`relative ${className}`}>
      <div ref={box} className="absolute inset-0 overflow-hidden bg-[#e9e2ff] dark:bg-[#201a33]" aria-hidden="true" />
      {!still && (
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? (zh ? "播放動畫" : "Play the animation") : zh ? "暫停動畫" : "Pause the animation"}
          className="absolute bottom-3 left-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-black/50 text-white transition-colors hover:bg-black/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8c52ff]"
        >
          {paused ? <Play className="ml-0.5 h-4 w-4" fill="currentColor" aria-hidden="true" /> : <Pause className="h-4 w-4" fill="currentColor" aria-hidden="true" />}
        </button>
      )}
    </div>
  )
}

const NAMES: Record<SkyColour, { en: string; zh: string }> = {
  purple: { en: "Purple", zh: "紫" }, blue: { en: "Blue", zh: "藍" }, mint: { en: "Mint", zh: "薄荷" }, peach: { en: "Peach", zh: "蜜桃" }, pink: { en: "Pink", zh: "粉紅" },
}
const COLOURS = (Object.keys(SKIES) as SkyColour[]).map((id) => ({ id, ...NAMES[id], pill: SKIES[id][0], face: SKIES[id][1] }))

const BARS = [0.45, 0.8, 0.55, 1, 0.65, 0.9, 0.5, 0.85, 0.6, 0.95, 0.4]

type Colour = (typeof COLOURS)[number]

/** Sky's pill, live: it blinks and its sound bars move. */
// Filled shapes only: strokes break in perspective on a Mac's graphics card (see `face` in skytecx-demo.ts).
function SkyPill({ c }: { c: Colour }) {
  return (
    <div className="flex h-[88px] items-center gap-6 rounded-full px-9 shadow-[0_18px_44px_rgba(60,40,130,0.2)] transition-colors duration-500" style={{ backgroundColor: c.pill, color: c.face }} aria-hidden="true">
      <svg viewBox="110 372 804 280" className="h-10 w-auto" fill="currentColor">
        <g className="sky-blink"><circle cx="235.3" cy="492.4" r="103.4" /><circle cx="788.7" cy="492.4" r="103.4" /></g>
        <path d="M376.9 533.7L379.8 546.7L382.7 555.6L387.5 567.0L391.9 575.1L398.7 585.2L404.5 592.3L413.2 601.0L420.3 607.0L430.8 614.3L441.1 620.1L454.2 626.2L467.2 631.0L477.7 633.9L491.0 636.5L501.8 637.6L515.3 638.0L526.1 637.3L539.5 635.4L550.1 633.0L563.1 628.8L573.4 624.7L586.5 618.2L597.0 611.8L607.1 604.3L616.6 595.4L622.7 588.6L629.9 578.7L634.5 570.8L639.8 559.7L642.9 550.9L646.2 538.6L648.0 527.5L647.5 523.1L646.0 518.9L643.4 515.3L639.9 512.5L635.9 510.7L631.5 510.0L627.1 510.5L622.9 512.0L621.1 513.2L617.8 516.3L615.5 520.0L614.7 522.1L613.0 531.3L610.5 540.8L607.1 549.5L603.0 557.5L598.1 564.9L594.3 569.5L585.5 578.0L577.8 583.8L570.0 588.4L562.1 592.4L551.6 596.8L543.7 599.4L533.2 602.0L525.3 603.2L514.7 604.0L504.0 603.7L493.4 602.4L482.9 600.2L475.0 597.8L464.5 593.6L454.0 588.4L446.2 583.8L438.5 578.0L429.7 569.5L425.9 564.9L421.0 557.5L416.9 549.5L413.5 540.8L411.0 531.3L409.3 522.1L408.5 520.0L406.2 516.3L404.7 514.6L401.1 512.0L396.9 510.5L392.5 510.0L390.3 510.2L386.0 511.5L382.3 513.8L380.6 515.3L378.0 518.9L376.5 523.1L376.0 527.5Z" fill="currentColor" />
      </svg>
      <span className="flex h-12 items-center gap-[5px]">
        {BARS.map((h, i) => (
          <i key={i} className="sky-bar block w-1.5 rounded-full bg-current" style={{ height: `${h * 100}%`, animationDelay: `${-(BARS.length - i) * 0.22}s` }} />
        ))}
      </span>
    </div>
  )
}

/** The colours a person can give Sky, as in the app. */
function SkySwatches({ c, pick }: { c: Colour; pick: (c: Colour) => void }) {
  const { language } = useLanguage()
  const l = language === "zh" ? "zh" : "en"
  return (
    <>
      <div role="group" aria-label={l === "zh" ? "VoiceTecx 的顏色" : "Color of VoiceTecx"} className="flex items-center gap-3">
        {COLOURS.map((x) => (
          <button
            key={x.id}
            type="button"
            onClick={() => pick(x)}
            aria-pressed={x.id === c.id}
            aria-label={x[l]}
            className={`h-11 w-11 rounded-full border-[3px] border-white transition-shadow focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8c52ff] ${x.id === c.id ? "ring-2 ring-foreground" : "ring-1 ring-black/10 hover:ring-black/40 dark:hover:ring-white/60"}`}
            style={{ backgroundColor: x.pill }}
          />
        ))}
      </div>
      <p className="text-base font-medium text-foreground">{l === "zh" ? "幫 VoiceTecx 選一個顏色" : "Pick a color for VoiceTecx."}</p>
    </>
  )
}

/**
 * The opening, in the page's theme: the name, one big line, the button, and a laptop that opens and shows Sky. Then the scenes of use. The
 * list of scenes here is for phones and for reduced motion; on a computer they are part of the stage. On phones the
 * colours stand under the laptop, because on its screen they are too small for a finger.
 */
export function SkyHero({ line, ctas, any, scenes }: { line: string; ctas: ReactNode; any: { title: string; lead: string }; scenes: SkyScene[] }) {
  const { language } = useLanguage()
  const l = language === "zh" ? "zh" : "en"
  const [c, setC] = useState<Colour>(COLOURS[0])
  /** The colour you pick is Sky's in all the scenes too (Niko, 2026-12-27); before that each scene has its own. */
  const pick = (x: Colour) => {
    setC(x)
    pickSky(x.id)
    document.documentElement.style.setProperty("--sky-pill", x.pill)
    document.documentElement.style.setProperty("--sky-face", x.face)
  }
  useEffect(() => () => {
    document.documentElement.style.removeProperty("--sky-pill")
    document.documentElement.style.removeProperty("--sky-face")
  }, [])
  return (
    <section id="overview" className="bg-background text-foreground">
      <SkyStage
        scenes={scenes}
        picker={<div className="sky-large"><SkyPill c={c} /><div className="sky-onscreen"><SkySwatches c={c} pick={pick} /></div></div>}
      >
        <div>
          <h1>
            <ProductWordmark name="VoiceTecx" className="mx-auto block h-7 w-auto md:h-8" />
            <span className="sr-only">VoiceTecx – </span>
            <span className="mt-3 block text-5xl font-semibold leading-[1.08] tracking-tight [text-wrap:balance] md:text-6xl lg:text-7xl">{line}</span>
          </h1>
          <div className="mt-5 flex justify-center">{ctas}</div>
        </div>
      </SkyStage>
      <div className="sky-below"><SkySwatches c={c} pick={pick} /></div>
      <div className="sky-list pb-16 pt-14">
        <h2 className="px-4 text-center text-4xl font-semibold tracking-tight md:text-6xl">{any.title}</h2>
        <p className="mt-3 px-4 text-center text-lg text-muted-foreground">{any.lead}</p>
        {scenes.map((s, i) => (
          <figure key={s.key} className="mx-auto mt-10 max-w-3xl">
            <SkyFilm scene={s.key} className="aspect-[3/2] w-full" />
            <figcaption className="px-6 pt-4 text-center">
              <span className="block text-2xl font-semibold">{s.title}</span>
              <span className="mt-1 block text-base text-muted-foreground [text-wrap:balance]">{s.text}</span>
            </figcaption>
          </figure>
        ))}
      </div>
      <SkyVideo />
    </section>
  )
}

/**
 * The film, the last thing people see before the facts (Niko, 2026-12-27: "the best asset that we have… leave it at the
 * bottom last scene"). Until it is approved, only previews show it: fill in FILM then.
 */
type Film = { src: string; captions: string; poster: string; /** Off where the film has its words in the picture. */ captionsOn: boolean }
const FILM: Record<"zh" | "en", Film> | null = null
/** The film before Niko has approved it: put beside a preview by hand, never in the repository or on the live site. */
const DRAFT = "/products/film-preview"
const FILM_DRAFT: Record<"zh" | "en", Film> = {
  zh: { src: `${DRAFT}/sky-film.mp4`, captions: `${DRAFT}/sky-film.zh-TW.vtt`, poster: `${DRAFT}/poster.jpg`, captionsOn: false },
  en: { src: `${DRAFT}/sky-film-en.mp4`, captions: `${DRAFT}/sky-film-en.vtt`, poster: `${DRAFT}/poster.jpg`, captionsOn: true },
}

function SkyVideo() {
  const { language } = useLanguage()
  const l = language === "zh" ? "zh" : "en"
  const [preview, setPreview] = useState(false)
  const [started, setStarted] = useState(false)
  const video = useRef<HTMLVideoElement>(null)
  useEffect(() => setPreview(/workers\.dev$|^localhost$/.test(window.location.hostname)), [])
  const film = (FILM as Record<"zh" | "en", Film> | null)?.[l] ?? (preview ? FILM_DRAFT[l] : null)
  if (!film) return null
  const name = l === "zh" ? "VoiceTecx 介紹影片" : "Meet VoiceTecx"
  return (
    // `data-sky-film`: the wheel stops here too (skytecx-stage.tsx)
    <div id="film" data-sky-film className="flex flex-col bg-[#141417] landscape:md:h-[calc(100svh-3rem)]">
      <div className="relative flex min-h-0 flex-1 items-center justify-center">
      <video ref={video} key={film.src} controls={started} playsInline preload="none" poster={film.poster} onPlay={() => setStarted(true)} aria-label={name} className="aspect-video max-h-full w-full object-contain">
        <source src={film.src} type="video/mp4" />
        <track kind="captions" src={film.captions} srcLang={l === "zh" ? "zh-Hant" : "en"} label={l === "zh" ? "繁體中文" : "English"} default={film.captionsOn} />
      </video>
      {!started && (
        <button type="button" onClick={() => video.current?.play()} className="group absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/45 px-4 text-center text-white focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white md:gap-5">
          <span className="text-3xl font-semibold tracking-tight md:text-6xl">{name}</span>
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-[#1d1d1f] transition-transform group-hover:scale-105 md:h-24 md:w-24"><Play className="ml-1 h-7 w-7 md:h-10 md:w-10" fill="currentColor" aria-hidden="true" /></span>
          <span className="text-base md:text-xl">{l === "zh" ? "看影片，1 分 28 秒" : "Watch the film, 1 min 28 s"}</span>
        </button>
      )}
      </div>
      {/* The film shows the professional word lists (Niko, 2026-12-27: "no need to cut"), which new users don't have yet. */}
      <p className="px-4 py-2 text-center text-sm text-white/70">{l === "zh" ? "專業詞庫屬於 Premium，之後推出。" : "Professional vocabularies are part of Premium, coming later."}</p>
    </div>
  )
}
