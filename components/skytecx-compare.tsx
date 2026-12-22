"use client"

import { useLanguage } from "@/components/language-provider"

// Niko, 2026-12-20: "it shall compare features between all these computer use agentic tools between openai claude
// nvidia freefall". Facts as of 20 December 2026 from each maker's announcement and press coverage (OpenAI Skydive,
// 14 Dec; Claude quick write, 17 Dec; Freefall 0.3.0 README, 17 Dec; NVIDIA NOCA, 16–18 Dec). Only what we could
// check: anything not stated publicly says so. Update the date when a cell changes.

type Bi = { en: string; zh: string }
const b = (en: string, zh: string): Bi => ({ en, zh })

// Each maker's own colour on its column's head (Niko, 2026-12-20: "color code this table with company theme colors"):
// TECXMATE purple (#8c52ff, the site primary), OpenAI green, Anthropic clay, NVIDIA green; Freefall has no published colour, so neutral.
const TOOLS: { name: string; by: Bi; color: string; us?: boolean }[] = [
  { name: "SkyTecx", by: b("TECXMATE", "TECXMATE"), color: "hsl(var(--primary))", us: true },
  { name: "Skydive", by: b("OpenAI, in ChatGPT for Mac", "OpenAI，ChatGPT Mac 版"), color: "#10a37f" },
  { name: "Claude", by: b("Anthropic: voice mode, quick write, computer use", "Anthropic：語音模式、quick write、電腦操作"), color: "#d97757" },
  { name: "Freefall", by: b("Open source (MIT)", "開源（MIT）"), color: "#64748b" },
  { name: "NOCA", by: b("NVIDIA, open source (Apache 2.0)", "NVIDIA，開源（Apache 2.0）"), color: "#76b900" },
]

const YES = b("Yes", "有")
const NO = b("No", "沒有")
const NS = b("Not stated", "未公開")

// rank: 2 better (bold, in the maker's colour), 1 in between, 0 worse or not public (faint) (Niko, 2026-12-20:
// "color bold means better, faint means worse")
type Rank = 0 | 1 | 2
const ROWS: { label: Bi; cells: Bi[]; rank: Rank[] }[] = [
  {
    label: b("Voice typing in any app", "任何 App 都能語音輸入"),
    cells: [YES, NS, b("Yes (beta)", "有（測試版）"), NS, NO],
    rank: [2, 0, 2, 0, 0],
  },
  {
    label: b("Talk with your coding agents", "用聲音和程式助理對話"),
    cells: [
      b("Claude Code, OpenAI Codex and Google Antigravity: replies read aloud, answer by voice", "Claude Code、OpenAI Codex、Google Antigravity：朗讀回覆、用聲音回答"),
      b("ChatGPT and Codex", "ChatGPT 與 Codex"),
      b("Claude apps; not in Claude Code", "Claude App；Claude Code 不支援"),
      NS,
      NO,
    ],
    rank: [2, 2, 1, 0, 0],
  },
  {
    label: b("Several sessions at once", "同時多個工作階段"),
    cells: [b("Yes: each says its project's name", "有：每個都會先說專案名稱"), NS, NS, NS, NS],
    rank: [2, 0, 0, 0, 0],
  },
  {
    label: b("Operates your computer (clicks, types)", "操作你的電腦（點擊、輸入）"),
    cells: [
      // Not this one: you talk with your AI and it does the work (Niko, 2026-12-22: not stable enough to take over).
      b("No: your AI does the work, you talk with it", "不會：由你的 AI 動手，你跟它對話"),
      b("Yes, live screen video", "有，即時畫面串流"),
      b("Yes (beta, in Cowork and Claude Code)", "有（測試版，在 Cowork 與 Claude Code）"),
      YES,
      b("Yes, on a separate machine", "有，在另一台機器上"),
    ],
    rank: [0, 2, 1, 2, 1],
  },
  {
    label: b("Speech recognized on your Mac", "語音在你的 Mac 上辨識"),
    cells: [YES, b("No, streamed to OpenAI", "沒有，傳送到 OpenAI"), b("No, reported", "沒有（據報導）"), b("Depends on the model you pick", "依你選的模型而定"), NS],
    rank: [2, 0, 0, 1, 0],
  },
  {
    label: b("Speech model made for Traditional Chinese", "專為繁體中文打造的語音模型"),
    cells: [b("Yes: VoiceTecx-zh-TW, our own Traditional Chinese model, fine-tuned from MediaTek's Breeze-ASR-25", "有：VoiceTecx-zh-TW，我們自己的繁體中文模型，以聯發科 Breeze-ASR-25 微調而成"), NO, NO, NO, NO],
    rank: [2, 0, 0, 0, 0],
  },
  {
    label: b("Which AI", "使用哪個 AI"),
    cells: [
      b("Yours: Claude Code, OpenAI Codex, or Google Antigravity", "你自己的：Claude Code、OpenAI Codex 或 Google Antigravity"),
      b("OpenAI only", "只有 OpenAI"),
      b("Claude only", "只有 Claude"),
      b("OpenAI, Anthropic, Gemini, OpenRouter or a local model", "OpenAI、Anthropic、Gemini、OpenRouter 或本機模型"),
      b("A toolkit for developers", "給開發者的工具組"),
    ],
    rank: [2, 0, 0, 2, 1],
  },
  {
    label: b("Mac needed", "Mac 需求"),
    cells: [
      b("macOS 14+, Apple silicon", "macOS 14 以上，Apple 晶片"),
      b("macOS 26+", "macOS 26 以上"),
      b("macOS 14+ for dictation", "語音輸入需 macOS 14 以上"),
      b("macOS 14+, Apple silicon; Windows and Linux in preview", "macOS 14 以上，Apple 晶片；Windows、Linux 預覽版"),
      b("Not a Mac app", "不是 Mac App"),
    ],
    rank: [2, 0, 2, 2, 0],
  },
  {
    label: b("Price", "價格"),
    cells: [
      b("Free public beta", "免費公開測試"),
      b("ChatGPT Pro or Business Premium", "ChatGPT Pro 或 Business Premium"),
      b("Dictation free; computer use on paid plans", "語音輸入免費；電腦操作需付費方案"),
      b("Free; you pay your AI provider", "免費；AI 費用另計"),
      b("Free", "免費"),
    ],
    rank: [2, 0, 1, 1, 2],
  },
]

