import type { Bi } from "@/lib/product-specs"

/**
 * The words of /services: what we do for a company, for buyers who are not technical. Names are nouns and every line is a
 * full, plain sentence, as on the rest of the site; no slogans. The largest work stands first (Niko, 2026-12-29), and we
 * do not offer customer chatbots. The words people search for (企業 AI 導入, 系統整合, ERP 串接, 數位轉型, 前線部署工程師)
 * stand where they say something true. No client names, cases, numbers, partners or other integrators. ASSISTANT.md,
 * "Client work", tells the chat assistant the same things: change both together.
 */
export type Service = { id: "system-integration" | "on-premises-ai" | "forward-deployed" | "custom-projects" | "ai-workflow"; name: Bi; line: Bi; points: Bi[]; good: Bi; /** what the photo shows */ photo: Bi }

export const SERVICES: Service[] = [
  {
    id: "system-integration",
    name: { en: "System integration", zh: "系統整合" },
    line: {
      en: "We connect the ERP, CRM, accounting software and website that a company already uses. An order or customer record is entered in one system and updated in the others.",
      zh: "我們串接公司現有的 ERP、CRM、會計系統與網站。訂單或客戶資料在一個系統建立後，其他系統會同步更新。",
    },
    points: [
      { en: "Connections between ERP, CRM, accounting software and websites", zh: "ERP、CRM、會計系統與網站的串接" },
      { en: "API development", zh: "API 開發" },
      { en: "Data migration from spreadsheets and older systems", zh: "試算表與舊系統的資料移轉" },
      { en: "Scheduled reports from the connected data", zh: "依串接資料定期產生的報表" },
    ],
    good: { en: "This service suits companies whose staff enter the same data in more than one system.", zh: "適合需要在多個系統重複輸入相同資料的公司。" },
    photo: { en: "A warehouse worker scans drums with a tablet in hand", zh: "倉庫人員拿著平板掃描貨品" },
  },
  {
    id: "on-premises-ai",
    name: { en: "On-premises AI", zh: "地端 AI 導入" },
    line: {
      en: "We install an open AI model on the company's own server and connect it to internal documents and systems. The model runs inside the company network, and the data stays there.",
      zh: "我們在公司自己的伺服器上安裝開放 AI 模型，並連接內部文件與系統。模型在公司內部網路執行，資料也留在公司內。",
    },
    points: [
      { en: "Selection of the model and the server", zh: "模型與伺服器的選型" },
      { en: "Search of internal documents, with the source file shown", zh: "內部文件檢索，並附上來源檔案" },
      { en: "Drafting and summarising of documents", zh: "文件草擬與摘要" },
      { en: "Access rights for each department", zh: "依部門設定的存取權限" },
    ],
    good: { en: "This service suits hospitals, manufacturers and financial companies whose documents have to stay in-house.", zh: "適合文件必須留在內部的醫院、製造業與金融業。" },
    photo: { en: "A server room with a row of server cabinets", zh: "機房裡的一整排伺服器機櫃" },
  },
  {
    id: "forward-deployed",
    name: { en: "Forward deployed engineers", zh: "前線部署工程師" },
    line: {
      en: "An engineer from TECXMATE joins the company's team for the length of a project. The engineer studies the current process, builds the software with the team and trains the staff who will use it.",
      zh: "TECXMATE 的工程師在專案期間加入貴公司的團隊，了解現有流程、與團隊共同開發系統，並為使用的同仁進行教育訓練。",
    },
    points: [
      { en: "Interviews with the staff who do the work", zh: "訪談實際執行工作的同仁" },
      { en: "Selection of the first process to improve", zh: "選定第一項要改善的流程" },
      { en: "Development and testing with the team", zh: "與團隊共同開發與測試" },
      { en: "Staff training and handover", zh: "教育訓練與交接" },
    ],
    good: { en: "This service suits companies that plan to adopt AI and have no software engineers of their own.", zh: "適合計畫導入 AI、但沒有內部軟體工程師的公司。" },
    photo: { en: "An engineer with a laptop talks with a colleague", zh: "工程師拿著筆電和同事討論" },
  },
  {
    id: "custom-projects",
    name: { en: "Custom software development", zh: "客製化系統開發" },
    line: {
      en: "We design and develop software for processes that packaged products do not cover. The client owns the finished product and its source code.",
      zh: "套裝軟體無法涵蓋的流程，由我們設計並開發專屬系統。完成的產品與原始碼歸客戶所有。",
    },
    points: [
      { en: "iOS and Android apps", zh: "iOS 與 Android App" },
      { en: "Web administration panels", zh: "網頁管理後台" },
      { en: "Data analysis and dashboards", zh: "資料分析與儀表板" },
      { en: "Website content for AI search", zh: "AI 搜尋的網站內容（GEO）" },
    ],
    good: { en: "This service suits companies that are building a new product or run a specialised process.", zh: "適合正在開發新產品，或作業流程較為特殊的公司。" },
    photo: { en: "Two colleagues look at a phone and smile", zh: "兩位同事笑著看手機" },
  },
  {
    id: "ai-workflow",
    name: { en: "AI workflow setup and training", zh: "AI 工作流程設定與教育訓練" },
    line: {
      en: "We connect Claude or ChatGPT to the Google Drive a team already uses, and write small Google Apps Script programs for repeated tasks. We then train the staff to use and change them.",
      zh: "我們把 Claude 或 ChatGPT 連接團隊現有的 Google 雲端硬碟，並以 Google Apps Script 撰寫處理例行工作的小程式，再教同仁自行使用與修改。",
    },
    points: [
      { en: "Claude or ChatGPT connected to Google Drive", zh: "Claude 或 ChatGPT 與 Google 雲端硬碟的連接" },
      { en: "Google Apps Script for reports, reminders and forms", zh: "處理報表、提醒與表單的 Google Apps Script" },
      { en: "Prompts and templates for the team's own documents", zh: "依團隊文件撰寫的提示詞與範本" },
      { en: "Staff training and a written guide", zh: "教育訓練與操作手冊" },
    ],
    good: { en: "This service suits small teams that already work in Google Workspace.", zh: "適合已經使用 Google Workspace 的小型團隊。" },
    photo: { en: "A small team looks at a laptop together", zh: "小型團隊一起看著筆電" },
  },
]

