import { ChevronDown } from "lucide-react"
import { LangOnly } from "@/components/voicetecx-lang-only"
import { FACTS, FAQ_ITEMS } from "@/lib/voicetecx-facts"

const L = {
  zh: { facts: "VoiceTecx 重點整理", faq: "常見問題" },
  en: { facts: "VoiceTecx at a glance", faq: "Questions" },
}

/**
 * The facts and the questions, rendered on the server in Traditional Chinese and English so search engines and AI
 * assistants read them without running JavaScript. The answers sit in <details>, so they are in the HTML even when
 * folded. Replaces the earlier accordion, whose folded answers were not in the HTML.
 */
function Block({ lang }: { lang: "zh" | "en" }) {
  return (
    <LangOnly lang={lang}>
      <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-foreground mb-6">{L[lang].facts}</h2>
      <dl className="grid grid-cols-1 sm:grid-cols-[1fr_3fr] sm:gap-x-6 border-b border-border mb-14">
        {FACTS.map(([k, v]) => (
          <div key={k.en} className="contents">
            <dt className="pt-3 sm:py-3 text-[15px] font-medium text-foreground border-t border-border">{k[lang]}</dt>
            <dd className="pb-3 sm:py-3 text-[15px] text-muted-foreground leading-relaxed sm:border-t sm:border-border">{v[lang]}</dd>
          </div>
        ))}
      </dl>
      <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-foreground mb-6">{L[lang].faq}</h2>
      <div className="border-b border-border">
        {FAQ_ITEMS.map(({ q, a }) => (
          <details key={q.en} className="group border-t border-border">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-left text-base font-medium text-foreground hover:underline [&::-webkit-details-marker]:hidden">
              <h3 className="text-base md:text-lg font-medium">{q[lang]}</h3>
              <ChevronDown className="h-4 w-4 shrink-0 transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
            </summary>
            <p className="pb-4 text-muted-foreground leading-relaxed">{a[lang]}</p>
          </details>
        ))}
      </div>
    </LangOnly>
  )
}

export function VoiceTecxFaq() {
  return (
    <section id="faq" className="py-14 md:py-24 scroll-mt-28">
      <div className="container px-4 md:px-6 max-w-3xl">
        <Block lang="zh" />
        <Block lang="en" />
      </div>
    </section>
  )
}
