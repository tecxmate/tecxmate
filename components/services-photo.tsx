"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { Check } from "lucide-react"
import type { Service } from "@/lib/services"

/**
 * A photo with a small card of the tool at work, as on the VoiceTecx page (Niko, 2026-12-28: "so that it looks lively").
 * The card's lines come in one after the other when the photo is in view, once. Without JavaScript or with reduced
 * motion everything simply stands there. Photos and their sources: public/services/CREDITS.md.
 */
type Lang = "en" | "zh"

export function ServicePhoto({ file, alt, first, right, children }: { file: string; alt: string; first?: boolean; /** the card stands on the right, clear of what the photo shows */ right?: boolean; children?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<"still" | "wait" | "in">("still")
  useEffect(() => {
    const el = ref.current
    if (!el || !children || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    if (el.getBoundingClientRect().top > window.innerHeight) setState("wait")
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setState("in"); io.disconnect() } }, { threshold: 0.45 })
    io.observe(el)
    return () => io.disconnect()
  }, [children])
  return (
    <div ref={ref} className="svc-photo relative" data-state={state}>
      <img
        src={`/services/${file}.webp`}
        srcSet={`/services/${file}-900.webp 900w, /services/${file}.webp 1800w`}
        sizes="(min-width: 768px) 50vw, 100vw"
        alt={alt}
        width={1800}
        height={1200}
        loading={first ? "eager" : "lazy"}
        fetchPriority={first ? "high" : undefined}
        className="block aspect-[3/2] w-full object-cover"
      />
      {children && <div aria-hidden="true" className={`svc-card absolute bottom-4 ${right ? "right-4 md:right-6" : "left-4 md:left-6"} w-[15.5rem] rounded-xl bg-white/95 p-4 text-[15px] leading-snug text-[#1d1d1f] md:bottom-6 md:w-64`}>{children}</div>}
    </div>
  )
}

const Tick = () => <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#8c52ff] text-white"><Check className="h-3 w-3" strokeWidth={3.5} /></span>
const Line = ({ n, className = "", children }: { n: number; className?: string; children: ReactNode }) => <div className={`svc-line ${className}`} style={{ transitionDelay: `${0.35 + n * 0.55}s` }}>{children}</div>

const LIST = {
  zh: ["訪談同仁", "選出第一個流程", "一起開發、試用", "交接給您的團隊"],
  en: ["Staff interviewed", "First process chosen", "Built and tried together", "Handed to your team"],
}
const WORDS = {
  zh: { ask: "A 供應商的付款條件是什麼？", answer: "月結 60 天。", source: "供應商合約.pdf", form: "表單回覆", rows: "已寫入試算表", weekly: "每週報表", drive: "已存到雲端硬碟", scan: "掃描入庫", drums: "24 桶", erp: "ERP 庫存", report: "庫存報表", done: "已更新", app: "現場檢查", photo: "照片 3 張", sent: "已送出給主管" },
  en: { ask: "What are supplier A's payment terms?", answer: "60 days after month end.", source: "Supplier contract.pdf", form: "Form entry", rows: "In Sheets", weekly: "Weekly report", drive: "In Drive", scan: "Goods scanned in", drums: "24 drums", erp: "ERP stock", report: "Stock report", done: "Updated", app: "Site check", photo: "3 photos", sent: "Sent to the manager" },
}

/** What the card on each photo shows. An example of the tool, not a customer's screen. */
export function ServiceCard({ id, lang }: { id: Service["id"]; lang: Lang }) {
  const w = WORDS[lang]
  if (id === "forward-deployed")
    return <div className="space-y-2.5">{LIST[lang].map((x, i) => <Line key={x} n={i} className="flex items-center gap-2.5 font-medium"><Tick />{x}</Line>)}</div>
  if (id === "on-premises-ai")
    return (
      <div className="space-y-2.5">
        <Line n={0} className="mr-8 rounded-lg bg-[#ebebee] px-3 py-2">{w.ask}</Line>
        <Line n={1.6} className="ml-8 rounded-lg bg-[#8c52ff] px-3 py-2 text-white">{w.answer}<span className="mt-1 block text-[13px] text-white/85">{w.source}</span></Line>
      </div>
    )
  if (id === "ai-workflow")
    return (
      <div className="space-y-2.5">
        <Line n={0} className="flex items-center justify-between gap-3"><span className="text-[#5f5e6b]">{w.form}</span><span className="flex items-center gap-2 font-semibold">{w.rows}<Tick /></span></Line>
        <Line n={1} className="flex items-center justify-between gap-3"><span className="text-[#5f5e6b]">{w.weekly}</span><span className="flex items-center gap-2 font-semibold">{w.drive}<Tick /></span></Line>
      </div>
    )
  if (id === "system-integration")
    return (
      <div className="space-y-2.5">
        <Line n={0} className="flex justify-between gap-3"><span className="text-[#5f5e6b]">{w.scan}</span><span className="font-semibold">{w.drums}</span></Line>
        <Line n={1} className="flex items-center justify-between gap-3"><span className="text-[#5f5e6b]">{w.erp}</span><span className="flex items-center gap-2 font-semibold">{w.done}<Tick /></span></Line>
        <Line n={2} className="flex items-center justify-between gap-3"><span className="text-[#5f5e6b]">{w.report}</span><span className="flex items-center gap-2 font-semibold">{w.done}<Tick /></span></Line>
      </div>
    )
  return (
    <div className="space-y-2.5">
      <Line n={0} className="flex justify-between gap-3"><span className="font-semibold">{w.app}</span><span className="text-[#5f5e6b]">{w.photo}</span></Line>
      <Line n={0.7} className="flex gap-2">{[0, 1, 2].map((i) => <span key={i} className={`h-12 flex-1 rounded ${["bg-[#d9c9ff]", "bg-[#b89aff]", "bg-[#ebebee]"][i]}`} />)}</Line>
      <Line n={1.8} className="flex items-center gap-2.5 font-medium"><Tick />{w.sent}</Line>
    </div>
  )
}