/** A task, and the system we would build for it. Examples of the work, not customer cases. */
export const EXAMPLES: { task: Bi; system: Bi }[] = [
  { task: { en: "Order entry", zh: "訂單輸入" }, system: { en: "Orders from the website and the sales team are written to the ERP through its API.", zh: "網站與業務人員的訂單經由 API 寫入 ERP。" } },
  { task: { en: "Internal documents", zh: "內部文件" }, system: { en: "Staff search contracts, manuals and quotations in one place, and each answer names its source file.", zh: "同仁在同一處查詢合約、手冊與報價單，每個答案都附上來源檔案。" } },
  { task: { en: "Monthly reports", zh: "月報表" }, system: { en: "Sales, stock and accounting figures are collected on a schedule and set out in one report.", zh: "系統定期彙整銷售、庫存與會計數字，產生一份報表。" } },
  { task: { en: "Site inspections", zh: "現場檢查" }, system: { en: "Staff record readings and photos in a phone app, which sends them to the main system.", zh: "人員以手機 App 記錄數值與照片，資料直接送到主系統。" } },
  { task: { en: "Forms and email", zh: "表單與郵件" }, system: { en: "A Google Apps Script copies form entries into Sheets and prepares a draft reply in Gmail.", zh: "Google Apps Script 把表單內容寫入試算表，並在 Gmail 建立回覆草稿。" } },
]

export const STEPS: { name: Bi; text: Bi }[] = [
  { name: { en: "Free consultation", zh: "免費諮詢" }, text: { en: "The first call takes 30 minutes. We discuss the current process and say whether we can help.", zh: "第一次通話約 30 分鐘。我們一起討論現有流程，並說明能否協助。" } },
  { name: { en: "Scope and quotation", zh: "範圍與報價" }, text: { en: "We send a written scope of work with the price and the delivery date.", zh: "我們提供書面的工作範圍、費用與交付日期。" } },
  { name: { en: "Development and trial", zh: "開發與試用" }, text: { en: "Staff test an early version, and we adjust it according to their comments.", zh: "同仁試用早期版本，我們依照意見調整。" } },
  { name: { en: "Launch and maintenance", zh: "上線與維護" }, text: { en: "We train the staff and hand over the system. Maintenance is available afterwards.", zh: "我們進行教育訓練並完成交接，之後也可以提供維護。" } },
]

export const TERMS: [Bi, Bi][] = [
  [{ en: "Cost", zh: "費用" }, { en: "The price depends on the scope, and the quotation is agreed before work begins. The first consultation is free.", zh: "費用依工作範圍而定，開始之前先確認報價。第一次諮詢免費。" }],
  [{ en: "Contract", zh: "合作方式" }, { en: "Fixed scope, a monthly retainer or hourly support.", zh: "固定範圍專案、每月顧問，或按小時計費的支援。" }],
  // the only company that can sign today; change this when the Taiwan company exists
  [{ en: "Contracting company", zh: "簽約公司" }, { en: "TECXMATE COMPANY LIMITED, registered in Vietnam.", zh: "TECXMATE COMPANY LIMITED（越南登記）。" }],
  [{ en: "Ownership", zh: "所有權" }, { en: "The finished product and its source code belong to the client.", zh: "完成的產品與原始碼歸客戶所有。" }],
  [{ en: "Company data", zh: "公司資料" }, { en: "On-premises AI runs on the client's own servers, and company data stays inside the company.", zh: "地端 AI 在客戶自己的伺服器上執行，公司資料留在公司內部。" }],
  [{ en: "Existing systems", zh: "現有系統" }, { en: "We check how each existing system can be connected before we send a quotation.", zh: "提供報價之前，我們會先確認每個現有系統的串接方式。" }],
]

/** Guides that show the same kind of work, for readers who arrive from a search. */
export const GUIDES = ["ai-company-policy", "ai-sales-price-list-to-quote", "ai-accounting-invoice-check", "ai-bookkeeping-bank-reconciliation", "ai-factory-8d-report", "ai-admin-meeting-minutes"]
