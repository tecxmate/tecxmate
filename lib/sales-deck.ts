import type { Locale, Localized } from "./site-content"

/**
 * Sales narrative content, derived from the canonical deck source
 * (tecxdeck/decks/tecxmate-sme/deck.yaml). Consumed by the homepage
 * sales sections and the /sales-deck interactive deck.
 *
 * Claim safety: figures flagged as illustrative/needs-source in the deck's
 * sources.csv are either labeled as illustrative in-copy (economics caption,
 * modernize-offering disclaimer) or softened. Verify before hardening any number.
 */

function M(en: string, vi: string, zh: string): Localized {
  return { en, vi, zh }
}

export function pickLocale(value: Localized, locale: Locale): string {
  return value[locale] || value.en
}

export type SalesMetric = { label: Localized; value: Localized }

export type SalesOffering = {
  id: string
  tag: Localized
  title: Localized
  summary: Localized
  problem: Localized
  solution: Localized
  outcome: Localized
  metrics: SalesMetric[]
  stack: string[]
  disclaimer?: Localized
}

export type CalculatorCurrency = {
  /** Intl.NumberFormat locale + currency for display. */
  locale: string
  currency: string
  min: number
  max: number
  step: number
  default: number
}

export const salesDeck = {
  bookingUrl: "https://cal.com/nikolasdoan/30min",

  cover: {
    title: M(
      "Your technology partner.",
      "",
      "您的技術夥伴。",
    ),
    subtitle: M(
      "Technology unlocks many businesses potential. Let's explore what's possible!",
      "",
      "科技能為您的企業打開真正的潛力。一起來探索。",
    ),
    credibility: [
      M(
        "Taiwan-trained, Silicon Valley-experienced AI operators",
        "",
        "台灣培育、具矽谷經驗的 AI 實戰者",
      ),
      M("NTU ME & SPE", "", "台大機械與尖端科技"),
      M("NTUST EECS", "", "台科大電資"),
    ],
    footer: "tecxmate · Taipei · Ho Chi Minh City · US",
  },

  problem: {
    title: M(
      "The real cost of a hire",
      "",
      "聘一位工程師的真實成本",
    ),
    points: [
      {
        title: M("Scarce and expensive.", "", "稀缺又昂貴"),
        body: M(
          "Senior AI and cloud engineers are hard to find, slow to hire, and costly for an SME.",
          "",
          "資深 AI／雲端工程師難找、招募週期長，對中小企業而言成本極高。",
        ),
      },
      {
        title: M("A permanent cost.", "", "一筆固定的長期成本"),
        body: M(
          "Salary, bonuses, statutory insurance and pension, and overhead — paid every month, used or not.",
          "",
          "薪資、獎金、勞保／健保／勞退與管理成本——不論用不用得上，每月照付。",
        ),
      },
      {
        title: M(
          "Commitment cuts both ways.",
          "",
          "雇傭承諾是雙面刃",
        ),
        body: M(
          "Pivot or wind down, and you carry severance, idle headcount, and labor-law rigidity.",
          "",
          "一旦轉型或收縮，還要承擔資遣費、閒置人力與勞基法的種種限制。",
        ),
      },
    ],
    close: M(
      "Most SMEs don't need a bigger team. They need the work done — cleanly, and only when they need it.",
      "",
      "多數中小企業需要的不是更大的團隊，而是把事情做好——乾淨俐落，需要時才啟動。",
    ),
    reframe: M(
      "Any shop can write the code. What moves your bottom line is what it costs, how fast it ships, and how much complexity you keep.",
      "",
      "寫程式誰都會。真正影響獲利的，是成本多少、多快上線、你要背多少複雜度。",
    ),
    reframeStatement: M(
      "Silicon-Valley-grade work at a fraction of the cost of building in-house — and none of the employment burden.",
      "",
      "矽谷等級的交付品質，成本遠低於自建團隊——且完全沒有雇傭負擔。",
    ),
  },

  economics: {
    title: M(
      "Same caliber, a different cost",
      "",
      "同樣的實力，不一樣的成本",
    ),
    caption: M(
      "Numbers are illustrative — we model the real comparison against your scope and requirements.",
      "",
      "數字僅供參考——我們會依您的範圍與需求，建立真實的成本比較。",
    ),
    columns: {
      inHouse: M("Hiring in-house", "", "在台自建團隊"),
      tecxmate: M("With Tecxmate", "", "與 Tecxmate 合作"),
    },
    rows: [
      {
        dimension: M("Price-to-quality", "", "價格與品質比"),
        inHouse: M(
          "Top salary for senior talent.",
          "",
          "資深人才的頂級薪資。",
        ),
        tecxmate: M(
          "~50–70% lower total cost for equivalent caliber.",
          "",
          "同等實力，總成本約低 50–70%。",
        ),
      },
      {
        dimension: M("Time-to-ship", "", "上線速度"),
        inHouse: M(
          "3–6 months to hire, then ramp.",
          "",
          "3–6 個月招募，還要磨合上手。",
        ),
        tecxmate: M(
          "Senior team starts now — MVP in weeks.",
          "",
          "資深團隊立即開工——數週內交付 MVP。",
        ),
      },
      {
        dimension: M("Paperwork & employment", "", "行政與雇傭"),
        inHouse: M(
          "Payroll, statutory contributions, HR.",
          "",
          "薪資、勞健保提撥、人資作業。",
        ),
        tecxmate: M(
          "One B2B contract, one invoice.",
          "",
          "一份 B2B 合約、一張發票。",
        ),
      },
      {
        dimension: M("Versatility", "", "彈性"),
        inHouse: M("Fixed headcount.", "", "固定人力編制。"),
        tecxmate: M(
          "Scale up or down per project.",
          "",
          "依專案隨時擴編或縮編。",
        ),
      },
    ],
    serviceNotHire: {
      title: M("A unique collaboration", "", "是服務，不是雇傭"),
      leftTitle: M(
        "Hiring in-house means carrying:",
        "",
        "自行聘僱，代表要承擔：",
      ),
      leftItems: [
        M("Months recruiting scarce senior talent", "", "花數月招募稀缺的資深人才"),
        M("Fixed salary + bonuses, regardless of workload", "", "固定薪資與獎金，與工作量無關"),
        M("Statutory insurance, pension, and payroll admin", "", "勞保／健保／勞退與薪資行政"),
        M("Labor law: overtime, leave, severance", "", "勞基法：加班、休假、資遣費"),
        M("HR & management overhead", "", "人資與管理成本"),
        M("Hard to scale down or exit cleanly", "", "難以縮編或乾淨收尾"),
      ],
      rightTitle: M(
        "Working with Tecxmate means:",
        "",
        "與 Tecxmate 合作，代表：",
      ),
      rightItems: [
        M("A senior team ready now — no recruiting", "", "資深團隊即刻就位——無需招募"),
        M("One predictable invoice — no statutory burden", "", "一張可預期的發票——沒有法定負擔"),
        M("No employment relationship, no severance risk", "", "沒有雇傭關係，沒有資遣風險"),
        M("Scale per project; zero headcount on your books", "", "依專案調整規模；帳上零編制"),
        M("Clean handover and exit when done", "", "完成後乾淨交接、俐落收尾"),
        M("You own the result outright", "", "成果完全歸您所有"),
      ],
      close: M(
        "The output of a team without the obligations of an employer.",
        "",
        "擁有一支團隊的產出，卻沒有雇主的義務。",
      ),
    },
  },

  proof: {
    title: M("Our services", "", "我們的服務"),
    subtitle: M(
      "Start from wherever you are — an idea, a legacy operation, or a modern stack.",
      "",
      "從您現在的位置開始——一個構想、一間傳統企業，或一套現代系統。",
    ),
    offerings: [
      {
        id: "ai-agents",
        tag: M("Internal & customer-facing", "", "對內與對客"),
        title: M(
          "AI agents, chatbots and knowledge",
          "",
          "AI 代理、聊天機器人與知識庫",
        ),
        summary: M(
          "Agents and chatbots that answer from your own documents — for your team and your customers alike.",
          "",
          "以您自己的文件作答的代理與聊天機器人——同時服務團隊與客戶。",
        ),
        problem: M(
          "Your knowledge is scattered across documents nobody can search, and the same questions get answered by hand every day.",
          "",
          "知識散落在無法搜尋的文件裡，同樣的問題每天仍要人工回答一次。",
        ),
        solution: M(
          "We process your documents into a knowledge base you own, then put agents and chatbots on top of it — internal for your staff, external for your customers.",
          "",
          "我們將您的文件整理成專屬的知識庫，再於其上建置代理與聊天機器人——對內供員工使用，對外服務客戶。",
        ),
        outcome: M(
          "Answers in seconds, from sources you control.",
          "",
          "數秒內得到答案，且來源由您掌控。",
        ),
        metrics: [
          {
            label: M("Runs on", "", "運行於"),
            value: M("Your documents", "", "您的文件"),
          },
          {
            label: M("Serves", "", "服務對象"),
            value: M("Staff & customers", "", "員工與客戶"),
          },
        ],
        stack: ["OpenAI", "Anthropic", "DeepSeek", "Kimi", "Knowledge base"],
      },
      {
        id: "apps",
        tag: M("Starting from zero", "", "從零開始"),
        title: M(
          "Develop iOS & Android Apps",
          "",
          "應用程式，從構想到上架",
        ),
        summary: M(
          "Apps are modern and delightful way to interact, retain, and present to your customers. We make custom Apps that you need the most.",
          "",
          "iOS、Android 與網頁後台——數週內完成並上線。",
        ),
        problem: M(
          "You have the idea. You don't have a team.",
          "",
          "您有構想，但沒有團隊。",
        ),
        solution: M(
          "We design it, build it, and publish it — payments and cloud included.",
          "",
          "我們設計、開發並上架——含金流與雲端。",
        ),
        outcome: M(
          "A live app you own.",
          "",
          "一個上線的應用，完全屬於您。",
        ),
        metrics: [
          { label: M("MVP", "", "MVP"), value: M("6 weeks", "", "6 週") },
          {
            label: M("Platforms", "", "平台"),
            value: M("iOS · Android · Web", "", "iOS · Android · Web"),
          },
        ],
        stack: ["iOS", "Android", "Web admin", "Stripe", "AWS"],
      },
      {
        id: "modernize",
        tag: M("Legacy business", "", "傳統企業數位化"),
        title: M(
          "Modernize Legacy operations",
          "",
          "營運現代化",
        ),
        summary: M(
          "We automate and optimize your digital operations, save you cost, and achieve the highest efficiency.",
          "",
          "我們梳理您目前的做法，再把慢的環節自動化。",
        ),
        problem: M(
          "The business runs on paper, Excel, and memory.",
          "",
          "公司靠紙本、Excel 和記憶在運作。",
        ),
        solution: M(
          "AI drafts the documents, approvals take one tap, and answers come over WhatsApp, LINE, or Telegram.",
          "",
          "AI 起草文件、一鍵核准，並透過 WhatsApp、LINE 或 Telegram 回覆。",
        ),
        outcome: M(
          "Hours of paperwork become minutes.",
          "",
          "數小時的文書工作縮短為幾分鐘。",
        ),
        metrics: [
          {
            label: M("Office productivity", "", "辦公生產力"),
            value: M("+70–80%", "", "+70–80%"),
          },
          {
            label: M("Auto-drafted", "", "自動起草"),
            value: M("~90%", "", "約 90%"),
          },
        ],
        stack: [
          "Microsoft Office",
          "Google Workspace",
          "AI Agents",
          "WhatsApp",
          "LINE",
          "Telegram",
          "ERP",
          "Optimization",
        ],
      },
      {
        id: "ai-seo",
        tag: M("Where buyers search now", "", "買家現在都在這裡找"),
        title: M(
          "Bring you customers from AI Search",
          "",
          "為 ChatGPT 與 Gemini 優化",
        ),
        summary: M(
          "Customers now ask AI instead of search. We make sure AI name your brands and contents.",
          "",
          "買家在打開 Google 之前先問 AI。我們讓它說出你的名字。",
        ),
        problem: M(
          "Ask an AI who makes your product. It names your competitor.",
          "",
          "問 AI 誰做這個產品，它說出的是對手的名字。",
        ),
        solution: M(
          "We rewrite your pages to answer the questions buyers actually ask, and add the markup machines read.",
          "",
          "我們改寫頁面來回答買家真正會問的問題，並加上機器讀得懂的標記。",
        ),
        outcome: M(
          "Your name comes up in the answer.",
          "",
          "答案裡出現的是你的名字。",
        ),
        metrics: [
          {
            label: M("Optimized for", "", "優化對象"),
            value: M("ChatGPT · Gemini · Perplexity · Claude", "", "ChatGPT · Gemini · Perplexity · Claude"),
          },
          {
            label: M("Reported", "", "回報"),
            value: M("Monthly", "", "每月"),
          },
        ],
        stack: ["AI search", "Schema markup", "SEO", "English copy", "Monthly tracking"],
      },
      {
        id: "data",
        tag: M("Your own numbers", "", "您自己的數字"),
        title: M(
          "Data analytics and processing",
          "",
          "資料分析與處理",
        ),
        summary: M(
          "Your business collects more data than it ever reads. We analyze it, visualize it, and hand back reports your team can act on.",
          "",
          "您的公司蒐集的資料，遠多於實際看過的。我們替您分析、視覺化，再交回團隊能直接採取行動的報告。",
        ),
        problem: M(
          "The numbers that would answer your question sit in files nobody opens.",
          "",
          "能回答您問題的數字，就躺在沒人打開的檔案裡。",
        ),
        solution: M(
          "We clean and analyze your data, then turn it into charts and reports that show what is actually happening.",
          "",
          "我們清理並分析您的資料，再轉成圖表與報告，讓您看見真正在發生的事。",
        ),
        outcome: M(
          "Decisions backed by your own numbers.",
          "",
          "用自己的數字做決定。",
        ),
        metrics: [
          {
            label: M("Delivered as", "", "交付格式"),
            value: M("Reports & dashboards", "", "報告與儀表板"),
          },
          {
            label: M("You keep", "", "歸您所有"),
            value: M("The data", "", "全部資料"),
          },
        ],
        stack: ["Dashboards", "Reporting", "Forecasting", "Python", "SQL"],
      },
      {
        id: "ai-integration",
        tag: M("Systems & people", "", "系統與人才"),
        title: M(
          "AI consulting and strategies",
          "",
          "AI 顧問與策略",
        ),
        summary: M(
          "We examine how your business can invest in AI and new technology, then deliver a comprehensive strategy.",
          "",
          "我們找出 AI 真正划算的落點，接進系統，並培訓您的團隊。",
        ),
        problem: M(
          "AI is moving fast, and you don't know where to start.",
          "",
          "AI 進展飛快，您不知道該從哪裡開始。",
        ),
        solution: M(
          "We audit your workflows, add agents and voice to the systems you already have, then train your people to run them.",
          "",
          "我們稽核流程、把代理與語音加進您現有的系統，再培訓團隊自行運作。",
        ),
        outcome: M(
          "Your team runs it without us.",
          "",
          "您的團隊不需要我們也能運作。",
        ),
        metrics: [
          {
            label: M("Optimized for", "", "優化對象"),
            value: M("Your system", "", "您的系統"),
          },
          {
            label: M("First session", "", "首次課程"),
            value: M("Free", "", "免費"),
          },
        ],
        stack: ["OpenAI", "Anthropic", "ElevenLabs", "Workshops", "Playbooks"],
      },
    ] as SalesOffering[],
  },

  technology: {
    title: M("Technology we bring", "", "我們帶來的技術"),
    subtitle: M(
      "Concrete capability, already in production — not a service brochure.",
      "",
      "已在實際環境運行的具體能力——不是型錄上的服務名稱。",
    ),
    items: [
      {
        icon: "bot",
        title: M("AI agents for document workflows", "", "文件流程 AI 代理"),
        body: M(
          "Agents that draft contracts, quotes, and invoices from your templates — humans approve, nothing ships unreviewed.",
          "",
          "代理依您的範本起草合約、報價與發票——由人核准，未審閱不放行。",
        ),
      },
      {
        icon: "message-square",
        title: M(
          "Multilingual AI customer chatbots on LINE, WhatsApp & Telegram",
          "",
          "LINE、WhatsApp、Telegram 多語 AI 客服聊天機器人",
        ),
        body: M(
          "AI assistants that answer customers and staff where they already chat — in Chinese, Vietnamese, and English.",
          "",
          "AI 助理在客戶與員工慣用的通訊軟體上直接應答——中、越、英三語。",
        ),
      },
      {
        icon: "mic",
        title: M("Real-time voice AI", "", "即時語音 AI"),
        body: M(
          "Live speech in and out with ElevenLabs and Deepgram — voice interfaces that hold a conversation.",
          "",
          "以 ElevenLabs 與 Deepgram 實現即時語音輸入輸出——能對話的語音介面。",
        ),
      },
      {
        icon: "credit-card",
        title: M("Payments & Stripe integration", "", "金流與 Stripe 整合"),
        body: M(
          "Subscriptions, checkout, and billing wired in from day one, ready to monetize.",
          "",
          "訂閱、結帳與帳務從第一天就接好，隨時開始獲利。",
        ),
      },
      {
        icon: "smartphone",
        title: M("App Store & Google Play publishing", "", "App Store 與 Google Play 上架"),
        body: M(
          "Cross-platform apps taken all the way through Apple and Google review to launch.",
          "",
          "跨平台應用一路完成 Apple 與 Google 審核直到正式上線。",
        ),
      },
      {
        icon: "server-cog",
        title: M("ERP & internal operations systems", "", "ERP 與內部營運系統"),
        body: M(
          "Lightweight systems built around your actual workflows — not the other way around.",
          "",
          "圍繞您實際流程打造的輕量系統——而不是要您遷就軟體。",
        ),
      },
      {
        icon: "cloud",
        title: M("Cloud architecture & migration", "", "雲端架構與遷移"),
        body: M(
          "AWS-based infrastructure that is monitored, documented, and handed over — you own it.",
          "",
          "以 AWS 為基礎的架構，具備監控、文件與完整交接——所有權歸您。",
        ),
      },
    ],
  },

  process: {
    title: M("Clear and timely delivery", "", "透明交付，沒有黑箱"),
    steps: [
      {
        title: M("Discover", "", "釐清"),
        body: M(
          "Map the bottleneck and define the outcome before code.",
          "",
          "先找出瓶頸、定義成果，再動手寫程式。",
        ),
      },
      {
        title: M("Architect", "", "規劃"),
        body: M(
          "Scoped plan, milestones, a fixed picture of done.",
          "",
          "明確範圍、里程碑，以及「完成」的固定標準。",
        ),
      },
      {
        title: M("Build & sync", "", "開發與同步"),
        body: M(
          "Same-day reviews; you always know what's being built.",
          "",
          "當日回報審閱；您隨時掌握開發進度。",
        ),
      },
      {
        title: M("Ship & support", "", "交付與支援"),
        body: M(
          "Documented, monitored, handed over. You own it.",
          "",
          "完整文件、持續監控、正式交接。成果歸您所有。",
        ),
      },
    ],
    engagementTitle: M("Ways to work with us", "", "合作模式"),
    engagements: [
      {
        id: "development",
        title: M("Development", "", "開發"),
        body: M("Per feature scope + hours.", "", "依功能範圍與工時計價。"),
        steps: [
          {
            title: M("Discover", "", "釐清"),
            body: M(
              "Map the bottleneck and define the outcome before code.",
              "",
              "先找出瓶頸、定義成果，再動手寫程式。",
            ),
          },
          {
            title: M("Architect", "", "規劃"),
            body: M(
              "Scoped plan, milestones, a fixed picture of done.",
              "",
              "明確範圍、里程碑，以及「完成」的固定標準。",
            ),
          },
          {
            title: M("Build & sync", "", "開發與同步"),
            body: M(
              "Same-day reviews; you always know what's being built.",
              "",
              "當日回報審閱；您隨時掌握開發進度。",
            ),
          },
          {
            title: M("Ship & support", "", "交付與支援"),
            body: M(
              "Documented, monitored, handed over. You own it.",
              "",
              "完整文件、持續監控、正式交接。成果歸您所有。",
            ),
          },
        ],
      },
      {
        id: "consulting",
        title: M("Consulting", "", "顧問"),
        body: M("Hourly.", "", "以小時計。"),
        steps: [
          {
            title: M("Assess", "", "評估"),
            body: M(
              "We study your systems, data, and goals to find where AI and automation pay off.",
              "",
              "我們研究您的系統、資料與目標，找出 AI 與自動化能帶來效益之處。",
            ),
          },
          {
            title: M("Prioritize", "", "排序"),
            body: M(
              "A ranked roadmap: what to do first, what to skip, and what it's worth.",
              "",
              "排序後的藍圖：先做什麼、略過什麼、價值多少。",
            ),
          },
          {
            title: M("Advise", "", "建議"),
            body: M(
              "Working sessions with your team on architecture, tools, and trade-offs.",
              "",
              "與您的團隊就架構、工具與取捨進行工作坊。",
            ),
          },
          {
            title: M("Enable", "", "賦能"),
            body: M(
              "Your people leave able to decide and execute on their own.",
              "",
              "讓您的團隊能自行決策與執行。",
            ),
          },
        ],
      },
      {
        id: "partnership",
        title: M("Partnership", "", "長期夥伴"),
        body: M(
          "By scale, longevity, and monthly maintenance.",
          "",
          "依規模、合作期間與每月維運。",
        ),
        steps: [
          {
            title: M("Embed", "", "融入"),
            body: M(
              "We join your team and roadmap as an ongoing engineering partner.",
              "",
              "我們以長期工程夥伴的身分加入您的團隊與藍圖。",
            ),
          },
          {
            title: M("Plan", "", "規劃"),
            body: M(
              "Rolling quarterly priorities tied to your business goals.",
              "",
              "依季度滾動的優先順序，緊扣您的業務目標。",
            ),
          },
          {
            title: M("Build & iterate", "", "開發與迭代"),
            body: M(
              "Continuous delivery, sprint after sprint, with same-day visibility.",
              "",
              "一個接一個 sprint 持續交付，當日即時透明。",
            ),
          },
          {
            title: M("Maintain & scale", "", "維運與擴展"),
            body: M(
              "Monitored, documented, and evolving as you grow.",
              "",
              "持續監控、文件完備，並隨您成長而演進。",
            ),
          },
        ],
      },
    ],
  },

  trust: {
    title: M("Global caliber, local trust", "", "全球實力，在地信任"),
    items: [
      {
        title: M("Founders you can trust here.", "", "值得信任的創辦人"),
        body: M(
          "Nikolas Doan and Brian Nguyen — Taiwan-trained, globally proven AI and product engineering.",
          "",
          "Nikolas Doan 與 Brian Nguyen——台灣培育、國際實證的 AI 與產品工程實力。",
        ),
      },
      {
        title: M("We speak your language.", "", "我們說您的語言"),
        body: M(
          "Chinese with you, Vietnamese to run delivery, English for global tech.",
          "",
          "用中文與您溝通、以越南語執行交付、用英文對接全球技術。",
        ),
      },
      {
        title: M("The same workday.", "", "同一個工作日"),
        body: M(
          "Taipei and Ho Chi Minh City are one hour apart.",
          "",
          "台北與胡志明市只差一小時。",
        ),
      },
      {
        title: M("A real legal entity.", "", "正式合法公司"),
        body: M(
          "Clean cross-border B2B contracts and invoicing.",
          "",
          "乾淨俐落的跨境 B2B 合約與發票。",
        ),
      },
      {
        title: M("Privacy by design.", "", "隱私始於設計"),
        body: M(
          "Architecture designed with Taiwan PDPA in mind.",
          "",
          "系統架構以台灣個資法（PDPA）為前提設計。",
        ),
      },
      {
        title: M("Fair pricing.", "", "公道透明的定價"),
        body: M(
          "Transparent scope and rates. No surprise markups.",
          "",
          "範圍與費率透明，絕無隱藏加價。",
        ),
      },
    ],
  },

  visuals: {
    calculator: {
      title: M(
        "Best investment & quality",
        "",
        "最佳投資與品質",
      ),
      caption: M(
        "Illustrative model — we build the real comparison against your scope and requirements.",
        "",
        "示意模型——我們會依您的範圍與需求，建立真實的成本比較。",
      ),
      sliderLabel: M(
        "Monthly salary of the engineer you'd hire",
        "",
        "您打算聘的工程師月薪",
      ),
      teamLabel: M(
        "Engineers the project needs",
        "",
        "專案所需工程師人數",
      ),
      teamUnit: M("engineers", "", "位工程師"),
      team: { min: 1, max: 6, step: 1, default: 3 },
      // Annual cost = monthly salary × multiplier. Illustrative composition of a hire's true yearly cost.
      segments: [
        { id: "salary", multiplier: 12, label: M("Base salary", "", "本薪") },
        {
          id: "statutory",
          multiplier: 2,
          label: M("Statutory insurance & pension", "", "勞保／健保／勞退"),
        },
        {
          id: "overhead",
          multiplier: 2,
          label: M("Management & tools", "", "管理與工具"),
        },
        {
          id: "recruiting",
          multiplier: 1.5,
          label: M("Recruiting & ramp-up", "", "招募與磨合"),
        },
      ],
      /** Tecxmate total as a share of the in-house total (illustrative, within the deck's 50–70% claim). */
      tecxmateRatio: 0.4,
      inHouseLabel: M("Hiring in-house", "", "自建團隊"),
      tecxmateLabel: M("With Tecxmate", "", "與 Tecxmate 合作"),
      perYear: M("per year", "", "每年"),
      savingsLabel: M("saved per year", "", "每年省下"),
      // Same underlying range ($2,000–$12,000/mo), converted per market:
      // USD ×1, TWD ≈ ×30, VND ≈ ×25,000.
      currencies: {
        en: { locale: "en-US", currency: "USD", min: 2000, max: 12000, step: 250, default: 5000 },
        vi: { locale: "vi-VN", currency: "VND", min: 50000000, max: 300000000, step: 5000000, default: 125000000 },
        zh: { locale: "zh-TW", currency: "TWD", min: 60000, max: 360000, step: 10000, default: 150000 },
      } as Record<Locale, CalculatorCurrency>,
    },

    org: {
      title: M("A unique collaboration", "", "是服務，不是雇傭"),
      toggleBefore: M("Hiring in-house", "", "自行聘僱"),
      toggleAfter: M("With Tecxmate", "", "與 Tecxmate 合作"),
      youLabel: M("You", "", "您"),
      productLabel: M("Product & revenue", "", "產品與營收"),
      burdens: [
        M("Recruiting", "", "招募"),
        M("Payroll", "", "薪資"),
        M("Statutory insurance", "", "勞保健保勞退"),
        M("HR admin", "", "人資行政"),
        M("Management", "", "管理"),
        M("Labor law", "", "勞基法"),
        M("Severance risk", "", "資遣風險"),
      ],
      close: M(
        "The output of a team without the obligations of an employer.",
        "",
        "擁有一支團隊的產出，卻沒有雇主的義務。",
      ),
    },

    voice: {
      title: M("Real-time voice AI", "", "即時語音 AI"),
      subtitle: M(
        "Voice interfaces that hold a conversation — the same pipeline running in our own products today.",
        "",
        "能對話的語音介面——正是我們自家產品運行中的同一套管線。",
      ),
      stages: [
        { id: "in", brand: "", label: M("You speak", "", "您說話") },
        { id: "stt", brand: "Deepgram", label: M("Speech to text", "", "語音轉文字") },
        { id: "llm", brand: "OpenAI · Anthropic", label: M("Reasoning", "", "推理") },
        { id: "tts", brand: "ElevenLabs", label: M("Text to speech", "", "文字轉語音") },
        { id: "out", brand: "", label: M("It answers", "", "即時回應") },
      ],
    },

    freeOffer: {
      badge: M("Consultation", "", "諮詢"),
      text: M(
        "Start with a focused consultation.",
        "",
        "從一次聚焦的諮詢開始。",
      ),
    },
  },

  cta: {
    title: M("The answer is here.", "", "答案就在這裡"),
    body: M(
      "A 30-minute Consultation gives you a clear read on what's possible.",
      "",
      "30 分鐘諮詢讓您清楚了解可行方案。",
    ),
    button: M("Book a Consultation", "", "預約諮詢"),
  },
} as const