/** How SkyTecx compares with the voice and computer-use agents of December 2026. */
export function SkyTecxCompare() {
  const { language } = useLanguage()
  const l = language === "zh" ? "zh" : "en"
  return (
    <section id="compare" className="py-20 md:py-28 scroll-mt-28">
      <div className="container px-4 md:px-6 max-w-6xl">
        <h2 className="text-4xl md:text-5xl font-semibold tracking-tight text-foreground text-center">
          {l === "zh" ? "和其他語音與電腦操作 AI 比較" : "How SkyTecx compares"}
        </h2>
        <p className="mt-4 text-lg text-muted-foreground text-center max-w-3xl mx-auto">
          {l === "zh"
            ? "SkyTecx 是你和各種 AI 之間的聲音介面，語音在你的 Mac 上處理；其他工具多半是單一 AI 自己的功能。"
            : "SkyTecx is the voice between you and the AI you already use, with your speech handled on your Mac. Most others are one AI's own feature."}
        </p>
        <div className="mt-12 overflow-x-auto rounded-3xl border border-border bg-card">
          <table className="w-full min-w-[56rem] table-fixed text-sm">
            {/* equal columns, so the makers line up and no one column takes the room (Niko, 2026-12-20: "table
                alignment not the best") */}
            <colgroup>
              <col className="w-[16%]" />
              {TOOLS.map((t) => (
                <col key={t.name} className="w-[16.8%]" />
              ))}
            </colgroup>
            <thead>
              <tr className="border-b border-border">
                <th scope="col" className="p-4 text-left align-top font-medium text-muted-foreground" />
                {TOOLS.map((t) => (
                  // names on one line and makers on the next, all from the top (Niko, 2026-12-20: "align the top app name and
                  // company names"); a bar in the maker's colour above each
                  <th key={t.name} scope="col" className={`p-4 pt-0 text-left align-top ${t.us ? "bg-primary/5" : ""}`}>
                    <span className="block h-1 -mx-4 mb-4 rounded-b" style={{ backgroundColor: t.color }} aria-hidden="true" />
                    <span className="block text-base font-semibold" style={{ color: t.color }}>{t.name}</span>
                    <span className="block mt-0.5 text-xs font-normal text-muted-foreground">{t.by[l]}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROWS.map((r) => (
                <tr key={r.label.en} className="border-b border-border last:border-0">
                  <th scope="row" className="p-4 text-left align-top font-medium text-foreground">{r.label[l]}</th>
                  {r.cells.map((c, i) => (
                    <td
                      key={TOOLS[i].name}
                      className={`p-4 align-top ${TOOLS[i].us ? "bg-primary/5" : ""} ${
                        r.rank[i] === 2 ? "font-semibold" : r.rank[i] === 1 ? "text-foreground/80" : "text-muted-foreground/50"
                      }`}
                      style={r.rank[i] === 2 ? { color: TOOLS[i].color } : undefined}
                    >
                      {c[l]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-xs text-muted-foreground max-w-4xl">
          {l === "zh"
            ? "粗體彩色表示較好，淡色表示較弱或未公開。截至 2026 年 12 月 20 日，依各公司公告與媒體報導整理；未公開的項目標為「未公開」。各名稱為其所有者的商標，TECXMATE 與它們沒有合作或背書關係。"
            : "Bold and coloured: better; faint: weaker or not public. As of 20 December 2026, from each maker's announcements and press coverage; what isn't public is marked “Not stated”. Names are trademarks of their owners; TECXMATE is not affiliated with or endorsed by them."}
        </p>
      </div>
    </section>
  )
}
