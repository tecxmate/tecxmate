"use client"

import { pageButton } from "@/components/ui/page-button"
import { localPath } from "@/lib/local-path"
import { Mail, MessageCircle } from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { company } from "@/lib/company"
import { WINDOWS_PAUSED } from "@/lib/product-specs"

// The facts come from the app itself (tecxmate/voicetecx Settings and permission screens, NOTES-FOR-CLOUD.md 2026-12-22)
// and the Windows zip's README.txt. When the app changes, change them here.
type Bi = { en: string; zh: string }
type Item = { q: Bi; steps?: Bi[]; a?: Bi; link?: { href: string; label: Bi } }
const b = (en: string, zh: string): Bi => ({ en, zh })

const GROUPS: { id: string; title: Bi; items: Item[] }[] = [
  {
    id: "start",
    title: b("Getting started", "開始使用"),
    items: [
      {
        q: b("Install on a Mac", "在 Mac 上安裝"),
        steps: [
          b("Download VoiceTecx for Mac. You need Apple silicon (M1 or later) and macOS 14 or later.", "下載 Mac 版 VoiceTecx。需要 Apple 晶片（M1 或更新）與 macOS 14 或更新版本。"),
          b("Open the file you downloaded, drag the app to Applications, and open it.", "打開下載的檔案，把 App 拖到「應用程式」，再打開它。"),
          b("Choose your language. The language files download once, while you set up: 2.53 GB for Chinese (English included), or 0.87 GB for English only.", "選擇語言。語言檔會在設定時下載，只需一次：中文 2.53 GB（含英文），只要英文 0.87 GB。"),
          b("Allow the two permissions it asks for: Microphone and Accessibility.", "允許 App 要求的兩個權限：「麥克風」與「輔助使用」。"),
          b("Try the short lesson with Sky: hold the shortcut, speak, and let go. It works the same in any app.", "跟著 Sky 練習一次：按住快捷鍵、說話、放開。在任何 App 都一樣。"),
        ],
      },
      WINDOWS_PAUSED
        ? {
            q: b("VoiceTecx for Windows", "Windows 版 VoiceTecx"),
            a: b("A new version is coming shortly, so the download is paused. If you have version 0.2.6, it can stop responding when you copy text. If that happens, close it in Task Manager, and update when the new version is out.", "新版即將推出，目前暫停下載。如果你正在使用 0.2.6 版，複製文字時可能會停止回應。遇到時請用「工作管理員」關閉它，等新版推出後再更新。"),
          }
        : {
        q: b("Install on Windows (beta)", "在 Windows 上安裝（測試版）"),
        steps: [
          b("Download the Windows beta and unzip the whole folder. Keep its files together.", "下載 Windows 測試版，把整個資料夾解壓縮，裡面的檔案要放在一起。"),
          b("Run SkyTecx.exe. Windows may warn that the app is not signed yet: choose More info, then Run anyway.", "執行 SkyTecx.exe。Windows 可能會提醒程式尚未簽章：按「其他資訊」，再按「仍要執行」。"),
          b("Under “No office server?”, choose Dictate on this PC, then Download and start. About 2.5 GB downloads the first time.", "在「沒有辦公室伺服器？」下方，按「在這台電腦上聽寫」，再按「下載並開始」。第一次會下載約 2.5 GB。"),
          b("If you can't find VoiceTecx, look behind the ^ next to the clock.", "找不到 VoiceTecx 時，看看時鐘旁邊的 ^ 裡面。"),
          b("Tap Right Ctrl + Right Alt to start, and again to finish. Esc cancels.", "按一下「右 Ctrl + 右 Alt」開始，再按一下結束。Esc 取消。"),
        ],
      },
      {
        q: b("Why does it need Microphone and Accessibility?", "為什麼需要「麥克風」和「輔助使用」？"),
        a: b("Microphone lets VoiceTecx hear you. Accessibility lets it type the text where your cursor is, in any app.", "「麥克風」讓 VoiceTecx 聽到你說話。「輔助使用」讓它把文字打在你游標的位置，在任何 App 都可以。"),
      },
      {
        q: b("Which languages can I speak?", "可以說哪些語言？"),
        a: b("Taiwan Mandarin in Traditional Chinese and English, alone or mixed in one sentence. On the Mac, 15 more languages are a preview, with no extra download: Japanese, Korean, Vietnamese, Indonesian, Malay, Spanish, French, German, Portuguese, Italian, Russian, Dutch, Swedish, Polish and Ukrainian. Preview means native speakers haven't checked them yet, they work for dictation but not yet for audio files, and Taiwan's place names, sound-alike fixes and number styles apply only to Chinese and English. Taiwanese (台語) is also a preview on the Mac; it downloads its own model and writes Mandarin characters.", "臺灣華語（寫成繁體中文）和英文，單獨說或一句話中英夾雜都可以。Mac 版另有 15 種語言試用，不必另外下載：日文、韓文、越南文、印尼文、馬來文、西班牙文、法文、德文、葡萄牙文、義大利文、俄文、荷蘭文、瑞典文、波蘭文與烏克蘭文。試用代表還沒有母語人士檢查過，目前只能聽寫、還不能轉錄音訊檔，臺灣地名、同音字修正和數字寫法也只用在中文和英文。Mac 版也可試用臺語，需另外下載模型，會寫成華語文字。"),
      },
      {
        q: b("Does my voice leave the Mac?", "我的聲音會離開 Mac 嗎？"),
        a: b("Your speech never does. If you already use the coding agent connection, your words go to that agent as text when you talk to it. The app's Privacy tab lists everything that leaves the Mac.", "語音不會。如果你已經在用 coding agent 連線，你跟它說的話會以文字傳給那個 agent。App 的「隱私」分頁列出所有會離開 Mac 的資料。"),
      },
    ],
  },
  {
    id: "fix",
    title: b("Fix a problem", "解決問題"),
    items: [
      {
        q: b("The text doesn't appear in my app", "文字沒有出現在 App 裡"),
        steps: [
          b("On your Mac, open System Settings › Privacy & Security › Accessibility.", "在 Mac 打開「系統設定 › 隱私權與安全性 › 輔助使用」。"),
          b("Switch VoiceTecx on.", "把 VoiceTecx 打開。"),
          b("If it is already on, select it, remove it with −, and add it again with +.", "如果已經打開，請選取它，按「−」移除，再按「＋」重新加入。"),
        ],
      },
      {
        q: b("VoiceTecx doesn't hear me", "VoiceTecx 聽不到我說話"),
        a: b("On your Mac, open System Settings › Privacy & Security › Microphone and switch VoiceTecx on. Then check which microphone it uses: click the VoiceTecx face in the menu bar and choose Quick Settings › Mic.", "在 Mac 打開「系統設定 › 隱私權與安全性 › 麥克風」，把 VoiceTecx 打開。再確認它用的是哪個麥克風：按選單列上的 VoiceTecx 圖示，選「快速設定 › 麥克風」。"),
      },
      {
        q: b("Using AirPods", "使用 AirPods"),
        a: b("VoiceTecx records with your Mac's own microphone, also when AirPods are connected. To speak through the AirPods, choose them in Quick Settings › Mic in the app's menu.", "連接 AirPods 時，VoiceTecx 預設仍用 Mac 內建的麥克風錄音。想用 AirPods 說話，請在 App 選單的「快速設定 › 麥克風」中選擇。"),
      },
      {
        q: b("The app says my free minutes are used up", "App 說我的免費時間用完了"),
        a: b("Voice typing on your own computer has no limit. If the app still shows one, it is an older version: open Settings › General and choose Updates.", "在自己的電腦上語音輸入不限使用。如果 App 仍顯示上限，表示版本較舊：請打開「設定 › 一般」，按「更新」。"),
      },
      {
        q: b("Report a problem", "回報問題"),
        a: b("On your Mac, open VoiceTecx Settings › General and choose Feedback. On Windows, write to us and say what happened. Please don't include private text or recordings.", "在 Mac 打開 VoiceTecx 的「設定 › 一般」，按「回饋」。Windows 請寫信給我們，說明發生了什麼事。請不要附上私人的文字或錄音。"),
      },
    ],
  },
  {
    id: "manage",
    title: b("Update or remove", "更新與移除"),
    items: [
      {
        q: b("Update VoiceTecx", "更新 VoiceTecx"),
        a: WINDOWS_PAUSED
          ? b("On your Mac, open Settings › General and choose Updates. Your version number is on the same page. For Windows, a new version is coming shortly.", "在 Mac 打開「設定 › 一般」，按「更新」。版本號碼也在同一頁。Windows 版：新版即將推出。")
          : b("On your Mac, open Settings › General and choose Updates. Your version number is on the same page. On Windows, download the beta again from the VoiceTecx page.", "在 Mac 打開「設定 › 一般」，按「更新」。版本號碼也在同一頁。Windows 請從 VoiceTecx 頁面重新下載測試版。"),
      },
      {
        q: b("Remove VoiceTecx and its data from a Mac", "從 Mac 移除 VoiceTecx 和資料"),
        steps: [
          b("If you connected an AI agent, disconnect it in Settings.", "如果連接過 AI 助理，先在設定中中斷連接。"),
          b("Open Settings › General › Advanced and choose Delete All Data…. This can't be undone.", "打開「設定 › 一般 › 進階」，按「刪除所有資料⋯」。刪除後無法復原。"),
          b("Drag the app from Applications to the Trash.", "把 App 從「應用程式」拖到垃圾桶。"),
        ],
      },
    ],
  },
  {
    id: "billing",
    title: b("Price, invoices and refunds", "價格、發票與退款"),
    items: [
      {
        q: b("Do I have to pay?", "需要付費嗎？"),
        a: b("No. VoiceTecx is free, and voice typing on your own computer has no limit. We will tell you 30 days before Premium opens, and a free plan stays.", "不用。VoiceTecx 免費，在自己的電腦上語音輸入不限使用。Premium 開放前 30 天我們會通知你，之後仍有免費方案。"),
        link: { href: "/products/voicetecx#pricing", label: b("See what is free", "看免費包含什麼") },
      },
      {
        q: b("Can my company get a 統一發票?", "公司可以拿到統一發票嗎？"),
        a: b("Our payment company, Paddle, will send a receipt, but it can't issue a Taiwan 統一發票 with your 統一編號. If your company needs one, write to us before you buy.", "我們的付款公司 Paddle 會寄送收據，但無法開立載有統一編號的統一發票。如果公司需要，請在購買前寫信給我們。"),
      },
      {
        q: b("Can I get a refund?", "可以退款嗎？"),
        a: b("When Premium opens, yes: a full refund within 14 days of buying, with no reason needed.", "Premium 開放後可以：購買後 14 天內，不需理由，全額退款。"),
        link: { href: "/products/voicetecx/refund", label: b("Refund policy", "退款政策") },
      },
      {
        q: b("Can my whole office use it?", "整個辦公室都可以用嗎？"),
        a: b("VoiceTecx Enterprise runs on your own office server and is in pilot.", "VoiceTecx Enterprise 在你們自己的辦公室伺服器上執行，目前為試行階段。"),
        link: { href: "/products/voicetecx/enterprise", label: b("VoiceTecx Enterprise", "VoiceTecx Enterprise") },
      },
    ],
  },
]

