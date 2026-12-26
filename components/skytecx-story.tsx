"use client"

import { ArrowRight, FileText, Mic } from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { localPath } from "@/lib/local-path"
import { SkyFace } from "@/components/skytecx-face"
import { ProductStoryPage, Specs, StoryChapter, StoryFaq } from "@/components/product-story-page"
import { phrases, SkyTecxCtas } from "@/components/voicetecx-hero"
import { VoiceTecxHeroArt } from "@/components/voicetecx-hero-art"
import { SkyTecxCompare } from "@/components/skytecx-compare"
import { SkyTecxPricing } from "@/components/voicetecx-pricing-page"
import type { ProductSpec } from "@/lib/product-specs"

type Key = Parameters<ReturnType<typeof useLanguage>["t"]>[0]

/**
 * The SkyTecx page, kept simple (Niko, 2026-12-23: "I expect it to be so simple. We overstated and overcomplicated").
 * One design for every section: a centred heading, one short line, one picture made of the same white cards. Five
 * sections, plus the test results (Niko, 2026-12-26: "bring back the testing results… now a bit too simple"). Anything
 * else new replaces something here, or goes to the details page.
 */
const CARD = "rounded-3xl border border-border bg-card"

const SCENES: { key: string; title: Key }[] = [
  { key: "chat", title: "vt_ev_1_t" },
  { key: "mail", title: "vt_ev_4_t" },
  { key: "social", title: "vt_ev_2_t" },
  { key: "dev", title: "vt_ev_3_t" },
]

// Real corrections by the app (eval in tecxmate/voicetecx): what other voice typing writes, then SkyTecx.
const FIXES: { heard: [string, string, string]; wrote: [string, string, string] }[] = [
  { heard: ["高雄市", "林", "雅區"], wrote: ["高雄市", "苓", "雅區"] },
  { heard: ["", "建", "保署寄來一封信"], wrote: ["", "健", "保署寄來一封信"] },
  { heard: ["電話是 ", "0 9 1 2 3 4 5 6 7 8", ""], wrote: ["電話是 ", "0912-345-678", ""] },
]

// The model SkyTecx for Mac uses since 1.0.10 (VoiceTecx-zh-TW) and four other systems on the same 25 recordings:
// tecxmate/voicetecx docs/beta/MODEL-RELEASE.md (character error 7.7, punctuation F1 84) and, for the others, the run
// behind components/voicetecx-content.tsx COMPARE. Sorted by score, whoever is first. Full scale from 0 to 100.
const RESULTS: { title: Key; rows: { name: Key | "SkyTecx"; value: number; digits: number }[] }[] = [
  {
    title: "vt_c2_title",
    rows: [
      { name: "SkyTecx", value: 84, digits: 0 },
      { name: "vt_c_whisper", value: 74, digits: 0 },
      { name: "vt_c_apple_sa", value: 70, digits: 0 },
      { name: "vt_c_macos", value: 34, digits: 0 },
      { name: "vt_c_breeze", value: 9, digits: 0 },
    ],
  },
  {
    title: "vt_c1_title",
    rows: [
      { name: "vt_c_breeze", value: 92.8, digits: 1 },
      { name: "SkyTecx", value: 92.3, digits: 1 },
      { name: "vt_c_whisper", value: 90.2, digits: 1 },
      { name: "vt_c_macos", value: 87.2, digits: 1 },
      { name: "vt_c_apple_sa", value: 84.5, digits: 1 },
    ],
  },
]

