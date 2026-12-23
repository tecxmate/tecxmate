"use client"

import { useEffect, useRef, useState } from "react"
import Link from "@/components/local-link"
import { ArrowLeft, ArrowRight, Download, List } from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { formatPostDate } from "@/components/post-card"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import type { LearnLink, LearnTrack, Lesson } from "@/lib/learn-lesson"

const WORDS = {
  en: {
    title: "TECXMATE Learn", intro: "Free recipes for doing real work with AI, step by step, with the exact prompt to copy.",
    menu: "All lessons", close: "Close", draft: "Draft", who: "For", needs: "You need", steps: "Steps", prompt: "The prompt", tryIt: "Try it",
    result: "A good result", mistake: "Common mistake", sample: "Download the sample file", basics: "Basics this recipe uses",
    sources: "Sources", checked: (d: string) => `Checked on ${d}`, copy: "Copy", copied: "Copied", previous: "Previous", next: "Next",
  },
  zh: {
    title: "TECXMATE 學習", intro: "用 AI 完成真實工作的免費食譜，一步一步做，附上可以直接複製的提示詞。",
    menu: "所有課程", close: "關閉", draft: "草稿", who: "適合對象", needs: "事前準備", steps: "步驟", prompt: "提示詞", tryIt: "動手試試",
    result: "好的成果", mistake: "常見錯誤", sample: "下載範例檔案", basics: "這份食譜用到的基本功",
    sources: "資料來源", checked: (d: string) => `內容查證日期：${d}`, copy: "複製", copied: "已複製", previous: "上一課", next: "下一課",
  },
}

function useWords() {
  const { language } = useLanguage()
  return { lang: language, w: WORDS[language] }
}

const PROSE =
  "prose max-w-none dark:prose-invert text-[17px] leading-[1.65] prose-p:text-[17px] prose-p:leading-[1.65] prose-li:leading-[1.65] prose-p:text-foreground/80 prose-li:text-foreground/80 " +
  "prose-headings:font-semibold prose-headings:tracking-tight prose-headings:text-foreground prose-h2:text-xl md:prose-h2:text-2xl prose-h2:mt-10 prose-h2:mb-3 prose-h3:text-lg prose-h3:mt-8 prose-h3:mb-2 " +
  "prose-strong:text-foreground prose-a:text-primary prose-a:no-underline hover:prose-a:underline prose-code:before:content-none prose-code:after:content-none prose-code:rounded prose-code:bg-muted prose-code:px-1 prose-code:py-0.5 prose-code:font-normal prose-code:text-foreground " +
  // a wide table scrolls inside the page
  "[&_table]:block [&_table]:overflow-x-auto [&_table]:text-[15px] [&_th]:whitespace-nowrap [&_th]:text-foreground [&_td]:text-foreground/80 " +
  "[&_pre]:relative [&_pre]:my-5 [&_pre]:whitespace-pre-wrap [&_pre]:break-words [&_pre]:border [&_pre]:border-border [&_pre]:bg-muted [&_pre]:p-4 [&_pre]:pt-12 [&_pre]:text-[15px] [&_pre]:leading-relaxed [&_pre]:text-foreground [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code:not([class])]:font-sans"

/** Lesson text. Every code block gets a Copy button, since prompts are written in code blocks. */
function Text({ html }: { html: string }) {
  const { w } = useWords()
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const buttons = [...(box.current?.querySelectorAll("pre") ?? [])].map((block) => {
      const button = document.createElement("button")
      button.type = "button"
      button.textContent = w.copy
      button.className = "absolute right-2 top-2 h-8 rounded-full border border-border bg-background px-3 font-sans text-xs font-medium text-foreground hover:border-primary hover:text-primary"
      button.onclick = async () => {
        try {
          await navigator.clipboard.writeText((block.querySelector("code")?.textContent ?? "").trimEnd())
          button.textContent = w.copied
          setTimeout(() => (button.textContent = w.copy), 2000)
        } catch {
          // no clipboard access: select the text, so a long press or Ctrl+C copies it
          getSelection()?.selectAllChildren(block.querySelector("code") ?? block)
        }
      }
      block.append(button)
      return button
    })
    return () => buttons.forEach((button) => button.remove())
  }, [html, w])

  return <div ref={box} className={PROSE} dangerouslySetInnerHTML={{ __html: html }} />
}

