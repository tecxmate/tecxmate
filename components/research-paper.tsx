"use client"

import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react"
import { ArrowUpRight } from "lucide-react"
import Link from "@/components/local-link"
import { useLanguage } from "@/components/language-provider"
import type { Bi } from "@/lib/research"
import { doiUrl, paperBibtex, paperCitation, paperMonth, type Paper } from "@/lib/research-paper"

/**
 * The one format of every TECXMATE research page: the paper in short, in the paper's own order (Niko, 2026-12-28:
 * "standardize this format so that later next research will just follow this and publish in this short format version of
 * the full paper"). `PaperPage` gives the title, the contents menu, the numbered headings, the citation and the links;
 * a paper brings its facts (lib/papers) and the text of each section. A section left out is a type error, so every
 * paper says its limitations and how to reproduce it. How to add one: docs/RESEARCH_FORMAT.md.
 */
export type SectionId = "abstract" | "motivation" | "data" | "method" | "setup" | "results" | "limitations" | "future" | "release"

/** In order. `n`: its number, as in a paper; the abstract and the citation have none. `menu`: its shorter name. */
const SECTIONS: { id: SectionId | "citation"; n?: number; title: Bi; menu: Bi }[] = [
  { id: "abstract", title: { en: "Abstract", zh: "摘要" }, menu: { en: "Abstract", zh: "摘要" } },
  { id: "motivation", n: 1, title: { en: "Motivation", zh: "研究動機" }, menu: { en: "Motivation", zh: "研究動機" } },
  { id: "data", n: 2, title: { en: "Training data", zh: "訓練資料" }, menu: { en: "Training data", zh: "訓練資料" } },
  { id: "method", n: 3, title: { en: "Method", zh: "方法" }, menu: { en: "Method", zh: "方法" } },
  { id: "setup", n: 4, title: { en: "Evaluation setup", zh: "評估設定" }, menu: { en: "Evaluation setup", zh: "評估設定" } },
  { id: "results", n: 5, title: { en: "Results", zh: "結果" }, menu: { en: "Results", zh: "結果" } },
  { id: "limitations", n: 6, title: { en: "Limitations", zh: "限制" }, menu: { en: "Limitations", zh: "限制" } },
  { id: "future", n: 7, title: { en: "Future work", zh: "未來研究" }, menu: { en: "Future work", zh: "未來研究" } },
  { id: "release", n: 8, title: { en: "Release and reproducibility", zh: "發布與可重現性" }, menu: { en: "Release", zh: "發布" } },
  { id: "citation", title: { en: "Citation", zh: "引用格式" }, menu: { en: "Citation", zh: "引用格式" } },
]

export const A = "font-semibold text-primary-dark underline-offset-4 hover:underline dark:text-primary-light"

type PaperPageProps = {
  paper: Paper
  /** One or two sentences under the title: what it is, and what was done. */
  lead: ReactNode
  /** The paper's graphical abstract, drawn for the page: it closes the abstract, after its text. */
  graphicalAbstract: ReactNode
  /** The text of every section, made of P, Sub, List, Table and the charts of research-charts.tsx. The headings are given. */
  sections: Record<SectionId, ReactNode>
  /** The product that runs on it: a button under the title (`button`) and a box at the end of the page. */
  product?: { button: { href: string; label: Bi }; title: ReactNode; line: ReactNode; links: { href: string; label: ReactNode }[] }
}

