import type { Bi } from "@/lib/product-specs"

/**
 * The words of /services (Niko, 2026-12-28): what we do for a company, for buyers who are not technical, Traditional
 * Chinese first. The words they search for (企業 AI 導入, 系統整合, ERP 串接, 數位轉型, 前線部署工程師) stand where they
 * say something true. No client names, cases, numbers, partners or other integrators. ASSISTANT.md, "Client work", tells
 * the chat assistant the same things: change both together.
 */
export type Service = { id: "forward-deployed" | "ai-integration" | "system-integration" | "custom-projects"; name: Bi; line: Bi; points: Bi[]; good: Bi; /** what the photo shows */ photo: Bi }

export const SERVICES: Service[] = [
  {
    id: "forward-deployed",
    name: { en: "Forward deployed engineers", zh: "前線部署工程師" },
    line: {
      en: "Our engineers work with your team, learn how the work is done today, and build the tool in the same place it will be used.",
      zh: "我們的工程師和您的團隊一起工作，先了解現在的做法，再把工具直接做進日常流程裡。",
    },
    points: [
      { en: "Interviews with the people who do the work", zh: "訪談實際執行工作的同仁" },
      { en: "One process chosen to start with", zh: "選出一個最適合先做的流程" },
      { en: "Building and adjusting with your team", zh: "和您的團隊一起開發、調整" },
      { en: "Training and handover to your staff", zh: "教育訓練，並交接給您的同仁" },
    ],
    good: { en: "For a company that wants to use AI and has no engineers of its own.", zh: "適合想導入 AI、但沒有自己工程師的公司。" },
    photo: { en: "An engineer with a laptop talks with a colleague", zh: "工程師拿著筆電和同事討論" },
  },
  {
    id: "ai-integration",
    name: { en: "AI integration", zh: "企業 AI 導入" },
    line: {
      en: "We put AI into the systems your staff and customers already use, so nobody has to learn a new one.",
      zh: "我們把 AI 接進員工和客戶已經在用的系統，不需要重新學一套新工具。",
    },
    points: [
      { en: "Chatbots on LINE, WhatsApp and Telegram", zh: "LINE、WhatsApp、Telegram 客服機器人" },
      { en: "AI agents that carry out steps in your process", zh: "能執行流程步驟的 AI 代理" },
      { en: "Answers from your own documents", zh: "從公司文件找答案的知識庫" },
      { en: "Real-time voice", zh: "即時語音應用" },
    ],
    good: { en: "For repeated questions, paperwork and searching through files.", zh: "適合重複的詢問、文書作業和翻找文件的工作。" },
    photo: { en: "A café team looks at a laptop together", zh: "咖啡店團隊一起看著筆電" },
  },
  {
    id: "system-integration",
    name: { en: "System integration", zh: "系統整合" },
    line: {
      en: "We connect the systems you already have, so data is typed once and appears wherever it is needed.",
      zh: "我們把您現有的系統串接起來，資料只要輸入一次，需要的地方都看得到。",
    },
    points: [
      { en: "ERP, CRM, accounting and website connections", zh: "ERP、CRM、會計系統與網站串接" },
      { en: "API development", zh: "API 開發與串接" },
      { en: "Data brought together from spreadsheets and old systems", zh: "整理試算表與舊系統的資料" },
      { en: "Reports that update by themselves", zh: "自動更新的報表" },
    ],
    good: { en: "For staff who copy the same data from one system to another.", zh: "適合同仁還在不同系統之間重複輸入資料的公司。" },
    photo: { en: "A warehouse worker scans drums with a tablet in hand", zh: "倉庫人員拿著平板掃描貨品" },
  },
  {
    id: "custom-projects",
    name: { en: "Custom projects", zh: "客製化系統開發" },
    line: {
      en: "When no ready-made software fits, we design and build it for you, from the first screen to daily operation.",
      zh: "市面上找不到合適的軟體時，我們為您設計、開發，從第一個畫面做到每天穩定使用。",
    },
    points: [
      { en: "iOS and Android apps", zh: "iOS 與 Android App" },
      { en: "Web admin panels", zh: "網頁管理後台" },
      { en: "Data analysis and dashboards", zh: "資料分析與儀表板" },
      { en: "Pages rewritten for AI search", zh: "AI 搜尋能見度（GEO）" },
    ],
    good: { en: "For a new product, or a process that is special to your company.", zh: "適合新產品，或貴公司特有的作業流程。" },
    photo: { en: "Two colleagues look at a phone and smile", zh: "兩位同事笑著看手機" },
  },
]

