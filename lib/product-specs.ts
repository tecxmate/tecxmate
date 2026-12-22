import type { ProductName } from "@/components/brand/product-wordmark"
import { salesDeck } from "@/lib/sales-deck"

/**
 * The product pages at /products/<id>, in a spec-sheet layout: a tile, one line,
 * two buttons, then specification groups. English and Chinese only.
 *
 * Every value here is already public on tecxmate.com or the product's own site,
 * or was confirmed by that product's team. Add a row only with a source.
 */

export type Bi = { en: string; zh: string }

/** `compare`: an optional side-by-side table after the rows, e.g. Mac and Windows (Niko, 2026-12-05). */
export type SpecCompare = { cols: [Bi, Bi]; rows: [Bi, Bi, Bi][] }
export type SpecGroup = { title: Bi; rows: [Bi, Bi][]; note?: Bi; compare?: SpecCompare }

export type ProductSpec = {
  id: string
  name: ProductName
  /** The product's own app icon mark (an SVG in /public), shown in the tile instead of the wordmark. */
  icon?: string
  /** A product's tagline, shown under its name in the hero. */
  tagline?: Bi
  sub: Bi
  line: Bi
  /** Shown under the line: "<status> at <link>" or "<status> · <link>", or the status alone. */
  status: Bi
  statusLink?: { label: Bi; href: string; joiner: "at" | "dot" }
  ctas: { label: Bi; href: string; primary?: boolean }[]
  summary: Bi
  groups: SpecGroup[]
  metaDescription: string
}

const b = (en: string, zh: string): Bi => ({ en, zh })

export const VOICETECX_DMG = "https://huggingface.co/nikolas-doan/VoiceTecx-releases/resolve/main/VoiceTecx.dmg"
// The Windows early preview (Niko, 2026-12-05: public now, called an early preview): an unsigned zip, on-device.
export const VOICETECX_WIN_ZIP = "https://huggingface.co/nikolas-doan/VoiceTecx-releases/resolve/main/VoiceTecx-Windows-Beta.zip"

