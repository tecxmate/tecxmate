"use client"

import { useLanguage } from "@/components/language-provider"

type Bi = { en: string; zh: string }
const b = (en: string, zh: string): Bi => ({ en, zh })

// From the app's own release notes (tecxmate/voicetecx "Release x.y.z" commits and the update feed's dates). Newest first;
// only what people notice. Add an entry when a new Mac version is published.
const RELEASES: { version: string; date: Bi; notes: Bi[] }[] = [
  {
    // Draft: the PM completes it with the release candidate (target 15 January 2027); the release day has no fixed date, so it is written [release day].
    version: "1.0.12",
    date: b("[release day]", "［發布日］"),
    notes: [
      b("The app is called VoiceTecx again (it was SkyTecx). It is the same app, with nothing to install again. Your words, history and settings stay.", "App 名稱改回 VoiceTecx（原本是 SkyTecx）。是同一個 App，不用重新安裝，你的常用詞、紀錄和設定都還在。"),
      b("Voice typing has no monthly limit any more (it was 300 minutes).", "語音輸入不再有每月上限（原本是 300 分鐘）。"),
      b("VoiceTecx now sits in the menu bar in the colour you picked, and turns orange while recording.", "VoiceTecx 現在以你選的顏色住在選單列，錄音時會變成橘色。"),
      b("If you use the notch, messages are now a band along the menu bar and no longer cover browser tabs.", "如果你用瀏海，通知改成選單列上的一條橫列，不再擋住瀏覽器分頁。"),
      b("“Hey Sky” no longer works. To start hands-free, say “Computer” or 「電腦」, in either language (needs macOS 26, off until you turn it on).", "「Hey Sky」不再適用。免手動開始改說「電腦」或「Computer」，中英文都能用（需要 macOS 26，預設關閉）。"),
      b("The coding agent connection and the professional word lists will be part of Premium. If you already use them, you keep them until Premium opens; new users don't see them.", "連接 coding agent 與專業詞庫之後屬於 Premium。已經在用的人，在 Premium 開放前可以繼續用；新使用者不會看到。"),
      b("More reliable: what you said is still written if the microphone hangs, and short voice typing on web pages is not taken for a meeting.", "更可靠：麥克風卡住時，已說的話仍會寫出來；在網頁上短短的語音輸入不會被當成會議。"),
    ],
  },
  {
    version: "1.0.11",
    date: b("26 December 2026", "2026 年 12 月 26 日"),
    notes: [
      b("Downloading the language files is steadier: if one address is blocked, VoiceTecx tries another, and it continues when your network is back.", "下載語言檔更穩定：某個下載位址連不上時會改用另一個，網路恢復後會繼續下載。"),
      b("Safer sending: a take that was too quiet, too short or failed can no longer make the next one press Return by itself.", "更安全的送出：前一段太小聲、太短或失敗時，下一段不會再自動按下 Return。"),
      b("“Don't keep” now also removes your dictated texts from clipboard history.", "選擇「不保存」時，也會從剪貼簿紀錄中移除你說的文字。"),
      b("If you delete the English model, it stays deleted until you download it again.", "刪除英文模型後不會自動重新下載，要用時再下載即可。"),
      b("Text on VoiceTecx's colours is easier to read.", "VoiceTecx 各種顏色上的文字更清楚易讀。"),
    ],
  },
  {
    version: "1.0.10",
    date: b("25 December 2026", "2026 年 12 月 25 日"),
    notes: [
      b("A new, shorter first run: the app helps you set up, then teaches you to speak and type in one lesson.", "全新、更短的初次設定：App 帶你完成設定，再用一堂課教你用說的打字。"),
      b("VoiceTecx has a new look, in five colours. Pick the one you like.", "VoiceTecx 有了新造型，還有五種顏色，選你喜歡的。"),
      b("A smaller download for Chinese: 2.53 GB instead of 4.47 GB, English included.", "中文下載檔變小了：2.53 GB（原為 4.47 GB），含英文。"),
      b("Room noise is no longer typed as words, and what you said is kept if the microphone disconnects.", "環境噪音不再被打成字；麥克風中斷時，會保留你已經說的內容。"),
      b("Nothing is pasted into or kept from password fields.", "不會在密碼欄位貼上文字，也不會保留其中的內容。"),
      b("Clipboard history is off on new installs until you turn it on.", "新安裝時，剪貼簿紀錄預設為關閉，由你決定是否開啟。"),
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
      b("Fixed: models downloading again, losing the microphone, and the camera of the hands-free start.", "修正：重複下載模型、麥克風中斷，以及免動手啟動時的攝影機。"),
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
      b("Start by voice, hands-free (needs macOS 26, off until you turn it on).", "用說的就能開始，不必動手（需要 macOS 26，預設關閉）。"),
      b("15 more languages to try, as a preview.", "新增 15 種語言試用。"),
    ],
  },
]

/** VoiceTecx for Mac, version by version. */
export function SkyTecxWhatsNew() {
  const { language } = useLanguage()
  const l = language === "zh" ? "zh" : "en"
  return (
    <div className="container px-4 md:px-6 max-w-3xl pt-28 pb-20 md:pt-32 md:pb-24">
      <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-foreground">{l === "zh" ? "VoiceTecx 新功能" : "What's new in VoiceTecx"}</h1>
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
