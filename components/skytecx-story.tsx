"use client"

import { ArrowRight, FileText, Mic } from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { localPath } from "@/lib/local-path"
import { SkyFace } from "@/components/skytecx-face"
import { ProductStoryPage, SpecsTable, StoryChapter } from "@/components/product-story-page"
import { phrases, SkyTecxCtas } from "@/components/voicetecx-hero"
import { SkyHero } from "@/components/skytecx-film"
import type { SkySceneKey } from "@/components/skytecx-demo"
import { SkyTecxPricing } from "@/components/voicetecx-pricing-page"
import type { ProductSpec } from "@/lib/product-specs"

type Key = Parameters<ReturnType<typeof useLanguage>["t"]>[0]

/**
 * The VoiceTecx page, kept simple (Niko, 2026-12-23: "I expect it to be so simple. We overstated and overcomplicated").
 * One design for every section: a centred heading, one short line, one picture made of the same white cards. Five
 * sections, plus what a careful buyer checks: the test results, the comparison and the specifications (Niko, 2026-12-26:
 * "bring back the testing results… now a bit too simple", then "move the comparison table to the main page, and it used
 * to have a specs table bring it back"). Anything else new replaces something here.
 */
const CARD = "bg-panel"

// One value each (Niko, 2026-12-27): fast voice typing, several people recorded, offline and private, many coding agents.
const SCENES: { key: SkySceneKey; title: Key; text: Key }[] = [
  { key: "mail", title: "sky_s1_t", text: "sky_s1_d" }, // first: it is on the opening's laptop
  { key: "meet", title: "sky_s2_t", text: "sky_s2_d" }, // not in the released app yet
  { key: "offline", title: "sky_s3_t", text: "sky_s3_d" },
  { key: "dev", title: "vt_ev_3_t", text: "vt_ev_3_d" },
]

// Real corrections by the app (eval in tecxmate/voicetecx): the easy mistake, crossed out, and what VoiceTecx writes. The
// mistake is needed to see what was corrected; whose it is, is not said (Niko, 2026-12-28).
const WRITES: { what: { en: string; zh: string }; wrong: [string, string, string]; right: [string, string, string] }[] = [
  { what: { en: "Place names", zh: "地名" }, wrong: ["高雄市", "林", "雅區"], right: ["高雄市", "苓", "雅區"] },
  { what: { en: "Words that sound alike", zh: "同音字" }, wrong: ["", "建", "保署寄來一封信"], right: ["", "健", "保署寄來一封信"] },
  { what: { en: "Phone numbers", zh: "電話號碼" }, wrong: ["電話是 ", "0 9 1 2 3 4 5 6 7 8", ""], right: ["電話是 ", "0912-345-678", ""] },
]

// NOT FINAL, for release day: VoiceTecx's scores (91.9, 81.7) and its wait (0.5 s + 0.1 s for the closing sound) are a
// new user's on the launch build, without own words or professional lists (PM, 2026-12-28). The PM sends the final ones
// from the release candidate after 8 January 2027, and Niko sees them before they go live.
// The model VoiceTecx for Mac uses since 1.0.10 (VoiceTecx-zh-TW) and four other systems on the same 25 recordings:
// tecxmate/voicetecx docs/beta/MODEL-RELEASE.md (character error 7.7, punctuation F1 84) and, for the others, the run
// behind components/voicetecx-content.tsx COMPARE. Sorted by score, whoever is first. Full scale from 0 to 100.
// Overall is the plain average of the two scores, and says so. Words a minute is an estimate from published studies, with
// its sources under it (components/voicetecx-content.tsx WPM). Niko, 2026-12-27: "that one should come back".
type Bar = { name: Key | "VoiceTecx"; value: number; ours?: boolean; shown?: string }
const ACCURACY: Bar[] = [
  { name: "vt_c_breeze", value: 92.8 },
  { name: "VoiceTecx", value: 91.9, ours: true },
  { name: "vt_c_whisper", value: 90.2 },
  { name: "vt_c_macos", value: 87.2 },
  { name: "vt_c_apple_sa", value: 84.5 },
]
const PUNCTUATION: Bar[] = [
  { name: "VoiceTecx", value: 81.7, ours: true },
  { name: "vt_c_whisper", value: 74 },
  { name: "vt_c_apple_sa", value: 70 },
  { name: "vt_c_macos", value: 34 },
  { name: "vt_c_breeze", value: 9 },
]
const OVERALL: Bar[] = ACCURACY
  .map((a) => ({ ...a, value: (a.value + PUNCTUATION.find((x) => x.name === a.name)!.value) / 2 }))
  .sort((a, b) => b.value - a.value)
