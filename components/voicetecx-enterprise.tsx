"use client"

import { localPath } from "@/lib/local-path"
import { SkyFaceMark } from "@/components/skytecx-face"
import {
  ArrowDown, ArrowRight, Building2, DatabaseZap, FileAudio, FileText, Landmark, Laptop, Mic,
  Monitor, Scale, ServerCog, ShieldCheck, Stethoscope, Trash2, Type, Users, type LucideIcon,
} from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { pageButton } from "@/components/ui/page-button"
import { ProductStoryPage, StoryChapter, StoryFaq, StoryList } from "@/components/product-story-page"
import { productSpec, type ProductSpec } from "@/lib/product-specs"

/**
 * VoiceTecx Enterprise (Niko, 2026-11-29): the office's own server does the recognition for every Mac in the office.
 * Facts only from tecxmate/voicetecx DESKTOP-ENTERPRISE-PLAN.md and docs/SERVER-API.md (draft v0). It is a pilot:
 * server mode is being built, Windows comes later, and server speed is measured on each firm's hardware, so the page
 * makes no speed or accuracy claims of its own and marks what is not built yet as "coming". One exception (Niko,
 * 2026-11-30, "use estimates"): how many staff one server serves, labelled as an estimate (SIZING, below).
 * Niko (2026-11-29): VoiceTecx Enterprise is part of the upcoming DataTecx system, its voice input: what the team says
 * becomes text that DataTecx (the knowledge system on the same server) can search and answer from. Since 2026-11-30
 * the system is CoreTecx, enterprise AI infrastructure, and DataTecx is its data layer (Niko).
 */

type T = ReturnType<typeof useLanguage>["t"]

// Staff one server serves, by machine: voicetecx-core's estimate (2026-11-30), the lower end of its ranges. Scaled
// from the M5's measured 1.78 s a dictation (both models, on battery) by each card's rated speed; about a third of
// the staff dictating at the busiest moment, about once a minute each, at half the GPU's capacity. Not measured on
// NVIDIA cards: replace with measurements when they exist.
const SIZING: { machine: string; staff: number }[] = [
  { machine: "NVIDIA RTX 3060 12GB", staff: 50 },
  { machine: "Mac mini M4 Pro", staff: 60 },
  { machine: "NVIDIA RTX 5060 Ti 16GB", staff: 80 },
  { machine: "NVIDIA RTX 4090 / L40S", staff: 150 },
]
type Key = Parameters<T>[0]

const PILOT = "/quote?product=voicetecx-enterprise"

const WHO: { icon: LucideIcon; title: Key; body: Key }[] = [
  // Meetings first: every company holds them, in any industry (Niko, 2026-11-29: list the activity, not the identity).
  { icon: Users, title: "vte_who_meet", body: "vte_who_meet_d" },
  { icon: Stethoscope, title: "vte_who_clinic", body: "vte_who_clinic_d" },
  { icon: Scale, title: "vte_who_law", body: "vte_who_law_d" },
  { icon: Landmark, title: "vte_who_gov", body: "vte_who_gov_d" },
]

const FEATURES: { icon: LucideIcon; title: Key; body: Key; soon?: boolean }[] = [
  { icon: Building2, title: "vte_f_local", body: "vte_f_local_d" },
  { icon: Trash2, title: "vte_f_nostore", body: "vte_f_nostore_d" },
  { icon: Type, title: "vte_f_same", body: "vte_f_same_d" },
  { icon: Users, title: "vte_f_words", body: "vte_f_words_d" },
  { icon: ShieldCheck, title: "vte_f_admin", body: "vte_f_admin_d" },
  { icon: FileAudio, title: "vte_f_files", body: "vte_f_files_d" },
  { icon: Laptop, title: "vte_f_older", body: "vte_f_older_d" },
  { icon: Monitor, title: "vte_f_windows", body: "vte_f_windows_d", soon: true },
]

/** Speech → text → DataTecx (CoreTecx's data layer), all on the firm's own server. */
const FLOW: { icon: LucideIcon; title: Key; body: Key; soon?: boolean }[] = [
  { icon: Mic, title: "vte_dt_1", body: "vte_dt_1_d" },
  { icon: FileText, title: "vte_dt_2", body: "vte_dt_2_d" },
  { icon: DatabaseZap, title: "vte_dt_3", body: "vte_dt_3_d", soon: true },
]