export const PRODUCT_SPECS: ProductSpec[] = [
  {
    id: "tecxmap",
    // Renamed from TecxMap (Niko, 2026-12-15, bizmap D475): BizMap · Taiwan Business Map / 商業地圖 · 台灣商業地圖.
    name: "BizMap",
    sub: b("Taiwan Business Map", "台灣商業地圖"),
    line: b(
      "A map of about 1.7 million businesses registered in Taiwan, with district data from government open datasets.",
      "收錄臺灣約 170 萬筆營業登記的地圖，並結合政府開放資料的行政區資料。",
    ),
    status: b("Live", "已上線"),
    statusLink: { label: b("map.tecxmate.com", "map.tecxmate.com"), href: "https://map.tecxmate.com", joiner: "at" },
    ctas: [
      { label: b("Open BizMap", "開啟商業地圖"), href: "https://map.tecxmate.com", primary: true },
      { label: b("Book a pilot", "預約試用"), href: salesDeck.bookingUrl },
    ],
    summary: b(
      "Free public map. Sales teams get lead lists, territories and visit routes with a BizMap plan.",
      "公開地圖免費使用。業務團隊可透過商業地圖方案取得名單、業務轄區與拜訪路線。",
    ),
    // One group only, always open (Niko, 2026-11-29): features, test results and privacy repeated the page above.
    groups: [
      {
        title: b("General specifications", "基本規格"),
        rows: [
          [b("Product type", "產品類型"), b("Web map and AI connector", "網頁地圖與 AI 連接器")],
          [b("Supported platforms", "支援平台"), b("Any web browser, desktop and phone; Claude (AI connector)", "任何網頁瀏覽器，電腦與手機皆可；Claude（AI 連接器）")],
          [b("Languages", "語言"), b("繁體中文, English", "繁體中文、英文")],
          [b("Coverage", "範圍"), b("All of Taiwan", "全臺灣")],
          [b("Businesses registered", "營業登記"), b("About 1.7 million", "約 170 萬筆")],
          [b("Placed on the map", "已上地圖"), b("About 1.57 million", "約 157 萬筆")],
          [
            b("Not placed", "未上地圖"),
            b(
              "嘉義市, 南投縣, 宜蘭縣, 連江縣 (no house-number data published)",
              "嘉義市、南投縣、宜蘭縣、連江縣（未公開門牌資料）",
            ),
          ],
          [b("Price", "價格"), b("Free public map; BizMap plans for companies", "公開地圖免費；企業另有商業地圖方案")],
        ],
      },
      {
        title: b("Data sources", "資料來源"),
        rows: [
          [b("Business register", "營業登記"), b("財政部稅籍登記 (Ministry of Finance business-tax register)", "財政部稅籍登記")],
          [b("District data", "行政區資料"), b("Government open datasets", "政府開放資料")],
          [b("Health facilities", "醫療院所"), b("NHI-contracted hospitals, clinics and pharmacies", "健保特約醫院、診所與藥局")],
          [b("Licence", "授權"), b("Open-licence sources only (政府資料開放授權條款 v1 or equivalent)", "僅使用開放授權資料（政府資料開放授權條款第 1 版或同等授權）")],
        ],
        note: b("Every figure carries its source and date.", "每個數字都附上來源與日期。"),
      },
      {
        title: b("AI connector (MCP)", "AI 連接器（MCP）"),
        rows: [
          [b("Works with", "支援"), b("Claude", "Claude")],
          [b("Answers", "回答"), b("With source and date", "附來源與日期")],
          [
            b("Free tools", "免費工具"),
            b(
              "Business search, businesses near a point, district summaries and rankings, location quotient, industry sales, listed-company financials, health facilities, trade statistics",
              "營業登記搜尋、附近營業登記、行政區摘要與排名、區位商數、產業銷售額、上市櫃公司財報、醫療院所、貿易統計",
            ),
          ],
          [
            b("BizMap plan tools", "商業地圖方案工具"),
            b(
              "Visit plans, routes, 地段 place reports, weekly changes, grid headroom, house prices, regulatory penalties",
              "拜訪計畫、路線規劃、地段報告、每週變動、電網餘裕、房價比較、裁罰紀錄",
            ),
          ],
        ],
      },
      {
        // Plain sentences, subject first (Niko, 2026-12-14: no reversed grammar such as "Honoured everywhere").
        title: b("Privacy", "隱私"),
        rows: [
          [b("Sole proprietors (獨資/合夥)", "獨資與合夥"), b("We never name them; they appear only in totals", "我們不列出名稱，只以彙總數字呈現")],
          [b("統一編號 and full addresses", "統一編號與完整地址"), b("The AI connector does not give them out", "AI 連接器不提供")],
          [b("Removal requests", "移除申請"), b("We honor every removal request", "我們受理每一件移除申請")],
        ],
      },
    ],
    metaDescription:
      "BizMap (Taiwan Business Map, 台灣商業地圖): a map of about 1.7 million businesses registered in Taiwan, with district data from government open datasets.",
  },
  {
    // CoreTecx (Niko, 2026-11-30): DataTecx reframed as enterprise AI infrastructure, with DataTecx kept as the data
    // layer inside it. Only facts already public for DataTecx and VoiceTecx Enterprise; no test scores, no pilots.
    id: "coretecx",
    name: "CoreTecx",
    sub: b("Enterprise AI, on your own servers", "企業地端 AI 基礎設施"),
    line: b(
      "Your company's own AI, running offline on your own servers. Data and voice stay in the building; nothing goes to the cloud.",
      "企業自己的 AI，在自己的伺服器上離線運作。資料與語音都留在公司內，不上雲。",
    ),
    status: b("Pilot wanted", "徵求試行"),
    statusLink: { label: b("Talk with us", "與我們聊聊"), href: salesDeck.bookingUrl, joiner: "dot" },
    ctas: [
      { label: b("Talk about a pilot", "洽談試行"), href: salesDeck.bookingUrl, primary: true },
      { label: b("VoiceTecx Enterprise", "VoiceTecx 企業版"), href: "/products/voicetecx/enterprise" },
      { label: b("Contact us", "聯絡我們"), href: "/quote?product=coretecx" },
    ],
    summary: b("Seeking first pilots with companies and agencies.", "正在尋找首批企業與機關試行單位。"),
    groups: [
      {
        title: b("General specifications", "基本規格"),
        rows: [
          [b("Product type", "產品類型"), b("Enterprise AI infrastructure", "企業 AI 基礎設施")],
          [b("Runs on", "運作環境"), b("Your own servers, offline; no cloud", "自有伺服器，離線運作，不上雲")],
          [b("Inside", "內含"), b("DataTecx data layer · VoiceTecx Enterprise voice input · a small open AI model", "DataTecx 資料層・VoiceTecx 企業版語音輸入・小型開放 AI 模型")],
          [b("Tested on", "測試環境"), b("One laptop, fully offline", "一台筆電，完全離線")],
        ],
      },
      {
        title: b("DataTecx, the data layer", "DataTecx 資料層"),
        rows: [
          [b("Sources", "來源"), b("Sourced records of Taiwan's agencies", "臺灣各機關有來源的紀錄")],
          [b("Every answer", "每個回答"), b("With source and date", "附來源與日期")],
        ],
      },
    ],
    metaDescription:
      "CoreTecx: enterprise AI infrastructure that runs offline on your own servers, with the DataTecx data layer and VoiceTecx Enterprise voice input inside.",
  },
  {
    id: "alphatecx",
    name: "AlphaTecx",
    sub: b("Taiwan Stock AI Connector", "臺股 AI 連接器"),
    line: b(
      "Connects Claude to Taiwan stock-market open data (TWSE, TPEx, MOPS). Ask in plain language, get sourced answers.",
      "把 Claude 接上臺股開放資料（證交所、櫃買中心、公開資訊觀測站）。用口語提問，取得有來源的回答。",
    ),
    status: b("Live preview", "預覽中"),
    statusLink: { label: b("Talk with us", "與我們聊聊"), href: salesDeck.bookingUrl, joiner: "dot" },
    ctas: [
      { label: b("Contact us", "聯絡我們"), href: "/quote?product=alphatecx", primary: true },
      { label: b("Book a call", "預約通話"), href: salesDeck.bookingUrl },
    ],
    summary: b("Fund flows, supply chain and risk alerts, from open data.", "資金流向、供應鏈與風險提醒，全部來自開放資料。"),
    // One group only, always open (Niko, 2026-11-29): features, test results and privacy repeated the page above.
    groups: [
      {
        title: b("General specifications", "基本規格"),
        rows: [
          [b("Product type", "產品類型"), b("AI connector (MCP)", "AI 連接器（MCP）")],
          [b("Supported platforms", "支援平台"), b("Claude", "Claude")],
          [b("Markets", "市場"), b("TWSE, TPEx", "上市、上櫃")],
          [b("Data sources", "資料來源"), b("TWSE, TPEx and MOPS open data", "證交所、櫃買中心與公開資訊觀測站開放資料")],
        ],
      },
      {
        title: b("Capabilities", "功能"),
        rows: [
          [b("Fund flows", "資金流向"), b("Institutional buying and selling", "三大法人買賣")],
          [b("Supply chain", "供應鏈"), b("Links between listed companies", "上市櫃公司之間的關聯")],
          [b("Risk alerts", "風險提醒"), b("Risk light and stop alerts; it never gives a buy signal", "風險燈號與停損提醒；從不給買進訊號")],
          [b("News", "新聞"), b("Market news feeds checked every three minutes", "每三分鐘檢查一次市場新聞來源")],
        ],
      },
      {
        // From "AlphaTecx brings Taiwan's market data to AI agents" (News), checked against tecxmate/alphatecx.
        title: b("Built to run every trading day", "每個交易日穩定運作"),
        rows: [
          [b("Updates", "更新"), b("After the market closes, every weekday, on Taipei time", "每個交易日收盤後更新，以臺北時間為準")],
          [b("Every answer", "每個回答"), b("Its source, as-of date and a freshness marker", "附來源、資料日期與新鮮度標記")],
          [b("Testing", "測試"), b("819 automated tests", "819 項自動化測試")],
          [b("Backups", "備份"), b("Nightly, with a written restore procedure", "每晚備份，並有書面還原程序")],
        ],
        note: b(
          "Read the full story in News: AlphaTecx brings Taiwan's market data to AI agents.",
          "完整介紹請見新聞：AlphaTecx 為 AI 代理接上臺灣市場資料。",
        ),
      },
      {
        title: b("Privacy", "隱私"),
        rows: [
          [b("Bank and brokerage accounts", "銀行與證券帳戶"), b("AlphaTecx never reads them", "AlphaTecx 從不讀取")],
          [b("Access", "權限"), b("Read-only", "唯讀")],
        ],
      },
    ],
    metaDescription:
      "AlphaTecx connects Claude to Taiwan stock-market open data (TWSE, TPEx, MOPS): fund flows, supply chain and risk alerts with sources.",
  },
  {
    id: "voltecx",
    name: "Voltecx",
    sub: b("AI-Driven Power Electronics and PCB Simulator", "AI 驅動的電力電子與 PCB 模擬器"),
    line: b(
      "A circuit simulator, desktop and web, for engineers who design power converters.",
      "給設計電源轉換器的工程師使用的電路模擬器，有桌面版與網頁版。",
    ),
    status: b("In development", "開發中"),
    ctas: [
      { label: b("Contact us", "聯絡我們"), href: "/quote?product=voltecx", primary: true },
      { label: b("Book a call", "預約通話"), href: salesDeck.bookingUrl },
    ],
    summary: b(
      "Design a power converter from a spec, with every number checked. Built-in AI design help, on the desktop and in the browser.",
      "從規格設計電源轉換器，每個數字都經過檢查。內建 AI 設計協助，桌面版與網頁版都有。",
    ),
    // Every row traces to tecxmate/powercraft dev of 2026-12-10: docs/manual/en (16 automatic design, 01 install, 17 Python),
    // docs/accuracy.md, crates/engine/devices/vendor.json, docs/automation-coverage.md and the README's cloud table. Its public-claims
    // rules (docs/marketing/positioning.md) hold here too: no other simulator named, no lab validation, EMI only as an estimate,
    // no customers or prices.
    groups: [
      {
        title: b("General specifications", "基本規格"),
        rows: [
          [b("Product type", "產品類型"), b("AI-driven simulator for power electronics and PCBs", "AI 驅動的電力電子與 PCB 模擬器")],
          [b("Supported platforms", "支援平台"), b("Desktop app and web browser", "桌面應用程式與網頁瀏覽器")],
          [b("Languages", "語言"), b("English, 繁體中文", "英文、繁體中文")],
          [b("AI", "AI"), b("Built-in design assistant", "內建設計助理")],
          [
            b("Scripting", "腳本"),
            b("Every action is a command, over 700 of them, from the app, the command line and Python", "每個操作都是指令，超過 700 個，可從 App、命令列與 Python 執行"),
          ],
          [
            b("Files", "檔案"),
            b("Opens SPICE netlists, LTspice files and files from other simulators; exports a bill of materials and a KiCad project", "可開啟 SPICE 網表、LTspice 檔案與其他模擬器的檔案；可匯出物料清單與 KiCad 專案"),
          ],
        ],
      },
      {
        title: b("Design from a spec", "從規格開始設計"),
        rows: [
          [b("You give", "你提供"), b("The input range, the output, the load and the limits you care about", "輸入範圍、輸出、負載，以及你在意的限制")],
          [
            b("Voltecx returns", "Voltecx 交回"),
            b("A drawn converter with its parts and magnetics sized, its voltage loop designed, and every corner of the spec simulated", "畫好的轉換器：元件與磁性元件已選定，電壓迴路已設計，規格的每個角落都經過模擬"),
          ],
          [
            b("Topologies", "拓樸"),
            b("Buck, boost, buck-boost, SEPIC, four-switch buck-boost, flyback, LLC and phase-shifted full bridge", "Buck、Boost、Buck-Boost、SEPIC、四開關 Buck-Boost、返馳、LLC 與相移全橋"),
          ],
          [
            b("Every report", "每份報告"),
            b("Lists what was checked, and what was not", "列出檢查過的項目，也列出沒檢查的項目"),
          ],
        ],
      },
      {
        title: b("Checked against references", "與參考值比對"),
        rows: [
          [b("Checks within tolerance", "落在容許誤差內"), b("322 of 338", "338 項中 322 項")],
          [
            b("Compared against", "比對對象"),
            b("Closed-form results, ngspice, data-sheet values and published cases", "解析解、ngspice、規格書數值與已發表的案例"),
          ],
          [b("Two solvers", "兩個求解器"), b("A simple reference solver checks the fast one", "由簡單的參考求解器檢查快速求解器")],
          [b("Published", "發表"), b("November 2026", "2026 年 11 月")],
        ],
        note: b(
          "The checks that miss their tolerance stay in the report. EMI results are estimates, and no model has been checked against a lab bench yet.",
          "未達容許誤差的項目仍留在報告中。EMI 結果是估算，目前還沒有任何模型與實驗室量測比對過。",
        ),
      },
      {
        title: b("Parts library", "元件庫"),
        rows: [
          [b("Devices with data-sheet models", "附規格書模型的元件"), b("237: 170 MOSFETs, 36 IGBTs and 31 diodes", "237 顆：170 顆 MOSFET、36 顆 IGBT 與 31 顆二極體")],
          [b("Technologies", "技術"), b("Silicon, SiC and GaN", "矽、SiC 與 GaN")],
          [
            b("Makers", "廠商"),
            b("23, from Infineon, Wolfspeed and onsemi to Taiwan's APEC, PANJIT, Niko-Sem and Sinopower", "23 家，從 Infineon、Wolfspeed、onsemi 到臺灣的富鼎、強茂、尼克森與大中"),
          ],
          [b("Every value", "每個數值"), b("Cites the table or figure of the data sheet it came from", "都註明出自規格書的哪一張表或圖")],
        ],
      },
      {
        // Plain sentences, subject first (Niko, 2026-12-14).
        title: b("Privacy", "隱私"),
        rows: [
          [b("Simulation and analysis", "模擬與分析"), b("They run on your computer", "在你的電腦上執行")],
          [
            b("Automatic design", "自動設計"),
            b("It runs in Voltecx Cloud, which receives the design request; your open circuit stays on your computer", "在 Voltecx 雲端執行，雲端只收到設計要求；開啟中的電路留在你的電腦上"),
          ],
          [b("AI assistant", "AI 助理"), b("It only proposes changes; nothing changes until you accept", "只提出修改；你按下接受之前，什麼都不會改變")],
        ],
      },
    ],
    metaDescription: "Voltecx: an AI-driven power electronics and PCB simulator, desktop and web, for engineers who design power converters.",
  },
  {
    // Every row traces to tecxmate/voicetecx (WEBSITE-FACTCHECK.md, eval/results-apple-niko.md); owned by the VoiceTecx session.
    id: "voicetecx",
    name: "SkyTecx",
    // The white mark on the app's dark tile (Niko, 2026-11-29: the Liquid Glass PNG showed a box in Safari).
    icon: "/products/skytecx-icon.svg",
    // Niko's tagline (tecxmate/voicetecx NOTES-FOR-CLOUD.md, 59d34d0). "Transcription" = audio files (.txt, .srt);
    // "Meeting" comes back only when the app records and transcribes meetings itself.
    tagline: b("A brand new Human-AI interface", "全新的人與 AI 介面"),   // Niko, 2026-12-22
    sub: b("Audio Intelligence, Privately on your device", "語音智慧，隱私留在你的裝置"),
    line: b(
      "Speak to type in any app and on the web. Traditional Chinese and English, even mixed in one sentence. Voice typing works offline; your audio is not uploaded.",
      "用說的打字，任何 App 和網頁都能用。支援繁體中文與英文，一句話中英夾雜也行。語音輸入不需網路，錄音不會上傳。",
    ),
    // Launch shape A (docs/launch/LAUNCH-PLAN.md, 2026-12-22): SkyTecx 1.0, free during launch; Windows stays a beta.
    status: b("Free during launch · Mac · Windows beta", "上線期間免費 · Mac · Windows 測試版"),
    ctas: [
      // Our own download address, which sends people on to the current file (app/products/skytecx/download).
      { label: b("Download for Mac", "下載 Mac 版"), href: "/products/skytecx/download", primary: true },
      // Same button as the Mac (Niko, 2026-12-05); "beta, needs a dedicated graphics card" (Niko, 2026-12-22) is in the
      // specifications and the FAQ. Whether Windows shows at launch is Niko's open decision.
      { label: b("Download Windows beta", "下載 Windows 測試版"), href: VOICETECX_WIN_ZIP, primary: true },
      // No payment at launch: the list for when Premium opens (its founder price) replaces the founder-offer sign-up.
      { label: b("Join the Premium waitlist", "加入 Premium 候補名單"), href: "/products/skytecx#pricing" },
      { label: b("VoiceTecx Enterprise", "VoiceTecx 企業版"), href: "/products/voicetecx/enterprise" },
    ],
    summary: b(
      "Talk with your computer and your AI, built for Taiwan: Traditional Chinese with the punctuation in place, English names spelled right, and your voice never uploaded.",
      "為臺灣打造，用說的跟電腦和 AI 溝通：繁體中文標點一次到位、英文名稱拼得正確，錄音不會上傳。",
    ),
    // One group only, always open (Niko, 2026-11-29): features, test results and privacy repeated the page above.
    groups: [
      {
        title: b("General specifications", "基本規格"),
        rows: [
          [b("Languages", "語言"), b("Taiwan Mandarin, English, or both in one sentence", "臺灣華語、英文，或一句話裡中英夾雜")],
          // put away for now (Niko, 2026-11-29): [b("Free use", "免費使用"), b("Unlimited for 7 days, then 30 minutes of speech a month", "前 7 天不限時，之後每月 30 分鐘")],
        ],
        // Mac and Windows side by side (Niko, 2026-12-05). Windows facts are from the zip's README.txt (12-04).
        compare: {
          cols: [b("Mac", "Mac"), b("Windows", "Windows")],
          rows: [
            [b("Status", "狀態"), b("Released", "正式版"), b("Beta", "測試版")],
            [b("System", "系統"), b("macOS 14 or later", "macOS 14 或更新版本"), b("Windows 10 or 11, 64-bit", "Windows 10 或 11（64 位元）")],
            // One row for the chip that does the work (Niko, 2026-12-22: "should be GPU/CPU needed")
            [b("CPU / GPU", "CPU / GPU"), b("Apple silicon (M1 or later)", "Apple 晶片（M1 或更新）"), b("An NVIDIA or AMD graphics card (GPU), or a recent Intel Core Ultra (CPU)", "NVIDIA 或 AMD 獨立顯示卡（GPU），或較新的 Intel Core Ultra（CPU）")],
            [b("Memory", "記憶體"), b("8 GB minimum · 24 GB good · 32 GB best", "最低 8 GB・24 GB 佳・32 GB 最佳"), b("To be confirmed", "待確認")],
            [b("Download", "下載大小"), b("About 2.5 GB for Chinese (English included); about 0.9 GB for English only", "中文約 2.5 GB（含英文）；只要英文約 0.9 GB"), b("About 2.5 GB, the first time", "第一次約 2.5 GB")],
            [b("Audio and video files to text", "錄音檔、影片轉文字"), b("Yes", "有"), b("Yes, up to 3 hours", "有，最長 3 小時")],
            [b("Place names, sound-alikes, industry words", "地名、同音字、專業詞庫"), b("Yes", "有"), b("Not yet", "尚未提供")],
            [b("Meeting recording", "會議錄音"), b("Preview", "預覽版"), b("Not yet", "尚未提供")],
            [b("Installing", "安裝"), b("Signed and notarized by Apple", "經 Apple 簽章與公證"), b("Not signed yet: Windows may warn you; choose More info, then Run anyway", "尚未簽章：Windows 可能會跳出提醒，按「其他資訊」再按「仍要執行」")],
          ],
        },
      },
    ],
    metaDescription:
      "SkyTecx: talk with your computer and your AI, built for Taiwan Mandarin, English and Traditional Chinese. Private: your voice never leaves your computer.",
  },
  {
    id: "tecxwork",
    name: "TecxWork",
    sub: b("Job board and applicant tracking", "職缺平台與應徵者管理"),
    line: b(
      "Post jobs, screen CVs and move applicants from application to hire, all in one place. Companies, recruiting agencies and career fairs run on it.",
      "刊登職缺、篩選履歷，把應徵者從投遞一路推進到錄用，全部在同一個平台。企業、人力仲介與徵才博覽會都在使用。",
    ),
    status: b("Live", "已上線"),
    statusLink: { label: b("work.tecxmate.com", "work.tecxmate.com"), href: "https://work.tecxmate.com", joiner: "at" },
    ctas: [
      { label: b("Open TecxWork", "開啟 TecxWork"), href: "https://work.tecxmate.com", primary: true },
      { label: b("Book a demo", "預約展示"), href: salesDeck.bookingUrl },
    ],
    summary: b(
      "Built for hiring international talent in Taiwan, in English, 繁體中文 and Vietnamese. TECXMATE's own openings are posted on TecxWork too.",
      "為在臺灣招募國際人才打造，支援英文、繁體中文與越南文。TECXMATE 自己的職缺也刊登在 TecxWork。",
    ),
    groups: [
      {
        title: b("General specifications", "基本規格"),
        rows: [
          [b("Product type", "產品類型"), b("Job board and applicant tracking system (ATS)", "職缺平台與應徵者追蹤系統（ATS）")],
          [b("Supported platforms", "支援平台"), b("Any web browser, desktop and phone", "任何網頁瀏覽器，電腦與手機皆可")],
          [b("Languages", "語言"), b("English, 繁體中文, Vietnamese", "英文、繁體中文、越南文")],
          [b("Time zone", "時區"), b("Events run on Taipei time", "活動以臺北時間為準")],
        ],
      },
      {
        title: b("For job seekers", "給求職者"),
        rows: [
          [b("Jobs", "職缺"), b("Browse jobs and companies", "瀏覽職缺與公司")],
          [b("Interviews", "面試"), b("Book interview time slots with recruiters", "向招募人員預約面試時段")],
          [b("Schools", "學校"), b("Taiwan school lookup, in Chinese and English", "臺灣學校查詢，中英文皆可")],
        ],
      },
      {
        title: b("For recruiters", "給招募人員"),
        rows: [
          [b("Job listings", "職缺刊登"), b("Post openings; applicants apply in a few taps", "刊登職缺，應徵者幾個步驟就能投遞")],
          [b("CV screening", "履歷篩選"), b("Search candidates and their CVs; an AI interviewer runs a first screening and writes a report", "搜尋候選人與履歷；AI 面試官進行初步篩選並寫出報告")],
          [b("Pipeline", "招募看板"), b("Move applicants from application to hire on a board, with stages you set", "在看板上把應徵者從投遞推進到錄用，階段可自訂")],
          [b("Scorecards and interviews", "評分與面試"), b("Score candidates and book interview slots", "為候選人評分並安排面試時段")],
          [b("No double-booking", "不重複預約"), b("The scheduler checks across companies, so two employers never book a candidate for the same slot", "排程跨公司檢查，兩家雇主不會預約到同一位候選人的同一時段")],
          [b("Offers", "錄用通知"), b("An approval path with seven states, from draft to accepted", "從草稿到接受，共七種狀態的審核流程")],
          [b("Notifications", "通知"), b("Push notifications for new activity", "新動態推播通知")],
        ],
      },
      {
        title: b("For recruiting agencies", "給人力仲介"),
        rows: [
          [b("Clients", "客戶"), b("Clients, job orders, submissions and placements", "客戶、職缺委託、推薦與成功媒合")],
          [b("Compliance", "合規"), b("ARC and work-permit expiry alerts", "居留證與工作許可到期提醒")],
          [b("Documents", "文件"), b("CV, ARC, work permit, passport, diploma and contract, tracked against what each role requires", "履歷、居留證、工作許可、護照、學歷與合約，依職缺需求逐項追蹤")],
          [b("Billing", "請款"), b("Fee schedules, itemized invoices and credit notes", "收費標準、明細發票與折讓單")],
        ],
      },
      {
        title: b("For career fair organizers", "給徵才博覽會主辦單位"),
        rows: [
          [b("Event admin", "活動管理"), b("Companies, schedule and bookings in one admin panel", "在同一個後台管理公司、時程與預約")],
          [b("Your own site", "專屬網址"), b("Each organization can run on its own subdomain", "每個單位都能有自己的子網域")],
          [b("AI connector (MCP)", "AI 連接器（MCP）"), b("Connect an AI agent with OAuth 2.1 or an API key", "以 OAuth 2.1 或 API 金鑰連接 AI 代理")],
          [b("Proven at", "實戰驗證"), b("V-GEN TRIDENT 2026, a one-day career fair at NTUT with 15-minute interview slots", "V-GEN TRIDENT 2026，在臺北科技大學舉辦、以 15 分鐘面試時段進行的一日徵才博覽會")],
        ],
      },
      {
        // From "TECXMATE launches TecxWork, its hiring system" (News).
        title: b("Ready for audit day", "隨時經得起稽核"),
        rows: [
          [b("Roles", "角色"), b("Seven member roles; an interviewer sees the candidate and never the fee schedule", "七種成員角色；面試官看得到候選人，看不到收費標準")],
          [b("Workspaces", "工作區"), b("Each organization's data kept separate", "每個單位的資料彼此隔離")],
          [b("Audit log", "稽核紀錄"), b("Every change recorded", "每項變更都有紀錄")],
          [b("Personal data", "個人資料"), b("CVs shared only with consent, and removed on a retention schedule", "履歷經同意才分享，並依保存期限定期清除")],
        ],
      },
    ],
    metaDescription:
      "TecxWork: a job board and applicant tracking system. Post jobs, screen CVs and move applicants to hire. For companies, recruiting agencies and career fairs, in English, Chinese and Vietnamese.",
  },
]

export function productSpec(id: string): ProductSpec | undefined {
  return PRODUCT_SPECS.find((p) => p.id === id)
}
