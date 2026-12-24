"use client"

import { useLanguage } from "@/components/language-provider"

type Bi = { en: string; zh: string }
const b = (en: string, zh: string): Bi => ({ en, zh })

// From the app's own release notes (tecxmate/voicetecx "Release x.y.z" commits and the update feed's dates). Newest first;
// only what people notice. Add an entry when a new Mac version is published.
const RELEASES: { version: string; date: Bi; notes: Bi[] }[] = [
  {
    version: "1.0.10",
    date: b("25 December 2026", "2026 年 12 月 25 日"),
    notes: [
      b("A new first run: Sky helps you choose a language, turn on the two permissions, and type your first sentence. To see it again, choose Lessons… in the menu bar.", "全新的開始畫面：Sky 陪你選語言、打開兩個權限，並打出第一句話。想再看一次，請在選單列選「教學⋯」。"),
      b("Sky has a new look, and its cat ears stand up while it listens. Choose the colour you like.", "Sky 換了新造型，聽你說話時會豎起貓耳朵，還可以選你喜歡的顏色。"),
      b("Chinese needs a smaller first download: about 2.5 GB, with English included.", "中文的第一次下載變小了：約 2.5 GB，含英文。"),
      b("Room noise is no longer typed. When a recording is very quiet, SkyTecx shows the text with a Copy button.", "不會再把環境噪音打成字。聲音很小時，SkyTecx 會先顯示文字，讓你自己按「複製」。"),
      b("If the microphone disconnects while you speak, the words you already said are kept.", "說話途中麥克風斷線時，已經說的內容會保留下來。"),
      b("If the speech engine stops, it starts again, and Try again writes the same recording.", "語音引擎停止時會自動重新啟動，按「再試一次」就能重寫同一段錄音。"),
      b("Text you speak into a password field is never typed there, and stays out of History.", "在密碼欄位說的內容不會打進去，也不會存進歷史紀錄。"),
      b("Clipboard history is off until you turn it on. If your Mac already has a list, it stays on.", "剪貼簿紀錄預設關閉，由你決定是否開啟。如果 Mac 裡已有紀錄，則會維持開啟。"),
      b("Fixed: the app could freeze while AirPods were connecting.", "修正：連接 AirPods 時，App 可能會停住。"),
    ],
  },
  {
    version: "1.0.9",
    date: b("23 December 2026", "2026 年 12 月 23 日"),
    notes: [
      b("Models and updates now come from TECXMATE's own download page.", "模型與更新改由 TECXMATE 自己的下載頁面提供。"),
    ],
  },
  {
    version: "1.0.8",
    date: b("23 December 2026", "2026 年 12 月 23 日"),
    notes: [
      b("Taiwanese (台語) uses a smaller model: 1.08 GB instead of 1.66 GB.", "台語改用較小的模型：1.08 GB，原為 1.66 GB。"),
      b("Settings shows who made each model, and explains privacy more clearly.", "「設定」標示每個模型的開發者，隱私說明也更清楚。"),
    ],
  },
  {
    version: "1.0.7",
    date: b("23 December 2026", "2026 年 12 月 23 日"),
    notes: [
      b("Speak Taiwanese (台語), as a preview. It writes Mandarin characters.", "可以說台語了（預覽），會寫成華語文字。"),
      b("While you record, the notch and the menu bar always show it, even when an agent is working.", "錄音時，瀏海和選單列一定會顯示，即使 AI 助理正在工作。"),
      b("The •‿• icon is now purple.", "•‿• 圖示改為紫色。"),
    ],
  },
  {
    version: "1.0.6",
    date: b("23 December 2026", "2026 年 12 月 23 日"),
    notes: [
      b("Voice Typing settings put Language, Model and Shortcut at the top.", "「語音輸入」設定把語言、模型與快捷鍵放在最上方。"),
    ],
  },
  {
    version: "1.0.5",
    date: b("23 December 2026", "2026 年 12 月 23 日"),
    notes: [
      b("Sound Effects are easier to find, in the menu and in Settings.", "「音效」更容易找到，選單和設定裡都有。"),
    ],
  },
  {
    version: "1.0.4",
    date: b("23 December 2026", "2026 年 12 月 23 日"),
    notes: [
      b("Fixed: models downloading again, losing the microphone, and Hey Sky's camera.", "修正：重複下載模型、麥克風中斷，以及 Hey Sky 的攝影機。"),
      b("Feedback you send no longer includes your microphone's name.", "傳送意見回饋時，不再包含你的麥克風名稱。"),
    ],
  },
  {
    version: "1.0.3",
    date: b("23 December 2026", "2026 年 12 月 23 日"),
    notes: [
      b("Choose the Chinese model from Quick Settings in the menu: VoiceTecx-zh-TW, or the smaller Light.", "可在選單的「快速設定」選擇中文模型：VoiceTecx-zh-TW，或較小的 Light。"),
      b("The •‿• face now always shows in the menu bar.", "選單列現在一直顯示 •‿• 表情。"),
      b("If you say nothing after a reply, the conversation ends quietly, with no error message.", "回覆後如果你沒有說話，對話會安靜結束，不再顯示錯誤訊息。"),
      b("Fixed: the Voice Typing shortcut shows correctly in the menu.", "修正：選單中的語音輸入快速鍵顯示正確。"),
    ],
  },
  {
    version: "1.0.2",
    date: b("23 December 2026", "2026 年 12 月 23 日"),
    notes: [
      b("300 free minutes a month after your first week, up from 30.", "第一週之後，每月免費時間從 30 分鐘增加到 300 分鐘。"),
      b("See how many free minutes you have used, and when they reset.", "可以看到已用的免費時間，以及何時重新計算。"),
      b("A smaller Chinese model, Light, for Macs with less space. Choose it in Settings › Voice Typing.", "新增較小的中文模型 Light，適合空間較少的 Mac。可在「設定 › 語音輸入」選擇。"),
      b("Search your clipboard history, and click an item to copy it again.", "可以搜尋剪貼簿紀錄，點一下就能再次複製。"),
    ],
  },
  {
    version: "1.0.1",
    date: b("23 December 2026", "2026 年 12 月 23 日"),
    notes: [
      b("The new •‿• icon.", "全新的 •‿• 圖示。"),
      b("Fixed: time marks no longer appear in your text.", "修正：文字裡不再出現時間標記。"),
    ],
  },
  {
    version: "1.0",
    date: b("22 December 2026", "2026 年 12 月 22 日"),
    notes: [
      b("VoiceTecx is now SkyTecx.", "VoiceTecx 改名為 SkyTecx。"),
      b("Talk with Claude Code, OpenAI Codex and Google Antigravity, and hear their replies.", "可以跟 Claude Code、OpenAI Codex、Google Antigravity 說話，並聽它們回覆。"),
      b("Start by saying “Hey Sky” (needs macOS 26, off until you turn it on).", "說「Hey Sky」就能開始（需要 macOS 26，預設關閉）。"),
      b("15 more languages to try, as a preview.", "新增 15 種語言試用。"),
    ],
  },
]

/** SkyTecx for Mac, version by version. */
export function SkyTecxWhatsNew() {
  const { language } = useLanguage()
  const l = language === "zh" ? "zh" : "en"
  return (
    <div className="container px-4 md:px-6 max-w-3xl pt-28 pb-20 md:pt-32 md:pb-24">
      <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-foreground">{l === "zh" ? "SkyTecx 新功能" : "What's new in SkyTecx"}</h1>
      <p className="mt-4 text-lg text-muted-foreground">
        {l === "zh" ? "Mac 版。要更新，請打開「設定 › 一般」，按「更新」。" : "For Mac. To update, open Settings › General and choose Updates."}
      </p>
      {RELEASES.map((r) => (
        <section key={r.version} className="mt-10 border-t border-border pt-8">
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">{r.version}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{r.date[l]}</p>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-foreground">
            {r.notes.map((n) => <li key={n.en}>{n[l]}</li>)}
          </ul>
        </section>
      ))}
    </div>
  )
}