export function SkyTecxStory({ spec }: { spec: ProductSpec }) {
  const { t, language } = useLanguage()
  const l = language === "zh" ? "zh" : "en"
  return (
    <ProductStoryPage
      spec={spec}
      brief
      hero={{ art: <VoiceTecxHeroArt />, ctas: <SkyTecxCtas ctas={spec.ctas} className="items-start" rowClassName="justify-start" /> }}
      chapters={
        <>
          <StoryChapter id="overview" title={phrases(t("vt_fn_any_t"))} lead={t("sky_any_l")}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-6">
              {SCENES.map((s) => (
                <figure key={s.key} className={`${CARD} overflow-hidden`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/products/skytecx/scene-${s.key}-${l}.webp`} alt="" width={2400} height={1600} loading="lazy" decoding="async" className="block aspect-[3/2] w-full object-cover" />
                  <figcaption className="px-6 py-5 text-lg font-semibold text-foreground">{t(s.title)}</figcaption>
                </figure>
              ))}
            </div>
          </StoryChapter>

          <StoryChapter id="taiwan" tone="muted" title={phrases(t("vt_fn_twmix_t"))} lead={t("sky_tw_l")}>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-6">
              {FIXES.map((f) => (
                <div key={f.wrote.join("")} className={`${CARD} p-6 md:p-8`}>
                  <p className="text-sm text-muted-foreground">{t("vt_s_heard")}</p>
                  <p className="mt-1 text-lg text-muted-foreground">{f.heard[0]}<span className="line-through">{f.heard[1]}</span>{f.heard[2]}</p>
                  <p className="mt-5 text-sm text-muted-foreground">{t("vt_s_wrote")}</p>
                  <p className="mt-1 text-xl font-semibold text-foreground">{f.wrote[0]}<span className="whitespace-nowrap text-primary">{f.wrote[1]}</span>{f.wrote[2]}</p>
                </div>
              ))}
            </div>
          </StoryChapter>

          <StoryChapter id="results" title={phrases(t("sky_rs_t"))} lead={t("sky_rs_l")}>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
              {RESULTS.map((c) => (
                <figure key={c.title} className={`${CARD} p-6 md:p-8`}>
                  <figcaption>
                    <span className="block text-xl font-semibold text-foreground">{t(c.title)}</span>
                    <span className="block text-sm text-muted-foreground">{t("vt_c_scale")}</span>
                  </figcaption>
                  <ul className="mt-6 space-y-4">
                    {c.rows.map((r) => {
                      const ours = r.name === "SkyTecx"
                      return (
                        <li key={r.name} className={ours ? "font-semibold text-foreground" : "text-muted-foreground"}>
                          <div className="flex items-baseline justify-between gap-4">
                            <span>{r.name === "SkyTecx" ? "SkyTecx" : t(r.name)}</span>
                            <span className={`tabular-nums ${ours ? "text-xl text-primary" : ""}`}>{r.value.toFixed(r.digits)}</span>
                          </div>
                          <div className="mt-1.5 h-2.5 rounded-full bg-foreground/[0.07]" aria-hidden="true">
                            <div className={`h-full rounded-full ${ours ? "bg-primary" : "bg-[#AEAEB2] dark:bg-[#636366]"}`} style={{ width: `${r.value}%` }} />
                          </div>
                        </li>
                      )
                    })}
                  </ul>
                </figure>
              ))}
            </div>
            <p className="mx-auto mt-8 max-w-3xl text-center text-sm text-muted-foreground">{t("sky_rs_n")}</p>
            <p className="mt-4 text-center"><a href={localPath("/research/voicetecx", language)} className="font-semibold text-primary hover:underline">{t("sky_rs_cta")}</a></p>
          </StoryChapter>

          <StoryChapter id="privacy" tone="muted" title={phrases(t("vt_fn_priv_t"))} lead={t("sky_pv_l")}>
            <div className={`${CARD} mx-auto flex max-w-4xl flex-col items-center justify-between gap-6 p-8 text-center text-lg font-semibold text-foreground md:flex-row md:p-12`}>
              <div className="md:w-48"><Mic className="mx-auto mb-4 h-10 w-10" strokeWidth={1.5} aria-hidden="true" />{t("sky_pv_voice")}</div>
              <ArrowRight className="h-6 w-6 rotate-90 text-primary md:rotate-0" aria-hidden="true" />
              <div className="md:w-48"><SkyFace className="mb-4 text-3xl" /><br />{t("vt_pv_computer")}</div>
              <ArrowRight className="h-6 w-6 rotate-90 text-primary md:rotate-0" aria-hidden="true" />
              <div className="md:w-48"><FileText className="mx-auto mb-4 h-10 w-10" strokeWidth={1.5} aria-hidden="true" />{t("vt_pv_text")}</div>
            </div>
          </StoryChapter>

          <StoryChapter id="agents" title={phrases(t("sky_ag_t"))} lead={t("sky_ag_l")}>
            <div className={`${CARD} mx-auto flex max-w-4xl flex-col gap-4 p-6 md:p-12`}>
              <p className="max-w-[85%] self-start rounded-3xl bg-muted px-6 py-4 text-lg text-foreground">{t("vt_ag_says")}</p>
              <p className="max-w-[85%] self-end rounded-3xl bg-primary px-6 py-4 text-lg text-white">{t("vt_ag_you")}</p>
            </div>
          </StoryChapter>

          <SkyTecxPricing />
        </>
      }
    />
  )
}

/** Everything a careful buyer checks, on its own page: specifications, the comparison, questions, the research. */
export function SkyTecxDetails({ spec }: { spec: ProductSpec }) {
  const { t, language } = useLanguage()
  const l = language === "zh" ? "zh" : "en"
  return (
    <>
      <Specs group={spec.groups[0]} title={l === "zh" ? "規格" : "Specifications"} tx={(v) => v[l]} />
      <SkyTecxCompare />
      <StoryFaq
        id="questions"
        title={t("vt_faq_title")}
        items={[{ q: t("vt_q10"), a: t("vt_q10_a") }, { q: t("vt_q9"), a: t("vt_q9_a") }]}
        after={<a href={localPath("/research/voicetecx", language)} className="font-semibold text-primary hover:underline">{t("vt_rs_cta")}</a>}
      />
    </>
  )
}