const RESULTS: { title: Key; scale: Key; max: number; digits: number; rows: Bar[]; source?: Key }[] = [
  { title: "sky_ov_t", scale: "sky_ov_s", max: 100, digits: 0, rows: OVERALL },
  { title: "vt_c1_title", scale: "vt_c_scale", max: 100, digits: 1, rows: ACCURACY },
  { title: "vt_c2_title", scale: "vt_c_scale", max: 100, digits: 0, rows: PUNCTUATION },
  {
    title: "vt_c3_title", scale: "vt_c3_scale", max: 160, digits: 0, source: "vt_c3_src",
    rows: [
      { name: "vt_w_vtx", value: 151, ours: true, shown: "≈151" },
      { name: "vt_w_fast", value: 120 },
      { name: "vt_w_avg", value: 52 },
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
      hero={{
        full: (
          <SkyHero
            line={(spec.tagline ?? spec.sub)[l]}
            ctas={<SkyTecxCtas ctas={spec.ctas} className="items-center" />}
            any={{ title: t("vt_fn_any_t"), lead: t("sky_any_l") }}
            scenes={SCENES.map((s) => ({ key: s.key, title: t(s.title), text: t(s.text) }))}
          />
        ),
      }}
      chapters={
        <>
          <StoryChapter id="taiwan" tone="muted" title={phrases(t("vt_fn_twmix_t"))} lead={t("sky_tw_l")}>
            {/* One table, so each column is named once (Niko, 2026-12-28). On phones the kind stands above the mistake. */}
            <table className="mx-auto w-full max-w-4xl table-fixed border border-[#b4b4b9] bg-card text-left dark:border-[#58585d]">
              <colgroup><col className="w-[26%] max-sm:hidden" /><col /><col /></colgroup>
              <thead>
                <tr className="text-sm font-semibold">
                  <th scope="col" className="px-6 py-3 max-sm:hidden"><span className="sr-only">{l === "zh" ? "種類" : "Kind"}</span></th>
                  <th scope="col" className="px-4 py-3 text-muted-foreground sm:px-6">{l === "zh" ? "常見錯誤" : "Common mistake"}</th>
                  <th scope="col" className="px-4 py-3 text-[#6b3fcc] dark:text-[#c7a8ff] sm:px-6">VoiceTecx</th>
                </tr>
              </thead>
              <tbody>
                {WRITES.map((w) => (
                  <tr key={w.what.en} className="border-t border-border align-bottom sm:align-middle">
                    <th scope="row" className="px-6 py-5 text-base font-normal text-muted-foreground max-sm:hidden">{w.what[l]}</th>
                    <td className="px-4 py-4 text-base text-muted-foreground sm:px-6 sm:py-5 sm:text-lg">
                      <span className="mb-1 block text-sm sm:hidden">{w.what[l]}</span>
                      {w.wrong[0]}<del className="whitespace-nowrap decoration-[#d70015] decoration-2 dark:decoration-[#ff6961]">{w.wrong[1]}</del>{w.wrong[2]}
                    </td>
                    <td className="px-4 py-4 text-base font-semibold text-foreground sm:px-6 sm:py-5 sm:text-xl">{w.right[0]}<span className="whitespace-nowrap text-primary">{w.right[1]}</span>{w.right[2]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </StoryChapter>

          <StoryChapter id="results" title={phrases(t("sky_rs_t"))} lead={t("sky_rs_l")}>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
              {RESULTS.map((c) => (
                <figure key={c.title} className={`${CARD} p-6 md:p-8`}>
                  <figcaption>
                    <span className="block text-xl font-semibold text-foreground">{t(c.title)}</span>
                    <span className="block text-sm text-muted-foreground">{t(c.scale)}</span>
                  </figcaption>
                  <ul className="mt-6 space-y-4">
                    {c.rows.map((r) => {
                      const ours = r.ours
                      return (
                        <li key={r.name} className={ours ? "font-semibold text-foreground" : "text-muted-foreground"}>
                          <div className="flex items-baseline justify-between gap-4">
                            <span>{r.name === "VoiceTecx" ? "VoiceTecx" : t(r.name)}</span>
                            <span className={`tabular-nums ${ours ? "text-xl text-primary" : ""}`}>{r.shown ?? r.value.toFixed(c.digits)}</span>
                          </div>
                          <div className="mt-1.5 h-2.5 rounded-full bg-foreground/[0.07]" aria-hidden="true">
                            <div className={`h-full rounded-full ${ours ? "bg-primary" : "bg-[#AEAEB2] dark:bg-[#636366]"}`} style={{ width: `${(r.value / c.max) * 100}%` }} />
                          </div>
                        </li>
                      )
                    })}
                  </ul>
                  {c.source && <p className="mt-6 text-sm text-muted-foreground">{t(c.source)}</p>}
                </figure>
              ))}
            </div>
            <p className="mx-auto mt-8 max-w-3xl text-center text-sm text-muted-foreground">{t("sky_rs_n")}</p>
            <p className="mt-4 flex flex-wrap justify-center gap-x-8 gap-y-3 text-center">
              <a href="/research/voicetecx-zh-tw" className="font-semibold text-primary hover:underline">{t("sky_rs_paper")}</a>
              <a href={localPath("/research/voicetecx", language)} className="font-semibold text-primary hover:underline">{t("sky_rs_cta")}</a>
            </p>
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


          <StoryChapter id="specs" title={l === "zh" ? "規格" : "Specifications"}>
            <div className={`${CARD} mx-auto max-w-4xl p-6 md:p-12`}>
              <SpecsTable group={spec.groups[0]} tx={(v) => v[l]} />
            </div>
          </StoryChapter>

          <SkyTecxPricing />
        </>
      }
    />
  )
}