const STEPS: { title: Key; body: Key }[] = [
  { title: "vte_s1", body: "vte_s1_d" },
  { title: "vte_s2", body: "vte_s2_d" },
  { title: "vte_s3", body: "vte_s3_d" },
]

const FAQ: { q: Key; a: Key }[] = [
  { q: "vte_q1", a: "vte_q1_a" },
  { q: "vte_q2", a: "vte_q2_a" },
  { q: "vte_q3", a: "vte_q3_a" },
  { q: "vte_q4", a: "vte_q4_a" },
  { q: "vte_q5", a: "vte_q5_a" },
]

/** The office network: Macs talk to the office server; nothing goes out to the cloud. */
function OfficeDiagram() {
  const { t } = useLanguage()
  const server = { x: 235, y: 238 }
  const devices = [
    { x: 80, y: 135, kind: "mac" as const },
    { x: 390, y: 135, kind: "mac" as const },
    { x: 80, y: 345, kind: "mac" as const },
    { x: 390, y: 345, kind: "pc" as const },
  ]
  return (
    <svg viewBox="0 0 600 440" className="w-full h-auto" role="img" aria-label={t("vte_d_alt")}>
      {/* the office network */}
      <rect x="10" y="40" width="460" height="390" rx="22" fill="hsl(var(--primary) / 0.04)" stroke="hsl(var(--primary) / 0.45)" strokeWidth="2" strokeDasharray="8 7" />
      <text x="30" y="72" className="fill-primary" fontSize="17" fontWeight="600">{t("vte_d_office")}</text>

      {/* links: Macs live, the Windows PC dashed grey until it ships */}
      {devices.map((d, i) => (
        <line
          key={i}
          x1={d.x} y1={d.y} x2={server.x} y2={server.y}
          strokeWidth="3" strokeLinecap="round" strokeDasharray="2 9"
          className={d.kind === "mac" ? "stroke-primary motion-safe:animate-[vte-flow_0.9s_linear_infinite]" : "stroke-zinc-400 dark:stroke-zinc-600"}
          style={{ animationDelay: `${i * 150}ms` }}
        />
      ))}

      {/* blocked way out to the cloud */}
      <line x1={server.x + 70} y1={server.y} x2="470" y2={server.y} strokeWidth="3" strokeDasharray="2 9" strokeLinecap="round" className="stroke-zinc-400 dark:stroke-zinc-600" />
      <g transform={`translate(470 ${server.y})`}>
        <circle r="15" className="fill-background stroke-zinc-400 dark:stroke-zinc-500" strokeWidth="2" />
        <path d="M-6 -6 L6 6 M6 -6 L-6 6" strokeWidth="3" strokeLinecap="round" className="stroke-zinc-500" />
      </g>
      <g transform="translate(540 206)" className="fill-zinc-300 dark:fill-zinc-700">
        <path d="M-42 18 a20 20 0 0 1 4 -39 a28 28 0 0 1 52 -6 a20 20 0 0 1 22 26 a14 14 0 0 1 -6 19 z" />
      </g>
      <text x="540" y="262" textAnchor="middle" fontSize="15" className="fill-muted-foreground">{t("vte_d_cloud")}</text>
      <text x="540" y="282" textAnchor="middle" fontSize="15" fontWeight="600" className="fill-foreground">{t("vte_d_cloud2")}</text>

      {/* the office server */}
      <g transform={`translate(${server.x - 70} ${server.y - 54})`}>
        <rect width="140" height="108" rx="16" className="fill-[#141414] stroke-white/[0.14] dark:fill-[#1c1c22] dark:stroke-white/25" />
        <rect x="50" y="12" width="40" height="40" rx="9" className="fill-[#1f1f22] dark:fill-[#2a2a31]" />
        <image href="/products/voicetecx-mark.svg" x="50" y="12" width="40" height="40" />
        <text x="70" y="76" textAnchor="middle" fontSize="16" fontWeight="600" fill="#fff">{t("vte_d_server")}</text>
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={50 + i * 20} cy="93" r="3.5" fill={i === 0 ? "#28c840" : "#8c52ff"} className={i === 0 ? undefined : "motion-safe:animate-[vte-dot_1.6s_ease-in-out_infinite]"} style={{ animationDelay: `${i * 300}ms` }} />
        ))}
      </g>

      {/* the computers */}
      {devices.map((d, i) => (
        <g key={i} transform={`translate(${d.x} ${d.y})`}>
          {d.kind === "mac" ? (
            <>
              <rect x="-44" y="-34" width="88" height="56" rx="7" fill="#0b0b0c" stroke="rgba(255,255,255,0.14)" />
              <rect x="-39" y="-29" width="78" height="46" rx="3" className="fill-[#f5f5f7] dark:fill-[#2c2c2e]" />
              {/* SkyTecx's icon is the face •‿• on its dark pill (Niko, 2026-12-22) */}
              <rect x="-16" y="-14" width="32" height="16" rx="8" fill="#1c1530" />
              <SkyFaceMark className="text-white" x={-9.5} y={-10} width={19} height={8} />
              <path d="M-54 22 H54 L48 30 H-48 Z" className="fill-zinc-400 dark:fill-zinc-500" />
              <text y="54" textAnchor="middle" fontSize="15" className="fill-foreground">Mac</text>
            </>
          ) : (
            <g opacity="0.6">
              <rect x="-44" y="-36" width="88" height="58" rx="5" className="fill-zinc-400 dark:fill-zinc-600" />
              <rect x="-39" y="-31" width="78" height="48" rx="2" className="fill-[#f5f5f7] dark:fill-[#2c2c2e]" />
              <path d="M-8 22 H8 L12 32 H-12 Z" className="fill-zinc-400 dark:fill-zinc-600" />
              <text y="54" textAnchor="middle" fontSize="15" className="fill-foreground">{t("vte_d_pc")}</text>
            </g>
          )}
        </g>
      ))}
    </svg>
  )
}

