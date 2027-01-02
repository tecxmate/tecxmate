"use client"

import { useEffect, useRef, useState } from "react"
import { Pause, Play } from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { ProductWordmark } from "@/components/brand/product-wordmark"
import { ProductStoryPage, SpecsTable, StoryChapter, StoryList } from "@/components/product-story-page"
import { ExternalIcon, pageButton } from "@/components/ui/page-button"
import { localPath } from "@/lib/local-path"
import type { Bi, ProductSpec } from "@/lib/product-specs"

/**
 * The RoboTecx page (Niko, 2026-12-28): the real system on screen, in the VoiceTecx layout. Every film was recorded on
 * robo.tecxmate.com and shows the whole job; the words and the numbers come from that site. Its test results stay there
 * (Niko, 2026-12-28). The specifications, the steps and the status are in content/products/robotecx.json.
 */
const DIR = "/products/robotecx/"

/** On a phone only one film plays at a time; on wider screens the two in a row play together. */
let stopPlaying: (() => void) | null = null

/**
 * A recording, silent. It plays when it reaches the middle of the screen, until it is out of sight or the next one
 * starts. The file is fetched whole and then played, because Safari needs range requests from a file's address and the
 * site's host does not promise them. With reduced motion it waits for a press.
 */
function Film({ id, label, zh }: { id: string; label: string; zh: boolean }) {
  const ref = useRef<HTMLVideoElement>(null)
  const held = useRef(false) // the visitor pressed pause, or asked for less motion
  const [playing, setPlaying] = useState(false)
  const start = useRef<() => void>(() => {})

  useEffect(() => {
    const v = ref.current
    if (!v) return
    let url = ""
    let gone = false
    let wanted = false
    let loading: Promise<void> | null = null
    held.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const load = () =>
      (loading ??= fetch(`${DIR}${id}.mp4`)
        .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(String(r.status)))))
        .then((b) => {
          if (gone) return
          url = URL.createObjectURL(b)
          v.src = url
        })
        .catch(() => { loading = null }))
    const stop = () => { wanted = false; v.pause(); if (stopPlaying === stop) stopPlaying = null }
    const phone = window.matchMedia("(max-width: 767px)")
    start.current = async () => {
      wanted = true
      if (phone.matches && stopPlaying !== stop) stopPlaying?.()
      stopPlaying = stop
      await load()
      if (wanted && !gone && (!phone.matches || stopPlaying === stop)) v.play().catch(() => {})
    }
    const middle = new IntersectionObserver(([e]) => { if (e.isIntersecting && !held.current) start.current() }, { rootMargin: "-40% 0px -40% 0px" })
    const sight = new IntersectionObserver(([e]) => { if (!e.isIntersecting) stop() })
    middle.observe(v)
    sight.observe(v)
    return () => { gone = true; middle.disconnect(); sight.disconnect(); stop(); if (url) URL.revokeObjectURL(url) }
  }, [id])

  const press = () => {
    held.current = playing
    if (playing) ref.current?.pause()
    else start.current()
  }
  const text = playing ? (zh ? "暫停影片" : "Pause the video") : zh ? "播放影片" : "Play the video"
  return (
    <div className="relative aspect-[16/10] bg-muted">
      <video
        ref={ref}
        poster={`${DIR}${id}.jpg`}
        aria-label={label}
        muted
        loop
        playsInline
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        className="block h-full w-full object-cover"
      />
      <button
        type="button"
        onClick={press}
        aria-label={`${text}: ${label}`}
        className="absolute bottom-0 right-0 grid h-11 w-11 place-items-center"
      >
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-black/60 text-white">
          {playing ? <Pause className="h-4 w-4 fill-current" aria-hidden="true" /> : <Play className="h-4 w-4 fill-current" aria-hidden="true" />}
        </span>
      </button>
    </div>
  )
}

type Robot = { id: string; name: Bi; text: Bi; ask: Bi; speed?: number; still?: boolean }
const ROBOTS: Robot[] = [
  { id: "zhanzhan", speed: 4, name: { en: "Zhanzhan", zh: "展展" }, ask: { en: "Bring me the orange", zh: "拿橘子給我" }, text: { en: "Finds the orange, picks it up and holds it out to you.", zh: "找到橘子、拿起來，再遞到您面前。" } },
  { id: "toto", speed: 2, name: { en: "Toto", zh: "托托" }, ask: { en: "Take tea to Grandma", zh: "端茶給奶奶" }, text: { en: "Takes the cup on its tray, carries it to the kitchen and asks Grandma whether she has it.", zh: "用托盤接過杯子、端到廚房，再向奶奶確認她拿好了。" } },
  { id: "duo", speed: 4, name: { en: "Duo", zh: "多多" }, ask: { en: "Carry the tray to the dining table", zh: "把托盤端到餐桌" }, text: { en: "Lifts a tray of cups with both hands and sets it on the dining table.", zh: "用兩隻手端起放了杯子的托盤，放到餐桌上。" } },
  { id: "duck", still: true, name: { en: "The duck", zh: "小鴨" }, ask: { en: "Kick a goal", zh: "射門" }, text: { en: "Walks on two legs and kicks a ball at a goal.", zh: "用兩隻腳走路，還會射門。" } },
]

