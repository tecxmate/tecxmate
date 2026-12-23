"use client"

import { Component, useEffect, useRef, useState, type ReactNode } from "react"
import { BlogPostContent } from "@/components/blog-post-content"
import { SinglePostCard } from "@/components/post-card"
import { LanguageProvider, type Language } from "@/components/language-provider"
import { NewsSection, OurStoriesSection } from "@/components/campaigns-section"
import { LearnLesson, LearnOverview } from "@/components/learn"
import { CtaBlock, TextBlock } from "@/components/page-blocks"
import { ProductStoryPage } from "@/components/product-story-page"
import { ProductsHero } from "@/components/products-home"
import { TeamSection } from "@/components/team-section"
import { VoiceTecxEnterprise } from "@/components/voicetecx-enterprise"
import { SkyTecxStoryPage } from "@/components/voicetecx-content"
import { toLesson, type LearnTrack, type LessonFile } from "@/lib/learn-lesson"
import { toBlogPost, type NewsPost } from "@/lib/news-post"
import type { PageBlock } from "@/lib/page-blocks"
import { toSpec, type SpecFile } from "@/lib/product-specs"

type Message = {
  type: "tecxmate-preview"
  kind: "news" | "home" | "product" | "learn" | "curriculum"
  data: unknown
  language: Language
  dark: boolean
  /** News: the whole post, or its card in the list */
  view?: "page" | "card"
  /** Home page: the block being edited, to bring it into view */
  focus?: number
}

/** A half-written page can miss a part a component needs: say so and try again with the next change. */
class Guard extends Component<{ children: ReactNode; data: unknown }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidUpdate(previous: { data: unknown }) {
    if (this.state.failed && previous.data !== this.props.data) this.setState({ failed: false })
  }
  render() {
    if (!this.state.failed) return this.props.children
    return <p className="p-8 text-muted-foreground">Fill in the empty fields to see the preview.</p>
  }
}

function HomeBlock({ block }: { block: PageBlock }) {
  if (block.show === false) return <p className="border-y border-dashed border-border bg-muted px-4 py-3 text-sm text-muted-foreground">Hidden block: {block.type}</p>
  switch (block.type) {
    case "hero":
      return <ProductsHero />
    case "stories":
      return <OurStoriesSection />
    case "news":
      return <NewsSection />
    case "team":
      return <TeamSection />
    case "text":
      return <TextBlock block={block} />
    case "cta":
      return <CtaBlock block={block} />
    default:
      return null
  }
}

function Draft({ message }: { message: Message }) {
  if (message.kind === "news") {
    const post = message.data as NewsPost
    const posts = { en: toBlogPost(post, 0, "en"), zh: toBlogPost(post, 0, "zh") }
    if (message.view === "card") return <SinglePostCard post={posts[message.language]} />
    return <BlogPostContent slug={post.slug ?? ""} posts={posts} preview />
  }
  if (message.kind === "learn") {
    return (
      <div className="px-4 py-8 md:px-6">
        <LearnLesson lesson={toLesson(message.data as Partial<LessonFile>)} basics={[]} previous={null} next={null} />
      </div>
    )
  }
  if (message.kind === "curriculum") {
    // the menu holds addresses only; titles come from the lessons themselves, so the preview shows the addresses
    const named = (slug: string) => ({ slug, draft: false, title: { en: slug, zh: slug }, summary: { en: "", zh: "" } })
    const tracks = (message.data as { tracks?: (Omit<LearnTrack, "lessons"> & { lessons?: string[] })[] }).tracks ?? []
    return (
      <div className="px-4 py-8 md:px-6">
        <LearnOverview tracks={tracks.map((track) => ({ ...track, lessons: (track.lessons ?? []).map(named) }))} />
      </div>
    )
  }
  if (message.kind === "home") {
    const blocks = ((message.data as { blocks?: PageBlock[] }).blocks ?? []).filter(Boolean)
    return blocks.map((block, i) => (
      <div key={i} data-block={i}>
        <HomeBlock block={block} />
      </div>
    ))
  }
  const spec = toSpec(message.data as SpecFile)
  if (spec.id === "voicetecx") return <SkyTecxStoryPage spec={spec} />
  if (spec.id === "voicetecx-enterprise") return <VoiceTecxEnterprise spec={spec} />
  return <ProductStoryPage spec={spec} />
}

/** Shows what the editor sends it (public/cms/preview.js) and nothing else: opened on its own, the page is empty. */
export function CmsPreview() {
  const [message, setMessage] = useState<Message | null>(null)
  const focused = useRef<number | undefined>(undefined)

  useEffect(() => {
    const receive = (event: MessageEvent) => {
      // the editor's code runs in the top window, and its preview pane is a frame in between
      if (event.origin !== location.origin || (event.source !== window.parent && event.source !== window.top) || event.data?.type !== "tecxmate-preview") return
      setMessage(event.data)
    }
    window.addEventListener("message", receive)
    if (window.parent !== window) window.parent.postMessage({ type: "tecxmate-preview-ready" }, location.origin)
    return () => window.removeEventListener("message", receive)
  }, [])

  useEffect(() => {
    if (!message) return
    document.documentElement.classList.toggle("dark", message.dark)
    if (message.focus !== undefined && message.focus !== focused.current)
      document.querySelector(`[data-block="${message.focus}"]`)?.scrollIntoView({ block: "start", behavior: "smooth" })
    focused.current = message.focus
  }, [message])

  // links and forms stay put, so a click never leaves the preview
  const stay = (event: React.SyntheticEvent) => {
    if ((event.target as Element).closest?.("a[href]") || event.type === "submit") event.preventDefault()
  }

  return (
    <div data-cms-preview className="min-h-screen bg-background" onClickCapture={stay} onSubmitCapture={stay}>
      {/* the site's own floating parts have no place here */}
      <style>{`body > :not(:has([data-cms-preview])):not([data-cms-preview]):not(script):not(style) { display: none !important }`}</style>
      {message && (
        <LanguageProvider fixed={message.language}>
          <Guard data={message.data}>
            <Draft message={message} />
          </Guard>
        </LanguageProvider>
      )}
    </div>
  )
}