/** Everyday work on the left, what we would build on the right. Examples of the work, not customer cases. */
export const STARTS: { now: Bi; next: Bi; service: Service["id"] }[] = [
  { service: "ai-integration", now: { en: "Customers ask the same questions on LINE every day", zh: "客戶每天在 LINE 上問一樣的問題" }, next: { en: "A chatbot answers them and passes the rest to your staff", zh: "客服機器人先回答，其他的轉給同仁" } },
  { service: "system-integration", now: { en: "Orders are typed again into the ERP", zh: "訂單要再輸入一次到 ERP" }, next: { en: "Orders go into the ERP by themselves", zh: "訂單自動進入 ERP" } },
  { service: "ai-integration", now: { en: "The answer is somewhere in the shared folder", zh: "答案藏在共用資料夾的某個檔案裡" }, next: { en: "Staff ask, and get the answer with the file it came from", zh: "同仁直接提問，答案附上出處檔案" } },
  { service: "system-integration", now: { en: "The monthly report is put together by hand", zh: "每個月手動整理報表" }, next: { en: "The report is ready when you open it", zh: "打開就是整理好的報表" } },
  { service: "custom-projects", now: { en: "Field staff write on paper and type it in later", zh: "外勤人員先寫紙本，回來再輸入" }, next: { en: "An app records it on the spot", zh: "用 App 在現場直接記錄" } },
]

export const STEPS: { name: Bi; text: Bi }[] = [
  { name: { en: "Free consultation", zh: "免費諮詢" }, text: { en: "30 minutes. You describe the work, and we say whether we can help.", zh: "30 分鐘。您說明工作內容，我們告訴您能不能幫上忙。" } },
  { name: { en: "Scope and quote", zh: "範圍與報價" }, text: { en: "We write down what will be built, what it costs and when it will be ready.", zh: "我們列出要做什麼、費用多少、什麼時候完成。" } },
  { name: { en: "Building and trial", zh: "開發與試用" }, text: { en: "Your staff try it early, and we change it from what they say.", zh: "同仁提早試用，我們依照意見修改。" } },
  { name: { en: "Launch and support", zh: "上線與維護" }, text: { en: "We train your staff, hand it over and look after it if you wish.", zh: "我們教同仁使用、完成交接，也可以繼續維護。" } },
]

export const TERMS: [Bi, Bi][] = [
  [{ en: "Cost", zh: "費用" }, { en: "It depends on the scope, and you see the quote before any work begins. The first consultation is free.", zh: "依工作範圍報價，開始之前您會先看到報價。第一次諮詢免費。" }],
  [{ en: "Contract", zh: "合作方式" }, { en: "Fixed scope, a monthly retainer or hourly support.", zh: "固定範圍專案、每月顧問，或按小時計費的支援。" }],
  // the only company that can sign today; change this when the Taiwan company exists
  [{ en: "Contracting company", zh: "簽約公司" }, { en: "TECXMATE COMPANY LIMITED, registered in Vietnam.", zh: "TECXMATE COMPANY LIMITED（越南登記）。" }],
  [{ en: "Ownership", zh: "所有權" }, { en: "The product and its source code belong to you.", zh: "成品和原始碼都屬於您。" }],
  [{ en: "Company data", zh: "公司資料" }, { en: "The AI can run on your own servers, so company data stays inside the company.", zh: "AI 可以在您自己的伺服器上執行，公司資料留在公司內部。" }],
  [{ en: "Your present systems", zh: "現有系統" }, { en: "We work with what you have. Tell us its name, and we check how it can be connected.", zh: "我們配合您現有的系統。請告訴我們系統名稱，我們會先確認串接方式。" }],
]

/** Guides that show the same kind of work, for readers who arrive from a search. */
export const GUIDES = ["ai-company-policy", "ai-customer-service-line-replies", "ai-sales-price-list-to-quote", "ai-accounting-invoice-check", "ai-factory-8d-report", "ai-admin-meeting-minutes"]
