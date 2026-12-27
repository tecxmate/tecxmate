"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { Pause, Play } from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { END, SKIES, STILL_AT, makePhoto, pickSky, type SkyColour, type SkySceneKey } from "@/components/skytecx-demo"
import { SkyStage, type SkyScene } from "@/components/skytecx-stage"
import { ProductWordmark } from "@/components/brand/product-wordmark"

/**
 * The app in action, in a photo of someone using it (Niko, 2026-12-26: "make each pic animate skytecx in action", "i
 * prefer apple white", "no cat ear anymore, just face and custom colours"). It plays only while it is on screen and has
 * a pause button; with reduced motion it stands still at the moment the words are written.
 */
function SkyFilm({ scene, className = "" }: { scene: Exclude<SkySceneKey, "mail">; className?: string }) {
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
    const film = makePhoto(el, scene, zh, true)
    let raf = 0, last = 0, t = STILL_AT
    film.draw(t)
    const tick = (time: number) => {
      if (last && !pausedRef.current) { t = (t + Math.min(0.1, (time - last) / 1000)) % END; film.draw(t) }
      last = time
      raf = requestAnimationFrame(tick)
    }
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { film.load(); near.disconnect() } }, { rootMargin: "600px" })
    near.observe(el)
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf)
      last = 0
      if (e.isIntersecting && !calm) raf = requestAnimationFrame(tick)
    }, { threshold: 0.5 })
    io.observe(el)
    return () => { cancelAnimationFrame(raf); near.disconnect(); io.disconnect(); film.dispose() }
  }, [scene, zh])

  return (
    <div className={`relative ${className}`}>
      <div ref={box} className="absolute inset-0 overflow-hidden bg-[#e9e2ff]" aria-hidden="true" />
      {!still && (
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? (zh ? "播放動畫" : "Play the animation") : zh ? "暫停動畫" : "Pause the animation"}
          className="absolute bottom-3 right-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-black/50 text-white transition-colors hover:bg-black/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8c52ff]"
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

/** Sky's pill, live: it blinks, its sound bars move, and it takes the colour you pick, as in the app. */
export function SkyColours() {
  const { language } = useLanguage()
  const l = language === "zh" ? "zh" : "en"
  const [c, setC] = useState<(typeof COLOURS)[number]>(COLOURS[0])
  /** The colour you pick is Sky's in all the scenes too (Niko, 2026-12-27); before that each scene has its own. */
  const pick = (x: (typeof COLOURS)[number]) => {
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
    <div className="flex flex-col items-center gap-7">
      <div className="relative flex h-[72px] items-center gap-5 px-7 transition-colors duration-500 md:h-[88px] md:gap-6 md:px-9" style={{ color: c.face }} aria-hidden="true">
        <span data-fade="pill" className="absolute inset-0 rounded-full shadow-[0_18px_44px_rgba(60,40,130,0.2)] transition-colors duration-500" style={{ backgroundColor: c.pill }} />
        <svg data-sky-face viewBox="110 372 804 280" className="relative h-8 w-auto md:h-10" fill="currentColor">
          <g className="sky-blink"><circle cx="235.3" cy="492.4" r="103.4" /><circle cx="788.7" cy="492.4" r="103.4" /></g>
          <path d="M393 527 Q400 575 440 600 Q475 621 512 621 Q549 621 584 600 Q624 575 631 527" fill="none" stroke="currentColor" strokeWidth="34" strokeLinecap="round" />
        </svg>
        <span data-fade="pill" className="relative flex h-10 items-center gap-[5px] md:h-12">
          {BARS.map((h, i) => (
            <i key={i} className="sky-bar block w-[5px] rounded-full bg-current md:w-1.5" style={{ height: `${h * 100}%`, animationDelay: `${-(BARS.length - i) * 0.22}s` }} />
          ))}
        </span>
      </div>
      <div data-fade="words" role="group" aria-label={l === "zh" ? "Sky 的顏色" : "Sky's colour"} className="flex items-center gap-3">
        {COLOURS.map((x) => (
          <button
            key={x.id}
            type="button"
            onClick={() => pick(x)}
            aria-pressed={x.id === c.id}
            aria-label={x[l]}
            className={`h-9 w-9 rounded-full ring-offset-2 ring-offset-white transition-shadow focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8c52ff] ${x.id === c.id ? "ring-2 ring-[#1d1d1f]" : "ring-1 ring-black/10 hover:ring-black/30"}`}
            style={{ backgroundColor: x.pill }}
          />
        ))}
      </div>
      <p data-fade="words" className="text-base text-[#6e6e73]">{l === "zh" ? "這是 Sky，選一個你喜歡的顏色。" : "This is Sky. Pick a colour you like."}</p>
    </div>
  )
}

/**
 * The white opening: the name, one big line, the button and Sky, whose colour you can pick; then a laptop that opens as you
 * scroll and the scenes of use. The list of scenes here is for phones and for reduced motion; on a computer
 * they are part of the stage.
 */
export function SkyHero({ line, ctas, any, scenes }: { line: string; ctas: ReactNode; any: { title: string; lead: string }; scenes: SkyScene[] }) {
  const { language } = useLanguage()
  const l = language === "zh" ? "zh" : "en"
  return (
    <section id="overview" className="light-island bg-white text-[#1d1d1f]">
      {/* Sky comes first, then the app at work (Niko, 2026-12-27) */}
      <SkyStage scenes={scenes}>
        <div data-fade="words">
          <h1>
            <ProductWordmark name="VoiceTecx" className="mx-auto block h-7 w-auto md:h-9" />
            <span className="sr-only">VoiceTecx – </span>
            <span className="mt-4 block text-5xl font-semibold leading-[1.08] tracking-tight [text-wrap:balance] md:text-7xl lg:text-8xl">{line}</span>
          </h1>
          <div className="mt-6 flex justify-center md:mt-8">{ctas}</div>
        </div>
        <div className="mt-10 md:mt-12"><SkyColours /></div>
      </SkyStage>
      <div className="sky-list pb-16 pt-12">
        <h2 className="px-4 text-center text-4xl font-semibold tracking-tight md:text-6xl">{any.title}</h2>
        <p className="mt-3 px-4 text-center text-lg text-[#6e6e73]">{any.lead}</p>
        {/* the email is on the laptop above */}
        {scenes.slice(1).map((s) => (
          <figure key={s.key} className="mx-auto mt-10 max-w-3xl">
            <SkyFilm scene={s.key as Exclude<SkySceneKey, "mail">} className="aspect-[3/2] w-full" />
            <figcaption className="px-6 pt-4 text-center">
              {s.note && <span className="mb-1 block text-sm font-medium text-[#6e6e73]">{s.note}</span>}
              <span className="block text-2xl font-semibold">{s.title}</span>
              <span className="mt-1 block text-base text-[#6e6e73] [text-wrap:balance]">{s.text}</span>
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
 * bottom last scene"). Until it is ready there is only its place, and only on previews: visitors don't see an empty box.
 */
type Film = { src: string; poster: string; captions: string }
const FILM: Record<"zh" | "en", Film> | null = null

function SkyVideo() {
  const { language } = useLanguage()
  const l = language === "zh" ? "zh" : "en"
  const film = (FILM as Record<"zh" | "en", Film> | null)?.[l]
  const [preview, setPreview] = useState(false)
  useEffect(() => setPreview(/workers\.dev$|^localhost$/.test(window.location.hostname)), [])
  if (!film && !preview) return null
  return (
    <div id="film" className="flex min-h-[56vw] items-center justify-center bg-[#141417] md:min-h-[calc(100svh-3rem)]">
      {film ? (
        <video key={l} controls playsInline preload="none" poster={film.poster} className="aspect-video max-h-[calc(100svh-3rem)] w-full object-contain">
          <source src={film.src} type="video/mp4" />
          <track kind="captions" src={film.captions} srcLang={l === "zh" ? "zh-Hant" : "en"} label={l === "zh" ? "繁體中文" : "English"} default />
        </video>
      ) : (
        <p className="px-6 text-center text-lg !text-white/70">{l === "zh" ? "影片會放在這裡（只有預覽看得到）" : "The film goes here (only previews show this)"}</p>
      )}
    </div>
  )
}