export function PaperPage({ paper, lead, graphicalAbstract, sections, product }: PaperPageProps) {
  const { language } = useLanguage()
  const zh = language === "zh"
  const b = (v: Bi) => (zh ? v.zh : v.en)
  const buttonClass = (main = false) => `inline-flex min-h-12 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-[15px] sm:px-5 sm:text-base font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8c52ff] ${main ? "bg-[#8c52ff] text-white hover:bg-foreground hover:text-background" : "bg-[#ebebee] text-foreground hover:bg-foreground hover:text-background dark:bg-[#303030]"}`
  const button = (href: string, label: Bi, main = false) => (
    <a href={href} target="_blank" rel="noopener noreferrer" className={buttonClass(main)}>
      {b(label)}<ArrowUpRight className="h-4 w-4 shrink-0 max-[374px]:hidden" aria-hidden="true" />
    </a>
  )
  return (
    <article className="pb-20 pt-8 md:pb-28 md:pt-16">
      <div className="container max-w-6xl px-4 md:px-6">
        <header className="mx-auto max-w-4xl text-center">
          {/* A title and one sentence, not five sizes of text (Niko, 2026-12-28). */}
          <h1 className="text-4xl font-semibold leading-[1.1] tracking-tight text-foreground md:text-6xl [text-wrap:balance]">
            <span className="flex items-center justify-center gap-[0.35em] whitespace-nowrap max-sm:text-[2rem]">
              {/* The model's own mark, on its own: no app-icon tile behind it (Niko, 2026-12-28). The file is white, so it is
                  used as a mask and takes the brand purple. The file has empty edges, hence the negative margins. */}
              {paper.mark && (
                <span
                  aria-hidden="true"
                  className="-mx-[0.24em] inline-block h-[1.5em] w-[1.5em] shrink-0 bg-[#7c3aed] dark:bg-[#a67cff]"
                  style={{ mask: `url(${paper.mark}) center / contain no-repeat`, WebkitMask: `url(${paper.mark}) center / contain no-repeat` }}
                />
              )}
              {paper.name}
            </span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground md:text-xl [text-wrap:pretty]">{lead}</p>
          <div className="mt-7 grid grid-cols-2 gap-2.5 [&>a:first-child]:max-sm:col-span-2 sm:flex sm:justify-center sm:gap-3">
            {/* The app first: the page already tells what the paper says (Niko, 2026-12-28). */}
            {product && <Link href={product.button.href} className={buttonClass(true)}>{b(product.button.label)}</Link>}
            {button(paper.pdf, { en: "Paper (PDF)", zh: "論文（PDF）" }, !product)}
            {paper.code && button(paper.code, { en: "Code and results", zh: "程式碼與結果" })}
          </div>
          <p className="mt-4 text-sm text-muted-foreground">
            {zh ? "作者：" : "By "}<a className="underline underline-offset-2 hover:text-foreground" href={paper.author.orcid} target="_blank" rel="noopener noreferrer">{b(paper.author.name)}</a>
            {" · "}{b(paperMonth(paper))}{" · "}{b(paper.status)}{" · "}<a className="underline underline-offset-2 hover:text-foreground" href={doiUrl(paper.allVersions ?? paper.doi)} target="_blank" rel="noopener noreferrer">DOI {paper.doi}</a>
          </p>
        </header>

        <div className="mt-8 lg:mt-14 lg:grid lg:grid-cols-[10rem_minmax(0,1fr)] lg:gap-10">
          <Contents zh={zh} />
          <div className="min-w-0 [&>section:first-child>h2]:mt-10 lg:[&>section:first-child>h2]:mt-0">
            {SECTIONS.map((x) => (
              <section key={x.id} aria-labelledby={x.id}>
                <h2 id={x.id} className="mx-auto mt-16 max-w-[44rem] scroll-mt-32 text-3xl font-semibold tracking-tight text-foreground [text-wrap:balance] md:text-4xl lg:scroll-mt-24">
                  {x.n ? `${x.n}. ` : ""}{b(x.title)}
                </h2>
                {x.id === "citation" ? (
                  <div className="mx-auto max-w-[44rem]">
                    <p className="mt-5 text-lg leading-relaxed text-foreground/90 [overflow-wrap:anywhere]" lang="en">{paperCitation(paper)}</p>
                    <pre className="mt-5 overflow-x-auto bg-panel px-5 py-4 font-mono text-[13px] leading-relaxed text-foreground" tabIndex={0}>{paperBibtex(paper)}</pre>
                  </div>
                ) : sections[x.id]}
                {/* The text first, then its picture: the picture alone does not explain itself (Niko, 2026-12-28). */}
                {x.id === "abstract" && graphicalAbstract}
              </section>
            ))}
            {product && (
              <div className="mx-auto mt-16 max-w-[44rem] bg-panel p-6 text-center md:p-8">
                <p className="text-2xl font-semibold tracking-tight text-foreground">{product.title}</p>
                <p className="mt-2 text-base text-muted-foreground">{product.line}</p>
                <p className="mt-5 flex flex-wrap justify-center gap-x-6 gap-y-2">
                  {product.links.map((l) => <Link key={l.href} href={l.href} className={A}>{l.label}</Link>)}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}

// The parts a section is made of.
export const P = ({ children }: { children: ReactNode }) => <p className="mx-auto mt-5 max-w-[44rem] text-lg leading-relaxed text-foreground/90">{children}</p>
export const Sub = ({ children }: { children: ReactNode }) => <h3 className="mx-auto mt-12 max-w-[44rem] text-xl font-semibold tracking-tight text-foreground md:text-2xl">{children}</h3>

/** Points with a lead-in, as the paper lists them. */
export function List({ items }: { items: [ReactNode, ReactNode][] }) {
  return (
    <ul className="mx-auto mt-6 max-w-[44rem] list-disc space-y-3 pl-6 text-lg leading-relaxed text-foreground/90 marker:text-muted-foreground">
      {items.map(([k, v], i) => <li key={i}><strong className="font-semibold text-foreground">{k}</strong> {v}</li>)}
    </ul>
  )
}

/** A table: numbers on the right, or `text` for cells of words. On a phone it scrolls sideways inside its own box. */
export function Table({ head, rows, note, text = false }: { head: ReactNode[]; rows: { ours?: boolean; cells: ReactNode[] }[]; note: ReactNode; text?: boolean }) {
  const side = text ? "text-left" : "text-right tabular-nums"
  return (
    <div className="mx-auto mt-8 max-w-4xl max-sm:-mx-4">
      <div className="overflow-x-auto" tabIndex={0} role="group">
        <table className={`w-full border border-[#b4b4b9] bg-card text-left text-[15px] leading-6 dark:border-[#58585d] max-sm:border-x-0 ${head.length > 3 ? "min-w-[38rem]" : ""}`}>
          <thead>
            <tr className="text-sm font-semibold">{head.map((h, i) => <th key={i} scope="col" className={`px-4 py-3 align-bottom ${i ? side : ""}`}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((x, i) => (
              <tr key={i} className={`border-t border-border ${x.ours ? "bg-primary/10 font-semibold text-foreground" : "text-foreground/90"}`}>
                {x.cells.map((c, k) => k
                  ? <td key={k} className={`px-4 py-2.5 align-top ${side}`}>{c}</td>
                  : <th key={k} scope="row" className={`px-4 py-2.5 align-top ${x.ours ? "font-semibold" : text ? "font-medium" : "font-normal"}`}>{c}</th>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground max-sm:px-4">{note}</p>
    </div>
  )
}

export function X({ href, children }: { href: string; children: ReactNode }) {
  return <a className={A} href={href} target="_blank" rel="noopener noreferrer">{children}</a>
}

const CONTENTS: { id: string; en: string; zh: string }[] = [
  { id: "abstract", en: "Abstract", zh: "摘要" },
  { id: "motivation", en: "Motivation", zh: "研究動機" },
  { id: "data", en: "Training data", zh: "訓練資料" },
  { id: "method", en: "Method", zh: "方法" },
  { id: "setup", en: "Evaluation setup", zh: "評估設定" },
  { id: "results", en: "Results", zh: "結果" },
  { id: "limitations", en: "Limitations", zh: "限制" },
  { id: "future", en: "Future work", zh: "未來研究" },
  { id: "release", en: "Release", zh: "發布" },
  { id: "citation", en: "Citation", zh: "引用格式" },
]

/** Name and answer, line by line: what is released, and where. */
export function Facts({ rows }: { rows: [ReactNode, ReactNode][] }) {
  return (
    <dl className="mx-auto mt-6 max-w-[44rem] divide-y divide-border border-y border-border text-base">
      {rows.map(([k, v], i) => (
        <div key={i} className="grid gap-1 py-4 sm:grid-cols-[9rem_1fr] sm:gap-6">
          <dt className="font-semibold text-foreground">{k}</dt><dd className="leading-relaxed text-foreground/90">{v}</dd>
        </div>
      ))}
    </dl>
  )
}

/** Thanks, at the end of the release section. */
export const Thanks = ({ children }: { children: ReactNode }) => <p className="mx-auto mt-6 max-w-[44rem] text-base leading-relaxed text-muted-foreground">{children}</p>

/**
 * The page's contents, beside the text and always in sight (Niko, 2026-12-28: "keep this menu bar on the left… 10 to
 * 15% of the left"). The section being read is marked. On a phone or a narrow window they are a row in the page. Once
 * the list or the row in the page reaches the top bar, a second one takes its place, fixed to the window as the bar
 * itself is: `position: sticky` shivers in Safari while scrolling, on an iPhone and on a Mac (Niko, 2026-12-28).
 */
function Contents({ zh }: { zh: boolean }) {
  const [here, setHere] = useState("")
  /** The page's own list is in place; the fixed one stands in for it; or the text has ended and there is none. */
  const [at, setAt] = useState<"page" | "fixed" | "end">("page")
  const nav = useRef<HTMLElement>(null)
  useEffect(() => {
    let raf = 0
    const look = () => {
      raf = 0
      const line = window.innerHeight * 0.35
      const heads = SECTIONS.map((x) => document.getElementById(x.id)).filter((x) => x !== null)
      const end = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4
      setHere(end ? "citation" : heads.findLast((x) => x.getBoundingClientRect().top <= line)?.id ?? "")
      const own = nav.current?.getBoundingClientRect(), all = nav.current?.parentElement?.getBoundingClientRect()
      if (!own || !all) return
      const beside = window.matchMedia("(min-width: 1024px)").matches, top = beside ? 96 : 48
      setAt(own.top >= top ? "page" : all.bottom > (beside ? top + own.height : 140) ? "fixed" : "end")
    }
    const soon = () => { if (!raf) raf = requestAnimationFrame(look) }
    look()
    window.addEventListener("scroll", soon, { passive: true })
    window.addEventListener("resize", soon)
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", soon); window.removeEventListener("resize", soon) }
  }, [])
  const label = zh ? "目錄" : "Contents"
  return (
    <>
      <nav ref={nav} aria-label={label} inert={at !== "page"} className={`border-b border-border max-lg:-mx-4 lg:self-start lg:border-0 ${at === "page" ? "" : "lg:invisible"}`}>
        <ContentsList zh={zh} here={here} />
      </nav>
      {/* On a wide window it has no `left`, so it stands in the grid's first column, where the page's own list is. It takes
          that one's place at once; only at the end of the text does it fade. */}
      <nav
        aria-label={label}
        inert={at !== "fixed"}
        className={`fixed z-40 border-b border-border bg-background transition-opacity duration-150 max-lg:inset-x-0 max-lg:top-12 lg:top-24 lg:w-40 lg:border-0 lg:bg-transparent ${at === "fixed" ? "opacity-100 lg:transition-none" : `pointer-events-none opacity-0 ${at === "page" ? "lg:transition-none" : ""}`}`}
      >
        <ContentsList zh={zh} here={here} />
      </nav>
    </>
  )
}

function ContentsList({ zh, here }: { zh: boolean; here: string }) {
  const row = useRef<HTMLUListElement>(null)
  // in the row, the marked name is kept in sight; only the row moves, never the page
  useEffect(() => {
    const ul = row.current, a = ul?.querySelector<HTMLElement>("[aria-current]")
    if (ul && a && ul.scrollWidth > ul.clientWidth) ul.scrollTo({ left: a.offsetLeft - (ul.clientWidth - a.offsetWidth) / 2, behavior: "smooth" })
  }, [here])
  const go = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    const to = document.getElementById(id)
    if (!to || e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    to.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" })
    history.replaceState(history.state, "", `#${id}`)
  }
  return (
    <ul ref={row} className="relative flex overflow-x-auto overscroll-x-contain px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:block lg:border-l lg:border-border lg:px-0">
      {SECTIONS.map((x) => {
        const on = here === x.id
        return (
          <li key={x.id} className="shrink-0">
            <a
              href={`#${x.id}`}
              onClick={(e) => go(e, x.id)}
              aria-current={on ? "location" : undefined}
              className={`flex min-h-11 items-center whitespace-nowrap border-b-2 px-3 text-[15px] transition-colors lg:-ml-px lg:min-h-9 lg:border-b-0 lg:border-l-2 lg:pl-4 lg:pr-0 ${on ? "border-primary font-semibold text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"}`}
            >
              {zh ? x.menu.zh : x.menu.en}
            </a>
          </li>
        )
      })}
    </ul>
  )
}