function Menu({ tracks, current, onPick }: { tracks: LearnTrack[]; current?: string; onPick?: () => void }) {
  const { lang, w } = useWords()
  const nav = useRef<HTMLElement>(null)
  // a long menu opens with the current page in view; only the menu scrolls, never the page
  useEffect(() => {
    const box = nav.current?.parentElement
    const item = nav.current?.querySelector<HTMLElement>("[aria-current]")
    if (box && item) box.scrollTop += item.getBoundingClientRect().top - box.getBoundingClientRect().top - box.clientHeight / 2
  }, [current])
  return (
    <nav ref={nav} aria-label={w.menu} className="space-y-7">
      {tracks.map((track) => (
        <div key={track.id}>
          <p className="mb-1.5 px-3 text-sm font-semibold text-foreground">{track.title[lang]}</p>
          <ul>
            {track.lessons.map((lesson) => (
              <li key={lesson.slug}>
                <Link
                  href={`/learn/${lesson.slug}`}
                  onClick={onPick}
                  aria-current={lesson.slug === current ? "page" : undefined}
                  className={`block border-l-2 px-3 py-2 text-sm leading-snug max-lg:py-3 ${
                    lesson.slug === current
                      ? "border-primary bg-primary/10 font-medium text-primary"
                      : "border-border text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {lesson.title[lang]}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  )
}

/** The menu on the left with the page beside it; on phones and tablets the menu opens from a button. */
export function LearnFrame({ tracks, current, children }: { tracks: LearnTrack[]; current?: string; children: React.ReactNode }) {
  const { w } = useWords()
  const [open, setOpen] = useState(false)
  return (
    <div className="container max-w-7xl px-4 md:px-6">
      <div className="lg:grid lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-14">
        <aside className="hidden lg:block">
          <div className="sticky top-16 max-h-[calc(100vh-4rem)] overflow-y-auto overscroll-contain py-10">
            <Menu tracks={tracks} current={current} />
          </div>
        </aside>
        <div className="sticky top-16 z-30 -mx-4 border-b border-border bg-background px-4 py-2 md:-mx-6 md:px-6 lg:hidden">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger className="inline-flex h-10 items-center gap-2 text-sm font-medium text-foreground">
              <List className="h-4 w-4" aria-hidden="true" />
              {w.menu}
            </SheetTrigger>
            <SheetContent side="left" aria-describedby={undefined} className="w-[85vw] max-w-sm overflow-y-auto">
              <SheetTitle className="mb-6 px-3 text-lg">{w.title}</SheetTitle>
              <Menu tracks={tracks} current={current} onPick={() => setOpen(false)} />
            </SheetContent>
          </Sheet>
        </div>
        <main className="min-w-0 py-8 md:py-10">{children}</main>
      </div>
    </div>
  )
}

function DraftMark() {
  const { w } = useWords()
  return <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">{w.draft}</span>
}

export function LearnOverview({ tracks }: { tracks: LearnTrack[] }) {
  const { lang, w } = useWords()
  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-bold tracking-tight md:text-4xl">{w.title}</h1>
      <p className="mt-3 text-lg text-muted-foreground">{w.intro}</p>
      {tracks.map((track) => (
        <section key={track.id} id={track.id} className="mt-12 scroll-mt-32">
          <h2 className="text-2xl font-semibold tracking-tight">{track.title[lang]}</h2>
          <p className="mt-1 text-muted-foreground">{track.audience[lang]}</p>
          <ul className="mt-5 border-t border-border">
            {track.lessons.map((lesson) => (
              <li key={lesson.slug} className="border-b border-border">
                <Link href={`/learn/${lesson.slug}`} className="group block py-4 active:opacity-60">
                  <span className="flex items-center gap-2.5">
                    <span className="font-semibold underline-offset-4 group-hover:underline">{lesson.title[lang]}</span>
                    {lesson.draft && <DraftMark />}
                  </span>
                  <span className="mt-1 block text-[15px] leading-relaxed text-muted-foreground">{lesson.summary[lang]}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

function Part({ title, html }: { title: string; html: string }) {
  if (!html) return null
  // headings inside a part are one step smaller than the part's own
  return (
    <section className="mt-10 [&_.prose_h2]:!mt-7 [&_.prose_h2]:!text-lg">
      <h2 className="mb-3 text-xl font-semibold tracking-tight md:text-2xl">{title}</h2>
      <Text html={html} />
    </section>
  )
}

export function LearnLesson({ lesson, basics, previous, next }: { lesson: Lesson; basics: LearnLink[]; previous: LearnLink | null; next: LearnLink | null }) {
  const { lang, w } = useWords()
  const text = lesson.text[lang]
  return (
    <article className="max-w-[720px]" lang={lang === "zh" ? "zh-Hant" : "en"}>
      <h1 className="text-3xl font-bold tracking-tight md:text-4xl">{text.title}</h1>
      {(lesson.checkedOn || lesson.draft) && (
        <p className="mt-3 flex items-center gap-2.5 text-sm text-muted-foreground">
          {lesson.draft && <DraftMark />}
          {lesson.checkedOn && w.checked(formatPostDate(lesson.checkedOn, lang))}
        </p>
      )}
      {(text.who || text.needs) && (
        <dl className="mt-6 grid gap-x-8 gap-y-4 border-y border-border py-5 sm:grid-cols-[7rem_1fr]">
          {text.who && (
            <>
              <dt className="font-semibold">{w.who}</dt>
              <dd className="text-foreground/80">{text.who}</dd>
            </>
          )}
          {text.needs && (
            <>
              <dt className="font-semibold">{w.needs}</dt>
              <dd className="[&_li]:!my-0.5 [&_ul]:!my-0 [&_p]:!my-0"><Text html={text.needs} /></dd>
            </>
          )}
        </dl>
      )}
      {lesson.recipe ? (
        <Part title={w.steps} html={text.body} />
      ) : (
        <div className="mt-6"><Text html={text.body} /></div>
      )}
      {lesson.sample && (
        <a href={lesson.sample} download className="mt-6 inline-flex h-11 items-center gap-2 rounded-full border border-border px-5 text-sm font-medium hover:border-primary hover:text-primary">
          <Download className="h-4 w-4" aria-hidden="true" />
          {w.sample}
        </a>
      )}
      <Part title={lesson.recipe ? w.prompt : w.tryIt} html={text.tryIt} />
      <Part title={w.result} html={text.result} />
      <Part title={w.mistake} html={text.mistake} />
      {basics.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-3 text-xl font-semibold tracking-tight md:text-2xl">{w.basics}</h2>
          <ul className="border-t border-border">
            {basics.map((b) => (
              <li key={b.slug} className="border-b border-border">
                <Link href={`/learn/${b.slug}`} className="block py-3 font-medium text-primary underline-offset-4 hover:underline">{b.title[lang]}</Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      {lesson.sources.length > 0 && (
        <details className="mt-10 text-sm text-muted-foreground">
          <summary className="cursor-pointer py-2 font-medium text-foreground">{w.sources}</summary>
          <ul className="mt-2 space-y-2">
            {lesson.sources.map((s) => (
              <li key={s.url} className="break-words">
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-primary underline-offset-4 hover:underline">{s.url.replace(/^https:\/\//, "")}</a>
              </li>
            ))}
          </ul>
        </details>
      )}
      {(previous || next) && (
        <div className="mt-12 grid gap-4 border-t border-border pt-6 sm:grid-cols-2">
          {previous ? (
            <Link href={`/learn/${previous.slug}`} className="group">
              <span className="flex items-center gap-1 text-sm text-muted-foreground"><ArrowLeft className="h-4 w-4" aria-hidden="true" />{w.previous}</span>
              <span className="mt-1 block font-semibold underline-offset-4 group-hover:underline">{previous.title[lang]}</span>
            </Link>
          ) : (
            <span className="max-sm:hidden" />
          )}
          {next && (
            <Link href={`/learn/${next.slug}`} className="group sm:text-right">
              <span className="flex items-center gap-1 text-sm text-muted-foreground sm:justify-end">{w.next}<ArrowRight className="h-4 w-4" aria-hidden="true" /></span>
              <span className="mt-1 block font-semibold underline-offset-4 group-hover:underline">{next.title[lang]}</span>
            </Link>
          )}
        </div>
      )}
    </article>
  )
}