/** VoiceTecx help: installing, permissions, common problems, removing it, and money questions (Niko, 2026-12-23). */
export function SkyTecxSupport() {
  const { language } = useLanguage()
  const l = language === "zh" ? "zh" : "en"
  return (
    <div className="container px-4 md:px-6 max-w-3xl pt-28 pb-20 md:pt-32 md:pb-24">
      <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-foreground">{l === "zh" ? "VoiceTecx 支援" : "VoiceTecx support"}</h1>
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <a href={`mailto:${company.contactEmail}?subject=VoiceTecx`} className={pageButton(true)}>
          <Mail className="h-4 w-4" aria-hidden="true" />
          {l === "zh" ? "寫信給我們" : "Email us"}
        </a>
        <a href="https://lin.ee/PHAOtCo" target="_blank" rel="noopener noreferrer" className={pageButton(false)}>
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          LINE
        </a>
      </div>
      {GROUPS.map((g) => (
        <section key={g.id} id={g.id} className="mt-14 scroll-mt-24">
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-foreground mb-3">{g.title[l]}</h2>
          <Accordion type="multiple">
            {g.items.map((it) => (
              <AccordionItem key={it.q.en} value={it.q.en}>
                <AccordionTrigger className="text-left text-base">{it.q[l]}</AccordionTrigger>
                <AccordionContent className="text-base text-muted-foreground leading-relaxed">
                  {it.steps && (
                    <ol className="list-decimal space-y-2 pl-5">
                      {it.steps.map((s) => <li key={s.en}>{s[l]}</li>)}
                    </ol>
                  )}
                  {it.a && <p>{it.a[l]}</p>}
                  {it.link && <a href={localPath(it.link.href, l)} className="mt-3 inline-block font-semibold text-primary hover:underline">{it.link.label[l]}</a>}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>
      ))}
    </div>
  )
}
