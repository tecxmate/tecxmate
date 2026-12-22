"use client"

import dynamic from "next/dynamic"
import { Component, useCallback, useEffect, useRef, useState, type ComponentType, type ReactNode } from "react"
import { useLanguage } from "@/components/language-provider"
import { ProductWordmark, type ProductName } from "@/components/brand/product-wordmark"
import { NAV_PRODUCTS } from "@/lib/products-nav"
import { PRODUCT_SPECS } from "@/lib/product-specs"

/**
 * The home page hero (Niko, 2026-11-29): the product lineup. One product is featured at a time, its own picture
 * behind the hero; it moves on every few seconds, a tap features a row and a second tap opens it. Names, lines and
 * hrefs come from lib/products-nav.ts, statuses from lib/product-specs.ts, so a rename is one change.
 */

const STEP_MS = 4500
// How far each wordmark's first letter sits inside its drawing, as a share of the wordmark's height (measured at
// 40 and 56px; it scales with the height), so the line under it can start where the letters do.
const WORDMARK_INSET: Record<string, number> = { BizMap: 0.118, TecxMap: 0.04, TecxWork: 0.04, SkyTecx: 0.05, CoreTecx: 0.068, DataTecx: 0.118, AlphaTecx: 0.03, Voltecx: 0.04 }
// The hero's order: TecxMap, Voltecx, VoiceTecx, CoreTecx, then the rest (Niko, 2026-12-02). The Products menu keeps its own order.
const HERO_ORDER = ["tecxmap", "voltecx", "voicetecx", "coretecx", "alphatecx", "tecxwork"]
const HERO_PRODUCTS = HERO_ORDER.map((id) => NAV_PRODUCTS.find((p) => p.id === id)).filter(
  (p): p is (typeof NAV_PRODUCTS)[number] => !!p,
)
// VoiceTecx tells a story that finishes at about 4 s (components/hero-bg/voicetecx.tsx), so its slide stays longer and
// the corrected sentence can be read before the carousel moves on (Niko, 2026-11-29). Voltecx builds and optimizes its
// circuit until about 5 s (components/hero-bg/voltecx.tsx), so it stays longer too (Niko, 2026-11-30).
const SLIDE_MS: Record<string, number> = { voicetecx: 8000, voltecx: 8000 }

// Each background is its own small file. All of them are fetched once the page is idle (below), not the first time a
// product is featured: a page left open across a deploy otherwise asked for an old build's file, which the new deploy
// no longer serves, and the whole page fell to "Something went wrong" (Niko's iPhone, 2026-11-30, swiping to TecxMap).
const LOADERS = [
  () => import("@/components/hero-bg/tecxmap"),
  () => import("@/components/hero-bg/tecxwork"),
  () => import("@/components/hero-bg/voicetecx"),
  () => import("@/components/hero-bg/coretecx"),
  () => import("@/components/hero-bg/alphatecx"),
  () => import("@/components/hero-bg/voltecx"),
]
// A background that still fails to load or render leaves its slide without a picture, never the page without a hero.
class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(error: unknown) {
    console.error("[hero] a background failed:", error)
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}
const IntroBg = dynamic(() => import("@/components/hero-bg/intro"), { ssr: false })
const BACKGROUNDS: Record<string, ComponentType> = {
  tecxmap: dynamic(() => import("@/components/hero-bg/tecxmap"), { ssr: false }),
  coretecx: dynamic(() => import("@/components/hero-bg/coretecx"), { ssr: false }),
  alphatecx: dynamic(() => import("@/components/hero-bg/alphatecx"), { ssr: false }),
  voltecx: dynamic(() => import("@/components/hero-bg/voltecx"), { ssr: false }),
  voicetecx: dynamic(() => import("@/components/hero-bg/voicetecx"), { ssr: false }),
  tecxwork: dynamic(() => import("@/components/hero-bg/tecxwork"), { ssr: false }),
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const update = () => setReduced(mq.matches)
    update()
    mq.addEventListener("change", update)
    return () => mq.removeEventListener("change", update)
  }, [])
  return reduced
}