const LESSONS: { file: string; name: Bi; text: Bi; alt: Bi }[] = [
  { file: "ramp.webp", name: { en: "Friction", zh: "摩擦力" }, text: { en: "Raise the board and find the angle at which the box begins to slide.", zh: "慢慢抬高木板，找出箱子開始往下滑的角度。" }, alt: { en: "A board is raised slowly until the box on it begins to slide", zh: "一塊木板慢慢抬高，上面的箱子開始往下滑" } },
  { file: "torque.jpg", name: { en: "Torque", zh: "力矩" }, text: { en: "Move a weight along the arm and see what the motor needs to hold it.", zh: "移動手臂上的重物，看看馬達需要多大的力矩。" }, alt: { en: "A motor holds an arm with a weight on it", zh: "馬達撐著一隻掛著重物的手臂" } },
  { file: "arm.jpg", name: { en: "Build an arm", zh: "組一隻手臂" }, text: { en: "Choose the motor and the gears so that the arm can lift its load.", zh: "選擇馬達和齒輪，讓手臂抬得起重物。" }, alt: { en: "One joint of a robot arm on a desk, with its motor and gears", zh: "桌上的一節機器手臂，上面有馬達和齒輪" } },
]

export function RoboTecxStory({ spec }: { spec: ProductSpec }) {
  const { language } = useLanguage()
  const zh = language === "zh"
  const l = zh ? "zh" : "en"
  const tx = (v: Bi) => v[l]
  const [general, steps, status] = spec.groups
  const site = zh ? "https://robo.tecxmate.com/" : "https://robo.tecxmate.com/en/"
  const ctas = (
    <div className="flex flex-wrap justify-center gap-2.5">
      <a href={site} target="_blank" rel="noopener noreferrer" className={pageButton(true)}>{tx(spec.ctas[0].label)}<ExternalIcon /></a>
      {spec.ctas[1] && <a href={localPath(spec.ctas[1].href, language)} className={pageButton(false)}>{tx(spec.ctas[1].label)}</a>}
    </div>
  )
  return (
    <ProductStoryPage
      spec={{ ...spec, groups: [] }}
      hero={{
        full: (
          <section className="pt-10 pb-20 md:pt-14 md:pb-28">
            <div className="container px-4 md:px-6 max-w-6xl text-center">
              <h1 className="text-foreground">
                <ProductWordmark name={spec.name} className="mx-auto block h-8 w-auto md:h-10" />
                <span className="sr-only">{`${spec.name}: `}</span>
                <span className="mt-3 block text-4xl md:text-7xl font-semibold tracking-tight [text-wrap:balance]">{tx(spec.tagline ?? spec.sub)}</span>
              </h1>
              <div className="mt-6 md:mt-8">{ctas}</div>
              <p className="mt-4 text-sm text-muted-foreground">{zh ? "研究用的模擬，不需要安裝程式或帳號。" : "A research simulation. Nothing to install, no account."}</p>
              <div className="mx-auto mt-10 max-w-4xl rounded-t-xl md:rounded-t-2xl bg-[#17161c] p-1.5 pb-2 md:p-3">
                <Film id="lok" zh={zh} label={zh ? "樂克把紅筆放進筆筒" : "Lok puts the red pen in the cup"} />
              </div>
              <div className="mx-auto h-2 md:h-4 max-w-5xl rounded-b-xl bg-[#d4d3da] dark:bg-[#4a4953]" aria-hidden="true" />
              <p className="mx-auto mt-5 max-w-2xl text-sm text-muted-foreground [text-wrap:balance]">
                {zh ? "桌上的小手臂樂克拿起紅筆，放進筆筒。畫面錄自 robo.tecxmate.com，原速播放。" : "Lok, a small desk arm, picks up the red pen and puts it in the cup. Recorded on robo.tecxmate.com at normal speed."}
              </p>
            </div>
          </section>
        ),
      }}
      chapters={
        <>
          <StoryChapter
            id="robots" tone="muted"
            title={zh ? "告訴機器人要做什麼" : "Tell a robot what to do"}
            lead={zh ? "您輸入一句要求，機器人會說出它的理解，然後動手去做。" : "You type a request. The robot says what it understood, then does it."}
          >
            <div className="grid grid-cols-1 gap-x-6 gap-y-12 md:grid-cols-2">
              {ROBOTS.map((r) => (
                <figure key={r.id} className="min-w-0">
                  {r.still
                    ? <img src={`${DIR}${r.id}.jpg`} alt={zh ? "白色的雙足小鴨機器人站在球後方" : "A white robot duck on two legs stands behind a ball"} width={1200} height={675} loading="lazy" className="block aspect-[16/10] w-full object-cover" />
                    : <Film id={r.id} zh={zh} label={`${tx(r.name)}, ${tx(r.ask)}`} />}
                  <figcaption className="mt-4">
                    <h3 className="text-xl font-semibold text-foreground">{tx(r.name)}</h3>
                    <p className="mt-1 text-base text-muted-foreground">{tx(r.text)}</p>
                    <p className="mt-1 text-base font-medium text-primary">
                      {zh ? `「${r.ask.zh}」` : `“${r.ask.en}”`}
                      {r.speed && <span className="ml-3 text-sm font-normal text-muted-foreground">{zh ? `${r.speed} 倍速` : `${r.speed}× speed`}</span>}
                    </p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </StoryChapter>

          <StoryChapter
            id="how"
            title={tx(steps.title)}
            lead={zh ? "五台機器人使用同一套安全檢查。大腦只負責挑選技能，安全檢查決定機器人能不能動。" : "All five robots use the same safety gate. The mind only chooses a skill, and the gate decides whether the robot may move."}
          >
            <ol className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {steps.rows.map(([k, v]) => {
                const gate = k.en === "Safety gate"
                return (
                  <li key={k.en} className={`p-6 md:p-8 ${gate ? "bg-primary text-white" : "bg-panel text-foreground"}`}>
                    <h3 className="text-xl font-semibold">{tx(k)}</h3>
                    <p className={`mt-2 text-base ${gate ? "text-white" : "text-muted-foreground"}`}>{tx(v)}</p>
                  </li>
                )
              })}
            </ol>
          </StoryChapter>

          <StoryChapter
            id="lessons" tone="muted"
            title={zh ? "每一課都從一個實驗開始" : "Every lesson begins with an experiment"}
            lead={zh ? "您動手做實驗、觀察結果，再學習背後的物理定律。目前有 25 課。" : "You do the experiment, see the result, and learn the law of physics behind it. 25 lessons are ready."}
          >
            <div className="grid grid-cols-1 gap-x-6 gap-y-10 md:grid-cols-3">
              {LESSONS.map((x) => (
                <figure key={x.file} className="min-w-0">
                  <img src={`${DIR}${x.file}`} alt={tx(x.alt)} width={1200} height={675} loading="lazy" className="block aspect-video w-full object-cover" />
                  <figcaption className="mt-4">
                    <h3 className="text-xl font-semibold text-foreground">{tx(x.name)}</h3>
                    <p className="mt-1 text-base text-muted-foreground">{tx(x.text)}</p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </StoryChapter>

          <StoryChapter
            id="workbench"
            title={zh ? "自己寫控制程式" : "Write the control program yourself"}
            lead={zh ? "在工作台上，您可以用 Python 控制四台小機器，也可以讓機器自己學會控制的方法，並用圖表查看結果。" : "At the Workbench you control four small machines in Python, or let a machine learn to control itself. Graphs show what happened."}
          >
            <img src={`${DIR}workbench-${l}.jpg`} alt={zh ? "工作台：推車上立著一根桿子，旁邊是工具和圖表" : "The Workbench: a pole on a cart, with tools and a graph beside it"} width={1200} height={675} loading="lazy" className="mx-auto block aspect-video w-full max-w-5xl" />
          </StoryChapter>

          <StoryChapter id="specs" tone="muted" title={zh ? "規格" : "Specifications"}>
            <div className="mx-auto max-w-4xl bg-panel p-6 md:p-12"><SpecsTable group={general} tx={tx} /></div>
          </StoryChapter>
          {status && <StoryList id="status" title={tx(status.title)} rows={status.rows.map(([k, v]) => [tx(k), tx(v)])} />}
        </>
      }
      closing={{ ctas }}
    />
  )
}