/**
 * The page on the family layout (Niko, 2026-12-23: SkyTecx and VoiceTecx Enterprise read as members of the same family
 * as BizMap): the hero lock-up with the office diagram, then the page's own chapters in the family's frame
 * (StoryChapter), staff per server as the hairline list, the questions, and the closing band.
 */
export function VoiceTecxEnterprise({ spec = productSpec("voicetecx-enterprise")! }: { spec?: ProductSpec }) {
  const { t, language } = useLanguage()
  return (
    <ProductStoryPage
      spec={spec}
      hero={{ art: <OfficeDiagram /> }}
      chapters={
        <>
          {/* Who it is for */}
          <StoryChapter title={t("vte_who_t")} lead={t("vte_who_d")} tone="muted">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {WHO.map(({ icon: Icon, title, body }) => (
                <article key={title} className="rounded-3xl bg-card border border-border p-6">
                  <Icon className="h-7 w-7 text-primary mb-4" strokeWidth={1.75} aria-hidden="true" />
                  <h3 className="text-lg font-semibold text-foreground mb-1">{t(title)}</h3>
                  <p className="text-sm text-muted-foreground">{t(body)}</p>
                </article>
              ))}
            </div>
          </StoryChapter>

          {/* What the team gets */}
          <StoryChapter title={t("vte_f_t")} lead={t("vte_f_d")}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {FEATURES.map(({ icon: Icon, title, body, soon }) => (
                <article key={title} className={`rounded-3xl bg-muted p-6 ${soon ? "opacity-80" : ""}`}>
                  <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <h3 className="text-lg font-semibold text-foreground mb-1.5">
                    {t(title)}
                    {soon && (
                      <span className="ml-2 align-middle rounded-full border border-border px-2 py-0.5 text-xs font-medium text-muted-foreground whitespace-nowrap">
                        {t("vte_soon")}
                      </span>
                    )}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{t(body)}</p>
                </article>
              ))}
            </div>
          </StoryChapter>

          {/* Part of CoreTecx: the voice input for the AI system on the same server */}
          <StoryChapter id="coretecx" title={t("vte_dt_t")} lead={t("vte_dt_d")} kicker={t("vte_part_of")} tone="muted">
            <div className="rounded-3xl border-2 border-dashed border-primary/40 p-4 md:p-6">
              <p className="mb-4 text-sm font-semibold text-primary">{t("vte_dt_box")}</p>
              <ol className="flex flex-col md:flex-row md:items-stretch gap-3">
                {FLOW.map(({ icon: Icon, title, body, soon }, i) => (
                  <li key={title} className="contents">
                    {i > 0 && (
                      <span className="flex items-center justify-center text-primary" aria-hidden="true">
                        <ArrowDown className="h-5 w-5 md:hidden" />
                        <ArrowRight className="hidden h-5 w-5 md:block" />
                      </span>
                    )}
                    <div className={`flex-1 rounded-2xl border p-5 ${i === 2 ? "border-[#16151c] bg-[#16151c] text-white" : "border-border bg-card"}`}>
                      <Icon className="h-7 w-7 mb-3 text-primary" strokeWidth={1.75} aria-hidden="true" />
                      <h3 className={`text-lg font-semibold mb-1 ${i === 2 ? "text-white" : "text-foreground"}`}>
                        {t(title)}
                        {soon && (
                          <span className="ml-2 align-middle rounded-full border border-white/25 px-2 py-0.5 text-xs font-medium text-white/70">{t("vte_soon")}</span>
                        )}
                      </h3>
                      <p className={`text-sm leading-relaxed ${i === 2 ? "text-white/70" : "text-muted-foreground"}`}>{t(body)}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <p className="mt-6 text-center text-sm text-muted-foreground">{t("vte_dt_note")}</p>
            <p className="mt-4 text-center">
              <a href={localPath("/products/coretecx", language)} className="inline-block text-sm font-semibold text-primary hover:underline">{t("vte_dt_link")} ›</a>
            </p>
          </StoryChapter>

          {/* How it runs */}
          <StoryChapter title={t("vte_how_t")} lead={t("vte_how_d")}>
            <ol className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {STEPS.map(({ title, body }, i) => (
                <li key={title} className="rounded-3xl bg-muted p-6 md:p-8">
                  <span className="mb-4 flex h-9 w-9 items-center justify-center rounded-full bg-primary text-white font-semibold tabular-nums">{i + 1}</span>
                  <h3 className="text-lg font-semibold text-foreground mb-1.5">{t(title)}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{t(body)}</p>
                </li>
              ))}
            </ol>
          </StoryChapter>

          {/* Pilot */}
          <StoryChapter
            id="pilot"
            tone="dark"
            title={t("vte_pilot_t")}
            lead={t("vte_pilot_d")}
            kicker={
              <span className="inline-flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-primary motion-safe:animate-pulse" aria-hidden="true" />
                {t("vte_status")}
              </span>
            }
          >
            <div className="mx-auto grid max-w-4xl grid-cols-2 md:grid-cols-3 gap-4">
              {([
                ["5", "vte_pilot_seats"],
                ["30", "vte_pilot_days"],
              ] as const).map(([n, label]) => (
                <div key={label} className="rounded-3xl bg-[#2a2833] p-6 md:p-8">
                  <p className="text-5xl md:text-6xl font-semibold text-white tabular-nums">{n}</p>
                  <p className="mt-1 text-white/70">{t(label)}</p>
                </div>
              ))}
              <div className="col-span-2 md:col-span-1 flex items-center gap-3 rounded-3xl bg-[#2a2833] p-6 text-white/80">
                <ServerCog className="h-6 w-6 shrink-0 text-primary" strokeWidth={1.75} aria-hidden="true" />
                <span className="text-sm">{t("vte_pilot_hw")}</span>
              </div>
            </div>
            <p className="mt-8 text-center text-base text-white/60">{t("vte_price")}</p>
            <div className="mt-8 flex justify-center">
              <a href={PILOT} className={pageButton(true, true)}>{t("vte_cta_pilot")}</a>
            </div>
          </StoryChapter>
        </>
      }
      afterSpecs={
        <>
          {/* Server sizing as the spec list: estimates, labelled as such */}
          <StoryList
            id="sizing"
            title={t("vte_size_t")}
            lead={t("vte_size_d")}
            rows={SIZING.map(({ machine, staff }) => [
              machine,
              <span key={machine} className="whitespace-nowrap">
                {t("vte_size_about")} <span className="font-semibold tabular-nums">{staff}</span> {t("vte_size_staff")}
              </span>,
            ])}
            note={
              <>
                <span className="mr-2 inline-block rounded-full border border-border px-2 py-0.5 text-xs font-medium whitespace-nowrap">
                  {t("vte_size_est")}
                </span>
                {t("vte_size_note")}
              </>
            }
          />
          <StoryFaq
            id="faq"
            title={t("vte_faq_t")}
            items={FAQ.map(({ q, a }) => ({ q: t(q), a: t(a) }))}
            after={<p className="text-sm text-muted-foreground">{t("vte_note")}</p>}
          />
        </>
      }
      closing={{}}
    />
  )
}
