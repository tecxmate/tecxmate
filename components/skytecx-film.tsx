"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { Pause, Play } from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { keepPlaying } from "@/components/skytecx-play"
import { SkyStage, type SkyScene } from "@/components/skytecx-stage"
import { ProductWordmark } from "@/components/brand/product-wordmark"

/**
 * SkyTecx in action (Niko, 2026-12-26: "make each pic animate skytecx in action", "i prefer apple white", "no cat ear
 * anymore, just face and custom colours"). The films are silent loops of what the app does: it listens, it writes, the
 * text is sent. The picture is the film's own frame, so nothing moves when the film takes over; with reduced motion
 * only the picture shows. A film loads and plays only while it is on screen, and has a pause button.
 */
// The picture is this moment of the film, in seconds: the words have just been written.
const PICTURE_AT = 4.9

export function SkyFilm({ src, width, height, className = "", mediaClassName = "" }: {
  /** Without the extension: `${src}.webp` is the picture and `${src}.mp4` the film. */
  src: string
  width: number
  height: number
  className?: string
  mediaClassName?: string
}) {
  const { language } = useLanguage()
  const zh = language === "zh"
  const box = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const [film, setFilm] = useState(false)
  const [paused, setPaused] = useState(false)
  /** What the film really does, which is what the button shows. */
  const [playing, setPlaying] = useState(false)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = box.current
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const io = new IntersectionObserver(([e]) => {
      setVisible(e.isIntersecting)
      if (e.isIntersecting) setFilm(true)
    }, { threshold: 0.5 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    const v = video.current
    if (v && visible && !paused) return keepPlaying(v)
  }, [film, visible, paused, src])

  return (
    <div ref={box} className={`relative ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${src}.webp`} alt="" width={width} height={height} loading="lazy" decoding="async" className={`block ${mediaClassName}`} />
      {film && (
        <>
          <video ref={video} key={src} src={`${src}.mp4`} onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)} muted loop playsInline preload="auto" onLoadedMetadata={(e) => { e.currentTarget.currentTime = PICTURE_AT }} aria-hidden="true" tabIndex={-1} className={`absolute inset-0 ${mediaClassName}`} />
          <button
            type="button"
            onClick={() => setPaused(playing)}
            aria-label={!playing ? (zh ? "播放動畫" : "Play the animation") : zh ? "暫停動畫" : "Pause the animation"}
            className="absolute bottom-3 right-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/50 text-white transition-colors hover:bg-black/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8c52ff]"
          >
            {!playing ? <Play className="ml-0.5 h-4 w-4" fill="currentColor" aria-hidden="true" /> : <Pause className="h-4 w-4" fill="currentColor" aria-hidden="true" />}
          </button>
        </>
      )}
    </div>
  )
}

// The five colours a person can give Sky in the app (tecxmate/voicetecx SkyView.swift, SkyColor): the pill, the face.
const COLOURS = [
  { id: "purple", en: "Purple", zh: "紫", pill: "#cfc1ff", face: "#3b2a73" },
  { id: "blue", en: "Blue", zh: "藍", pill: "#b7d8fa", face: "#1f3f6b" },
  { id: "mint", en: "Mint", zh: "薄荷", pill: "#b9e3d8", face: "#1c4f4a" },
  { id: "peach", en: "Peach", zh: "蜜桃", pill: "#ffcdb0", face: "#6e3320" },
  { id: "pink", en: "Pink", zh: "粉紅", pill: "#f5c6dc", face: "#66294f" },
] as const

const BARS = [0.45, 0.8, 0.55, 1, 0.65, 0.9, 0.5, 0.85, 0.6, 0.95, 0.4]