export function HeroLineup() {
  const { t, language } = useLanguage()
  const lang = language === "zh" ? "zh" : "en"
  const products = HERO_PRODUCTS
  // Slide 0 is the intro ("Frontier AI products" and the five names); slides 1..N are one product each, showing only
  // its name, so the headline never repeats (Niko, 2026-11-29).
  const slides = products.length + 1
  const reduced = usePrefersReducedMotion()

  const [active, setActive] = useState(0)
  const [stopped, setStopped] = useState(false) // a tap, a click or a swipe took over
  const [userPaused, setUserPaused] = useState(false) // the pause button (WCAG 2.2.2)
  const [held, setHeld] = useState(false) // pointer or focus inside the text
  const [hidden, setHidden] = useState(false)
  // AnimationPauser marks the page idle after a minute with no input and pauses every CSS animation; the carousel
  // must stop with it, or it goes on switching to slides whose fade-ins are frozen at their first, invisible frame
  // (Niko's phone, 2026-11-29: blank slides advancing). Any touch, scroll or key resumes both.
  const [idle, setIdle] = useState(false)
  // Off screen (scrolled past), the hero renders nothing that moves: no scene is mounted and the carousel stops, so a
  // phone reading the rest of the page does no hero work at all (Niko, 2026-11-30: the phone got hot).
  const [onScreen, setOnScreen] = useState(true)
  // Only the featured scene is mounted, plus the one fading out for 0.6 s. Every scene animates, and keeping the
  // others mounted at opacity 0 left an iPhone running hundreds of SVG animations at once after one loop, until
  // Safari stopped painting (Niko's phone, 2026-11-29: text and the big x never faded in, the carousel froze).
  const [leaving, setLeaving] = useState<number | null>(null)
  const lastActive = useRef(0)
  // The background follows the featured slide two frames later, so the heavy work of building the next picture
  // (TecxMap's is a thousand shapes) never lands in the same frame as the text moving.
  const [shown, setShown] = useState(0)

  // The text of every slide sits side by side in a native horizontal scroller with snap points, so a sideways swipe
  // is the browser's own scrolling, as smooth and as fast to respond as scrolling the page (Niko, 2026-11-30: the
  // swipe did not feel as robust as vertical scrolling). The featured slide follows the scroll position; the timer,
  // the dots, the arrows and the keys scroll it.
  const trackRef = useRef<HTMLDivElement>(null)
  const target = useRef<number | null>(null) // a scroll we started, until it arrives
  const activeRef = useRef(0)
  activeRef.current = active

  const slideMs = SLIDE_MS[products[active - 1]?.id ?? ""] ?? STEP_MS
  const paused = reduced || stopped || held || hidden || userPaused || idle || !onScreen

  useEffect(() => {
    const onIdle = (e: Event) => setIdle(Boolean((e as CustomEvent<{ idle: boolean }>).detail?.idle))
    window.addEventListener("app:idle", onIdle)
    return () => window.removeEventListener("app:idle", onIdle)
  }, [])

  useEffect(() => {
    const onVis = () => setHidden(document.hidden)
    onVis()
    document.addEventListener("visibilitychange", onVis)
    return () => document.removeEventListener("visibilitychange", onVis)
  }, [])

  const sectionRef = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { threshold: 0 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (paused) return
    const id = window.setTimeout(() => setActive((i) => (i + 1) % slides), slideMs)
    return () => window.clearTimeout(id)
  }, [active, paused, slides, slideMs])

  useEffect(() => {
    let id = requestAnimationFrame(() => {
      id = requestAnimationFrame(() => setShown(active))
    })
    return () => cancelAnimationFrame(id)
  }, [active])

  useEffect(() => {
    if (lastActive.current === shown) return
    const from = lastActive.current
    lastActive.current = shown
    setLeaving(from)
    const id = window.setTimeout(() => setLeaving((l) => (l === from ? null : l)), 650)
    return () => window.clearTimeout(id)
  }, [shown])

  // Scroll the track to the featured slide when something other than a swipe changed it. Wrapping round (the last
  // slide to the intro) jumps and fades in rather than sweeping back across every slide.
  useEffect(() => {
    const el = trackRef.current
    if (!el || !el.clientWidth) return
    if (Math.round(el.scrollLeft / el.clientWidth) === active) return
    const left = active * el.clientWidth
    const wrap = Math.abs(el.scrollLeft - left) > el.clientWidth * 1.5
    target.current = left
    if (wrap || reduced) {
      el.scrollTo({ left, behavior: "instant" as ScrollBehavior })
      target.current = null
      if (!reduced) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 350, easing: "ease-out" })
    } else {
      el.scrollTo({ left, behavior: "smooth" })
    }
  }, [active, reduced])

  // The scroll position decides the featured slide: halfway to the next one, it becomes the featured one. While a
  // scroll we started is on its way, the slides it passes are not featured (no picture flashes by).
  const onScroll = () => {
    const el = trackRef.current
    if (!el || !el.clientWidth) return
    if (target.current !== null) {
      if (Math.abs(el.scrollLeft - target.current) > 2) return
      target.current = null
    }
    const i = Math.min(slides - 1, Math.max(0, Math.round(el.scrollLeft / el.clientWidth)))
    if (i === activeRef.current) return
    setActive(i)
    setStopped(true) // the visitor swiped to another slide: the carousel stops moving by itself
  }
  // A finger, a trackpad or a wheel on the track takes over from a scroll we started.
  const takeOver = () => {
    target.current = null
  }

  // Keep the featured slide in place when the window changes size.
  useEffect(() => {
    const onResize = () => {
      const el = trackRef.current
      if (el) el.scrollTo({ left: activeRef.current * el.clientWidth, behavior: "instant" as ScrollBehavior })
    }
    window.addEventListener("resize", onResize)
    return () => window.removeEventListener("resize", onResize)
  }, [])

  const feature = useCallback((i: number) => setActive(i), [])
  const step = useCallback(
    (dir: 1 | -1) => setActive((i) => (i + dir + slides) % slides),
    [slides],
  )
  useEffect(() => {
    const load = () => LOADERS.forEach((f) => f().catch(() => {}))
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(load, { timeout: 3000 })
      return () => window.cancelIdleCallback(id)
    }
    const id = window.setTimeout(load, 1500)
    return () => window.clearTimeout(id)
  }, [])

  // Left and right arrow keys step through the slides like the edge arrows (Niko, 2026-11-30), while the hero is on
  // screen and the keys are not meant for a field, a menu or a modified shortcut.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
      const el = document.activeElement as HTMLElement | null
      if (el && (el.isContentEditable || el.closest("input, textarea, select, [role=menu], [role=listbox], [role=slider], [role=tablist], [role=dialog]"))) return
      const box = sectionRef.current?.getBoundingClientRect()
      if (!box || box.bottom < window.innerHeight * 0.3 || box.top > window.innerHeight * 0.7) return
      e.preventDefault()
      step(e.key === "ArrowRight" ? 1 : -1)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [step])

  // The button is the product's own main action from its page (lib/product-specs.ts), so it also says where the
  // product stands: Open the map (live), Download the beta, Talk about a pilot, Contact us.
  const action = (id: string, href: string) => {
    const c = PRODUCT_SPECS.find((p) => p.id === id)?.ctas.find((x) => x.primary)
    if (!c) return { label: t("ph_read_more"), href }
    // SkyTecx: the home slide opens the product page first; the download button is on that page and in its top bar
    // (Niko, 2026-12-22).
    if (id === "voicetecx") return { label: t("ph_read_more"), href }
    // A file download (VoiceTecx's .dmg) is useless on a phone, so the button says Download now and opens the
    // product page, where Mac and Windows each have their own button (Niko, 2026-12-06).
    if (/\.(dmg|zip|exe|msi)(\?|$)/i.test(c.href)) return { label: t("hero_download_now"), href }
    return { label: c.label[lang], href: c.href }
  }

  // One slide's text: the intro's headline, or a product's name and line, and its one button.
  const pane = (i: number) => {
    const p = products[i - 1]
    const a = p ? action(p.id, p.href) : { label: t("hero_intro_cta"), href: "#" }
    const external = !/^[/#]/.test(a.href)
    return (
      <div
        className="hero-text relative isolate before:absolute before:-z-10 before:-inset-x-8 before:-inset-y-6 md:before:-inset-x-16 md:before:-inset-y-12 before:rounded-[56px] before:bg-[rgb(var(--hero-bg)/0.9)] before:blur-2xl before:content-['']"
        onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
        onPointerLeave={(e) => e.pointerType === "mouse" && setHeld(false)}
        onFocus={(e) => (e.target as HTMLElement).matches(":focus-visible") && setHeld(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) setHeld(false)
        }}
      >
        {p ? (
          <div className="max-w-md">
            <a
              href={p.href}
              {...(p.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="block rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-[#8c52ff]"
            >
              <span className="flex items-center gap-3">
                <ProductWordmark
                  name={p.name as ProductName}
                  className="block w-auto h-10 md:h-14"
                  markClassName="text-[#8c52ff] [filter:drop-shadow(0_0_8px_rgba(140,82,255,0.9))]"
                />
              </span>
              <span
                className="mt-2 block text-sm md:text-base text-[rgb(var(--hero-fg)/0.75)] [--wm-h:2.5rem] md:[--wm-h:3.5rem]"
                // starts under the logo's first letter, not under the drawing's margin (Niko, 2026-11-30)
                style={{ paddingLeft: `calc(${WORDMARK_INSET[p.name] ?? 0} * var(--wm-h))` }}
              >
                {t(p.sub)}
              </span>
            </a>
          </div>
        ) : (
          // the page's one h1
          <h1 className="font-accent font-bold text-[2rem] md:text-7xl tracking-tight leading-[1.1] whitespace-nowrap" suppressHydrationWarning>
            {t("ph_hero_title")}
          </h1>
        )}
        <div className="mt-6 md:mt-8 flex flex-wrap items-center gap-2.5 md:gap-3 w-max max-w-[calc(100vw-2.5rem)]">
          <a
            href={a.href}
            // the intro's "Explore" shows the first product (the Products section below is off, Niko 2026-11-30)
            onClick={!p ? (e) => { e.preventDefault(); feature(1) } : undefined}
            {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="inline-flex items-center gap-2 rounded-full bg-[#8c52ff] hover:bg-[#7a42ee] px-6 py-3 text-base font-semibold text-white whitespace-nowrap transition-colors [text-shadow:none] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            {a.label}
            <span aria-hidden="true">{!p ? "→" : external ? "↗" : "→"}</span>
          </a>
          {/* One button per slide. A second "Contact us" beside it repeated on every slide and shifted as the main
              button's width changed; it was dropped (Niko, 2026-11-30). Contact stays at the bottom of the page. */}
        </div>
      </div>
    )
  }

  return (
    <section
      ref={sectionRef}
      className={`${userPaused || !onScreen ? "hero-paused " : ""}relative isolate overflow-hidden bg-[rgb(var(--hero-bg))] text-[rgb(var(--hero-fg))] min-h-[calc(100svh-4rem)] md:min-h-[600px] md:h-[calc(100svh-4rem)] md:max-h-[880px]`}>
      {/* backgrounds, cross-fading; on desktop the picture sits on the right, the text in the lower left */}
      {/* On phones the scenes fill the top of the frame and fade out before the text (the TecxMap island runs a little
          under it). On wider screens every scene fills the whole frame, its main subject on the right; what runs
          under the text on the left is quiet and sits behind the scrim (Niko, 2026-11-29). Off screen, none is
          mounted. */}
      <div
        className="absolute inset-0 -z-10"
        aria-hidden="true"
      >
        {onScreen && products.map((p, i) => {
          const Bg = BACKGROUNDS[p.id]
          const on = i + 1 === shown
          if (!Bg || (!on && i + 1 !== leaving)) return null
          return (
            <div
              key={p.id}
              className={`${on ? "hero-scene-in" : "hero-scene-out"} absolute inset-x-0 top-0 ${p.id === "tecxmap" ? "h-[84%]" : "h-[66%]"} md:h-full [mask-image:linear-gradient(to_bottom,black_70%,transparent)] md:[mask-image:none]`}
            >
              <SceneBoundary>
                <Bg />
              </SceneBoundary>
            </div>
          )
        })}
      </div>
      {/* the intro slide's picture: the x lattice over a soft purple glow */}
      <div
        className="hero-intro-glow absolute inset-0 -z-10 transition-opacity duration-[600ms] ease-out"
        style={{ opacity: shown === 0 ? 1 : 0 }}
        aria-hidden="true"
      >
        <div className="absolute inset-x-0 top-0 h-[66%] md:h-full [mask-image:linear-gradient(to_bottom,black_70%,transparent)] md:[mask-image:none]">
          {onScreen && (shown === 0 || leaving === 0) && (
            <div className={`${shown === 0 ? "hero-scene-in" : "hero-scene-out"} absolute inset-0`}>
              <IntroBg />
            </div>
          )}
        </div>
      </div>
      {/* keep the text readable: a soft shadow only behind the text in the lower left */}
      <div
        className="hero-scrim absolute inset-0 -z-10"
        aria-hidden="true"
      />

      {/* The slides' text, side by side in the browser's own horizontal scroller (snap points, no scroll bar). Only the
          featured slide can be focused or read by a screen reader; the others are inert. */}
      <div
        ref={trackRef}
        onScroll={onScroll}
        onTouchStart={takeOver}
        onWheel={(e) => Math.abs(e.deltaX) > Math.abs(e.deltaY) && takeOver()}
        className="absolute inset-0 flex overflow-x-auto overflow-y-hidden snap-x snap-mandatory overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {Array.from({ length: slides }, (_, i) => (
          <div key={i} inert={i !== active} className="h-full w-full shrink-0 snap-start [scroll-snap-stop:always]">
            <div className="container h-full px-5 md:px-8 max-w-7xl pt-8 pb-12 md:pt-10 md:pb-14 flex flex-col justify-end items-start text-left">
              {pane(i)}
            </div>
          </div>
        ))}
      </div>

          {/* One dot per slide (the intro, then each product): shows where the carousel is, and picks a slide. A soft patch
              of the background colour sits behind them, like the one behind the text, so no scene line runs through
              them (Niko, 2026-11-30). They sit in the lower right (Niko, 2026-11-30), out of the text's way: on wider
              screens level with the button, on phones just under it, in the bottom margin, since a phone's row is too
              narrow for both. */}
          <div
            className="absolute z-10 right-5 bottom-3 md:right-[max(2rem,calc((100%-80rem)/2+2rem))] md:bottom-[66px] flex items-center gap-2 isolate before:absolute before:-z-10 before:-inset-x-5 before:-inset-y-4 before:rounded-full before:bg-[rgb(var(--hero-bg)/0.92)] before:blur-xl before:content-['']"
            role="group"
            aria-label={t("products")}
            onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
            onPointerLeave={(e) => e.pointerType === "mouse" && setHeld(false)}
          >
            {[{ id: "intro", name: t("ph_hero_title") }, ...products].map((p, i) => {
              const on = i === active
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-label={p.name}
                  aria-pressed={on}
                  onClick={() => {
                    feature(i)
                    setStopped(true)
                  }}
                  onPointerEnter={(e) => e.pointerType === "mouse" && feature(i)}
                  className={`relative h-1.5 rounded-full overflow-hidden transition-all duration-300 outline-none focus-visible:ring-2 focus-visible:ring-[#8c52ff] ${
                    on ? "w-10 bg-[rgb(var(--hero-fg)/0.2)]" : "w-1.5 bg-[rgb(var(--hero-fg)/0.35)] hover:bg-[rgb(var(--hero-fg)/0.6)]"
                  }`}
                >
                  {on && (
                    <span
                      key={active}
                      className={`absolute inset-0 origin-left bg-[#8c52ff] ${paused ? "" : "hero-progress"}`}
                      style={{ ["--hero-ms" as string]: `${slideMs}ms` }}
                    />
                  )}
                  {/* a bigger, invisible tap target */}
                  <span className="absolute -inset-3" aria-hidden="true" />
                </button>
              )
            })}
            {!reduced && (
              <button
                type="button"
                onClick={() => setUserPaused((v) => !v)}
                aria-label={userPaused ? t("hero_play") : t("hero_pause")}
                className="ml-2 grid h-7 w-7 place-items-center rounded-full border border-[rgb(var(--hero-fg)/0.25)] text-[rgb(var(--hero-fg)/0.8)] hover:border-[rgb(var(--hero-fg)/0.6)] outline-none focus-visible:ring-2 focus-visible:ring-[#8c52ff] [text-shadow:none]"
              >
                {userPaused ? (
                  <svg viewBox="0 0 12 12" className="h-3 w-3" aria-hidden="true"><path d="M3 1.5v9l7.5-4.5z" fill="currentColor" /></svg>
                ) : (
                  <svg viewBox="0 0 12 12" className="h-3 w-3" aria-hidden="true"><path d="M2.5 1.5h2.5v9H2.5zM7 1.5h2.5v9H7z" fill="currentColor" /></svg>
                )}
              </button>
            )}
          </div>
      {/* Previous and next on the left and right edges, desktop only (phones swipe); minimal until hovered (Niko,
          2026-11-30). */}
        <button
          type="button"
          onClick={() => step(-1)}
          aria-label={t("hero_prev")}
          className="group absolute left-3 lg:left-5 top-1/2 z-10 -translate-y-1/2 hidden md:grid h-11 w-11 place-items-center rounded-full text-[rgb(var(--hero-fg)/0.45)] hover:text-[rgb(var(--hero-fg)/0.9)] hover:bg-[rgb(var(--hero-bg)/0.8)] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[#8c52ff]"
        >
          <svg viewBox="0 0 16 16" className="h-5 w-5" aria-hidden="true"><path d="M10 3L5 8l5 5" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
        <button
          type="button"
          onClick={() => step(1)}
          aria-label={t("hero_next")}
          className="group absolute right-3 lg:right-5 top-1/2 z-10 -translate-y-1/2 hidden md:grid h-11 w-11 place-items-center rounded-full text-[rgb(var(--hero-fg)/0.45)] hover:text-[rgb(var(--hero-fg)/0.9)] hover:bg-[rgb(var(--hero-bg)/0.8)] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[#8c52ff]"
        >
          <svg viewBox="0 0 16 16" className="h-5 w-5" aria-hidden="true"><path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
    </section>
  )
}