/** Sky's pill, live: it blinks, its sound bars move, and it takes the colour you pick, as in the app. */
export function SkyColours() {
  const { language } = useLanguage()
  const l = language === "zh" ? "zh" : "en"
  const [c, setC] = useState<(typeof COLOURS)[number]>(COLOURS[0])
  return (
    <div className="flex flex-col items-center gap-7">
      <div className="flex h-[72px] items-center gap-5 rounded-full px-7 shadow-[0_18px_44px_rgba(60,40,130,0.2)] transition-colors duration-500 md:h-[88px] md:gap-6 md:px-9" style={{ backgroundColor: c.pill, color: c.face }} aria-hidden="true">
        <svg viewBox="110 372 804 280" className="h-8 w-auto md:h-10" fill="currentColor">
          <g className="sky-blink"><circle cx="235.3" cy="492.4" r="103.4" /><circle cx="788.7" cy="492.4" r="103.4" /></g>
          <path d="M393 527 Q400 575 440 600 Q475 621 512 621 Q549 621 584 600 Q624 575 631 527" fill="none" stroke="currentColor" strokeWidth="34" strokeLinecap="round" />
        </svg>
        <span className="flex h-10 items-center gap-[5px] md:h-12">
          {BARS.map((h, i) => (
            <i key={i} className="sky-bar block w-[5px] rounded-full bg-current md:w-1.5" style={{ height: `${h * 100}%`, animationDelay: `${-i * 0.17}s`, animationDuration: `${0.75 + (i % 4) * 0.14}s` }} />
          ))}
        </span>
      </div>
      <div role="group" aria-label={l === "zh" ? "Sky 的顏色" : "Sky's colour"} className="flex items-center gap-3">
        {COLOURS.map((x) => (
          <button
            key={x.id}
            type="button"
            onClick={() => setC(x)}
            aria-pressed={x.id === c.id}
            aria-label={x[l]}
            className={`h-9 w-9 rounded-full ring-offset-2 ring-offset-white transition-shadow focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8c52ff] ${x.id === c.id ? "ring-2 ring-[#1d1d1f]" : "ring-1 ring-black/10 hover:ring-black/30"}`}
            style={{ backgroundColor: x.pill }}
          />
        ))}
      </div>
      <p className="text-base text-[#6e6e73]">{l === "zh" ? "這是 Sky，選一個你喜歡的顏色。" : "This is Sky. Pick a colour you like."}</p>
    </div>
  )
}

/**
 * The white opening: the name, one big line and the button over a laptop that opens as you scroll, then the scenes of
 * use one after another, then Sky's colours. The list of scenes here is for phones and for reduced motion; on a computer
 * they are part of the stage.
 */
export function SkyHero({ line, ctas, any, scenes }: { line: string; ctas: ReactNode; any: { title: string; lead: string }; scenes: SkyScene[] }) {
  const { language } = useLanguage()
  const l = language === "zh" ? "zh" : "en"
  return (
    <section id="overview" className="light-island bg-white text-[#1d1d1f]">
      <SkyStage line={any.title} scenes={scenes}>
        <div className="container max-w-5xl px-4 text-center md:px-6">
          <h1>
            <ProductWordmark name="SkyTecx" className="mx-auto block h-7 w-auto md:h-9" />
            <span className="sr-only">SkyTecx – </span>
            <span className="mt-4 block text-5xl font-semibold leading-[1.08] tracking-tight [text-wrap:balance] md:text-7xl lg:text-8xl">{line}</span>
          </h1>
          <div className="mt-6 flex justify-center md:mt-8">{ctas}</div>
        </div>
      </SkyStage>
      <div className="sky-list pt-12">
        <h2 className="px-4 text-center text-4xl font-semibold tracking-tight md:text-6xl">{any.title}</h2>
        <p className="mt-3 px-4 text-center text-lg text-[#6e6e73]">{any.lead}</p>
        {scenes.map((s) => (
          <figure key={s.key} className="mx-auto mt-10 max-w-3xl">
            <SkyFilm src={`/products/skytecx/film-${s.key}-${l}`} width={1440} height={960} mediaClassName="aspect-[3/2] h-auto w-full object-cover" />
            <figcaption className="px-6 pt-4 text-center">
              <span className="block text-2xl font-semibold">{s.title}</span>
              <span className="mt-1 block text-base text-[#6e6e73] [text-wrap:balance]">{s.text}</span>
            </figcaption>
          </figure>
        ))}
      </div>
      <div className="px-4 pb-20 pt-16 md:pb-28 md:pt-24"><SkyColours /></div>
    </section>
  )
}
