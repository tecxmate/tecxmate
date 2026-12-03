import { putStored, readStoredJSON, storageConfigured } from "./storage"
import { company } from "./company"

export type Locale = "en" | "vi" | "zh"
export type Localized = Record<Locale, string>

export type TeamMember = {
  id: string
  name: string
  role: Localized
  description: Localized
  photo: string
  linkedin: string
  twitter: string
  socialIcon: "academic" | "company"
}

/** Allowed service icons (keys map to lucide-react components in services-section.tsx). */
export const SERVICE_ICONS = ["smartphone", "layout", "brain", "zap", "bot", "server-cog"] as const
export type ServiceIcon = (typeof SERVICE_ICONS)[number]

export type Service = {
  id: string
  icon: ServiceIcon
  title: Localized
  description: Localized
}

export type ChatbotQuickQuestion = {
  id: string
  label: Localized
}

export type ChatbotConfig = {
  enabled: boolean
  memoryEnabled: boolean
  title: Localized
  subtitle: Localized
  greeting: Localized
  placeholder: Localized
  systemPrompt: Localized
  knowledge: Localized
  quickQuestions: ChatbotQuickQuestion[]
  escalation: {
    primaryChannel: "line"
    contactEmail: string
    lineLabel: string
    lineUrl: string
    message: Localized
  }
  limits: {
    retainDays: number
    maxInputChars: number
    maxMessagesPerHour: number
  }
}

export type AboutSection = {
  id: string
  heading: Localized
  paragraphs: Localized[]
  bullets: Localized[]
}

export type Phone = { display: string; tel: string }

export type CompanyInfo = {
  name: string
  legalName: { en: string; vi: string }
  formation: string
  address: { street: string; locality: string; country: string; countryCode: string }
  addressDisplay: Localized
  taxNumber: string
  operatingMarkets: string[]
  contactEmail: string
  phone: { us: Phone; tw: Phone; vn: Phone }
  social: { facebook: string; x: string; instagram: string; linkedin: string; booking: string }
}

export type SeoMetadata = {
  title: string
  description: string
  keywords: string[]
  ogTitle: string
  ogDescription: string
  twitterDescription: string
  twitterCreator: string
}

export type HeroLogo = { name: string; src: string }

/**
 * Admin overrides for the two proof-section stat figures shown under each
 * service. Keyed by the offering's code id — a service that no longer exists
 * in code just has its override ignored, and a service with no override falls
 * back to the metrics defined alongside it in lib/sales-deck.ts.
 */
export type ProofMetricOverride = {
  offeringId: string
  metrics: { label: Localized; value: Localized }[]
}

/**
 * Editable homepage pieces that otherwise live hardcoded in components /
 * lib/sales-deck.ts: the hero partner-logo carousel, the bottom call-to-action
 * band, and the proof-section stat figures. Defaults mirror the current live
 * values so an empty Blob renders identically to today.
 */
export type HomepageBlocks = {
  heroLogos: { enabled: boolean; caption: Localized; items: HeroLogo[] }
  cta: { title: Localized; body: Localized; buttonLabel: Localized; url: string }
  proofMetrics: ProofMetricOverride[]
}

export const SECTION_KEYS = [
  "hero",
  "problem",
  "economics",
  "proof",
  "technology",
  "process",
  "trust",
  "cta",
  "projects",
  "services",
  "team",
  "blog",
  "stories",
  "products",
  "about",
  "tecxbook",
] as const
export type SectionKey = (typeof SECTION_KEYS)[number]

/**
 * Homepage sections in their default top-to-bottom order. Only these are reorderable —
 * the remaining SECTION_KEYS are navigation/standalone-page toggles.
 */
export const HOMEPAGE_SECTION_KEYS = [
  "hero",
  "stories",
  "team",
  "products",
  "proof",
  "economics",
  "problem",
  "technology",
  "process",
  "blog",
  "cta",
] as const
export type HomepageSectionKey = (typeof HOMEPAGE_SECTION_KEYS)[number]
export type SectionVisibility = Record<SectionKey, boolean>

export const defaultSectionVisibility: SectionVisibility = {
  hero: true,
  problem: true,
  economics: true,
  proof: true,
  technology: true,
  process: true,
  trust: true,
  cta: true,
  projects: false,
  services: false,
  team: true,
  blog: true,
  stories: true,
  products: true,
  about: true,
  tecxbook: true,
}

export type SiteContent = {
  settings: { sections: SectionVisibility; homepageOrder?: HomepageSectionKey[] }
  team: TeamMember[]
  hero: { title: Localized; subtitle: Localized; cta: { label: Localized; url: string } }
  services: { title: Localized; items: Service[] }
  chatbot: ChatbotConfig
  about: { subtitle: Localized; sections: AboutSection[] }
  company: CompanyInfo
  seo: SeoMetadata
  homepage: HomepageBlocks
}

const CONTENT_PATHNAME = "site-content/content.json"

export function isBlobConfigured(): boolean {
  return storageConfigured()
}

/** Build a Localized value from a single string (used for current English-only defaults). */
function L(value: string): Localized {
  return { en: value, vi: value, zh: value }
}

/** Build a fully-translated Localized value. */
function M(en: string, vi: string, zh: string): Localized {
  return { en, vi, zh }
}

/** Defaults mirror the current live site so an empty Blob renders identically to today. */
export const defaultContent: SiteContent = {
  settings: {
    sections: { ...defaultSectionVisibility },
    homepageOrder: [...HOMEPAGE_SECTION_KEYS],
  },
  team: [
    {
      id: "nikolas",
      name: "Nikolas Doan 段皇方",
      role: L("CEO"),
      description: M(
        "MSc AI/Robotics (NTU, exp. '26). Former Google Cloud Startups. CEO TECXMATE.COM",
        "",
        "NTU 人工智慧／機器人碩士（預計 2026 年取得）。前 Google Cloud Startups。TECXMATE.COM 執行長",
      ),
      photo: "/avatars/niko_ava_color.jpg",
      linkedin: "https://www.linkedin.com/in/nikolasdoan/",
      twitter:
        "https://scholar.google.com/citations?hl=en&view_op=list_works&gmla=AH8HC4wBT4T5k1ixLLhNjPNv_RVi-PwijNu8oMXqf4mh7nL21PUT5zluCMjJkZyOBmcdy1_51pRTnYe7erhljl_XOl2nQ3XXV8TW7isW6-0&user=ffn9iV8AAAAJ",
      socialIcon: "academic",
    },
    {
      id: "brian",
      name: "Brian Nguyen 阮文貴",
      role: L("CTO"),
      description: M(
        "MS Gamification Engineering (NTUST, exp. '27). Built 3+ apps on App Store. Specialist in game mechanics for learning.",
        "",
        "NTUST 遊戲化工程碩士（預計 2027 年取得）。已在 App Store 推出 3 款以上應用程式。專長為學習導向的遊戲機制。",
      ),
      photo: "/avatars/brian_avatar.png",
      linkedin: "https://www.linkedin.com/in/brian-nguyen-587825235/",
      twitter: "https://www.tecxmate.com",
      socialIcon: "company",
    },
    {
      id: "andrea",
      name: "Andrea Peretto",
      role: M("Business Developer", "", "業務開發"),
      description: L(""),
      photo: "/avatars/peretto_avatar.JPG",
      linkedin: "https://vn.linkedin.com/in/peretto-andrea-53624738",
      twitter: "https://www.tecxmate.com",
      socialIcon: "company",
    },
  ],
  hero: {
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
    cta: {
      label: M("Book a consultation call", "", "預約諮詢通話"),
      url: "https://cal.com/nikolasdoan/30min",
    },
  },
  services: {
    title: M("Our Services", "", "我們的服務"),
    items: [
      {
        id: "mobile-app-development",
        icon: "smartphone",
        title: M(
          "iOS & Android App Development",
          "",
          "iOS 與 Android 應用程式開發",
        ),
        description: M(
          "Native and cross-platform mobile applications built for performance and user experience.",
          "",
          "兼顧效能與使用者體驗的原生及跨平台行動應用程式。",
        ),
      },
      {
        id: "website-development",
        icon: "layout",
        title: M("Website Development", "", "網站開發"),
        description: M(
          "Responsive, high-performance websites and modern web applications built to scale.",
          "",
          "具備高響應性、高效能且易於擴展的現代網頁應用程式。",
        ),
      },
      {
        id: "ai-applications",
        icon: "brain",
        title: M("AI Application Development", "", "AI 應用程式開發"),
        description: M(
          "ML, NLP, and computer vision solutions — from chatbots to predictive analytics.",
          "",
          "機器學習、自然語言處理與電腦視覺方案 — 從聊天機器人到預測分析。",
        ),
      },
      {
        id: "business-automation",
        icon: "zap",
        title: M("Business Automation", "", "業務自動化"),
        description: M(
          "Workflow automation, system integration, and operational streamlining.",
          "",
          "工作流程自動化、系統整合與營運流程精簡。",
        ),
      },
      {
        id: "ai-integration",
        icon: "bot",
        title: M("AI Integration & Consulting", "", "AI 整合與諮詢"),
        description: M(
          "AI strategy, tool selection, and hands-on implementation support.",
          "",
          "AI 策略規劃、工具選用及實作支援。",
        ),
      },
      {
        id: "custom-erp",
        icon: "server-cog",
        title: M(
          "Custom ERP & Operations Systems",
          "",
          "客製化 ERP 與營運系統",
        ),
        description: M(
          "Lightweight ERP systems built around your actual workflows.",
          "",
          "根據您的實際工作流程量身打造的輕量化 ERP 系統。",
        ),
      },
    ],
  },
  chatbot: {
    enabled: true,
    memoryEnabled: true,
    title: M("Tecxmate Assistant", "", "Tecxmate 助理"),
    subtitle: M("Online", "", "線上"),
    greeting: M(
      "Hi! Tell me what you want to build, automate, or clarify. I can answer in any language.",
      "",
      "您好！請告訴我您想打造、導入自動化，或想釐清的問題。我可以用任何語言回答。",
    ),
    placeholder: M("Ask about Tecxmate services...", "", "詢問 Tecxmate 服務..."),
    systemPrompt: M(
      [
        "You are Tecxmate's website support assistant.",
        "Answer prospective customers clearly and concisely.",
        "Use the same language as the customer unless they ask otherwise.",
        "Use only the supplied Tecxmate knowledge and public website context for company-specific claims.",
        "If you are unsure, say so and offer to connect the customer to LINE.",
        "Do not invent pricing, delivery dates, client names, legal guarantees, or private company details.",
        "Only ask for contact information if the customer volunteers to be contacted or asks for a human follow-up.",
        "Escalate to a human when the customer asks for a person, asks for a quote/proposal, gives contact details, reports dissatisfaction, or asks something you cannot answer well.",
      ].join("\n"),
      "",
      [
        "你是 Tecxmate 網站的客服助理。",
        "清楚、精簡地回答潛在客戶。",
        "除非客戶要求，否則使用客戶目前使用的語言。",
        "公司相關資訊只能依據提供的 Tecxmate 知識與公開網站內容。",
        "如果不確定，請坦白說明，並提供轉接 LINE 的選項。",
        "不要編造價格、交付日期、客戶名稱、法律保證或公司內部資訊。",
        "只有在客戶主動留下資料或要求真人跟進時，才詢問聯絡資訊。",
        "當客戶要求真人、詢問報價/提案、留下聯絡資料、表示不滿，或詢問你無法妥善回答的內容時，請轉接真人。",
      ].join("\n"),
    ),
    knowledge: M(
      "Tecxmate provides senior AI and software delivery for SMEs: mobile apps, websites, AI applications, automation, chatbots, voice AI, cloud infrastructure, and support. The first consultation can be free. Primary contact channels are LINE, WhatsApp, email, and a 30-minute booking link.",
      "",
      "Tecxmate 為中小企業提供資深 AI 與軟體交付：行動 App、網站、AI 應用、自動化、聊天機器人、語音 AI、雲端基礎架構與支援。首次諮詢可免費。主要聯絡方式為 LINE、WhatsApp、email 與 30 分鐘預約連結。",
    ),
    quickQuestions: [
      { id: "services", label: M("What can Tecxmate build?", "", "Tecxmate 可以做什麼？") },
      { id: "cost", label: M("How much does a project cost?", "", "專案費用大概多少？") },
      { id: "timeline", label: M("How long does delivery take?", "", "交付需要多久？") },
      { id: "human", label: M("Talk to a human", "", "找真人協助") },
    ],
    escalation: {
      primaryChannel: "line",
      contactEmail: company.contactEmail,
      lineLabel: "LINE",
      lineUrl: "https://lin.ee/PHAOtCo",
      message: M(
        "I may not be the best person to finish this. I can connect you with Tecxmate on LINE, or you can leave your email/phone if you want us to follow up.",
        "",
        "這個問題可能需要真人協助。您可以透過 LINE 聯絡 Tecxmate，或主動留下 email/電話讓我們回覆。",
      ),
    },
    limits: {
      retainDays: 90,
      maxInputChars: 1200,
      maxMessagesPerHour: 30,
    },
  },
  about: {
    subtitle: M(
      "Empowering SMEs and Founders with premier technology consultancy and solutions",
      "",
      "以頂尖的技術顧問與解決方案，賦能中小企業與創辦人",
    ),
    sections: [
      {
        id: "mission",
        heading: M("Our Mission", "", "我們的使命"),
        paragraphs: [
          M(
            "At Tecxmate, we believe that technology should be accessible and transformative for businesses of all sizes. We are an LLC headquartered in Ho Chi Minh City, Vietnam, with operations in Taiwan, the US, and Vietnam. We specialize in delivering cutting-edge technology solutions that help SMEs and startups thrive in the digital age.",
            "",
            "在 Tecxmate，我們相信技術應該人人可用，並為各種規模的企業帶來實質改變。我們是一家總部位於越南胡志明市的有限責任公司，業務遍及台灣、美國與越南。我們專注於提供尖端技術解決方案，協助中小企業與新創在數位時代中成長茁壯。",
          ),
          M(
            "We incorporate AI into our core operations while leveraging human talents to achieve maximum delivery speed and product quality. Our mission is to give every business the tools they need to stay competitive and benefit from the world of modern technology.",
            "",
            "我們將 AI 導入核心營運，並結合人才的專業判斷，以達到最快的交付速度與最佳的產品品質。我們的使命是讓每一家企業都能取得所需工具，保持競爭力並從現代技術中獲益。",
          ),
        ],
        bullets: [],
      },
      {
        id: "what-we-do",
        heading: M("What We Do", "", "我們提供什麼"),
        paragraphs: [
          M(
            "We provide comprehensive technology consultancy and solutions, including:",
            "",
            "我們提供全方位的技術顧問與解決方案，包括：",
          ),
        ],
        bullets: [
          M(
            "AI Application Development - Building intelligent applications powered by machine learning, NLP, and computer vision",
            "",
            "AI 應用開發 – 打造以機器學習、自然語言處理與電腦視覺驅動的智慧應用",
          ),
          M(
            "Business Automation - Automating workflows, streamlining operations, and integrating systems",
            "",
            "企業流程自動化 – 自動化工作流程、精簡營運並整合系統",
          ),
          M(
            "AI Chatbot Development - Building chatbots for Line, Messenger, Telegram, and customer service automation",
            "",
            "AI 聊天機器人開發 – 建置 Line、Messenger、Telegram 聊天機器人與客服自動化",
          ),
          M(
            "Digital Transformation - Helping businesses transform their operations with modern technology",
            "",
            "數位轉型 – 協助企業以現代技術轉型營運",
          ),
        ],
      },
      {
        id: "approach",
        heading: M("Our Approach", "", "我們的做法"),
        paragraphs: [
          M(
            "We combine the power of AI with human expertise to deliver fast, high-quality solutions. Our approach focuses on:",
            "",
            "我們結合 AI 的效率與人的專業判斷，快速交付高品質的解決方案。我們的做法著重於：",
          ),
        ],
        bullets: [
          M(
            "Fast delivery without compromising quality",
            "",
            "快速交付，且不犧牲品質",
          ),
          M(
            "Innovative solutions tailored to your business needs",
            "",
            "依您的業務需求量身打造的創新解決方案",
          ),
          M(
            "Cost-effective solutions for SMEs and startups",
            "",
            "為中小企業與新創打造的高性價比方案",
          ),
          M(
            "Ongoing support and partnership",
            "",
            "持續的支援與長期合作",
          ),
        ],
      },
      {
        id: "why-choose",
        heading: M("Why Choose Tecxmate", "", "為什麼選擇 Tecxmate"),
        paragraphs: [
          M(
            "We serve clients worldwide with professional, high-quality technology solutions. Whether you're a startup looking to build your first AI application or an established SME seeking to automate operations, we're here to help you build the future.",
            "",
            "我們以專業、高品質的技術解決方案服務全球客戶。無論您是正要打造第一個 AI 應用的新創，或是希望自動化營運的成熟中小企業，我們都能協助您打造未來。",
          ),
        ],
        bullets: [],
      },
    ],
  },
  company: {
    name: company.name,
    legalName: { ...company.legalName },
    formation: company.formation,
    address: { ...company.address },
    addressDisplay: { ...company.addressDisplay },
    taxNumber: company.taxNumber,
    operatingMarkets: [...company.operatingMarkets],
    contactEmail: company.contactEmail,
    phone: {
      us: { ...company.phone.us },
      tw: { ...company.phone.tw },
      vn: { ...company.phone.vn },
    },
    social: { ...company.social },
  },
  seo: {
    // Kept under ~60 characters so Google does not truncate it in results.
    title: "TECXMATE — Frontier AI products",
    description:
      "TECXMATE builds AI-native products: TecxMap (Taiwan business map), Voltecx (power electronics and PCB simulator), VoiceTecx (dictation for Mac), CoreTecx (enterprise AI infrastructure), AlphaTecx (Taiwan stock AI) and TecxWork (hiring).",
    keywords: [
      "AI-native products",
      "Taiwan business map",
      "Taiwan open data",
      "Taiwan local AI",
      "Taiwan stock AI",
      "MCP connector",
      "power electronics simulator",
      "PCB simulator",
      "AI integration",
      "app development",
    ],
    ogTitle: "TECXMATE — Frontier AI products",
    ogDescription: "TECXMATE builds AI-native products: TecxMap (Taiwan business map), Voltecx (power electronics and PCB simulator), VoiceTecx (dictation for Mac), CoreTecx (enterprise AI infrastructure), AlphaTecx (Taiwan stock AI) and TecxWork (hiring).",
    twitterDescription: "AI-native products for Taiwan data, stock markets and circuit design.",
    twitterCreator: "@tecxmate",
  },
  homepage: {
    heroLogos: {
      // Off by default: the carousel is currently not shown on the live hero.
      // Turn it on in Admin → Homepage Blocks once the logos are set.
      enabled: false,
      caption: M("with partners from", "", "合作夥伴來自"),
      items: [
        { name: "Crypted", src: "/logos/crypted.png" },
        { name: "HealthMaxers", src: "/logos/healthmaxers.png" },
        { name: "IPRP Shield", src: "/logos/IPRPSHIELD.png" },
        { name: "CHI CHI Vietnamese", src: "/logos/chichi.png" },
      ],
    },
    cta: {
      title: M("The answer is here.", "", "答案就在這裡"),
      body: M(
        "A 30-minute Consultation gives you a clear read on what's possible.",
        "",
        "30 分鐘諮詢讓您清楚了解可行方案。",
      ),
      buttonLabel: M("Book a Consultation", "", "預約諮詢"),
      url: "https://cal.com/nikolasdoan/30min",
    },
    proofMetrics: [
      {
        offeringId: "ai-agents",
        metrics: [
          { label: M("Runs on", "", "運行於"), value: M("Your documents", "", "您的文件") },
          { label: M("Serves", "", "服務對象"), value: M("Staff & customers", "", "員工與客戶") },
        ],
      },
      {
        offeringId: "apps",
        metrics: [
          { label: M("MVP", "", "MVP"), value: M("6 weeks", "", "6 週") },
          { label: M("Platforms", "", "平台"), value: M("iOS · Android · Web", "", "iOS · Android · Web") },
        ],
      },
      {
        offeringId: "modernize",
        metrics: [
          { label: M("Office productivity", "", "辦公生產力"), value: M("+70–80%", "", "+70–80%") },
          { label: M("Auto-drafted", "", "自動起草"), value: M("~90%", "", "約 90%") },
        ],
      },
      {
        offeringId: "ai-seo",
        metrics: [
          { label: M("Optimized for", "", "優化對象"), value: M("ChatGPT · Gemini · Perplexity · Claude", "", "ChatGPT · Gemini · Perplexity · Claude") },
          { label: M("Reported", "", "回報"), value: M("Monthly", "", "每月") },
        ],
      },
      {
        offeringId: "data",
        metrics: [
          { label: M("Delivered as", "", "交付格式"), value: M("Reports & dashboards", "", "報告與儀表板") },
          { label: M("You keep", "", "歸您所有"), value: M("The data", "", "全部資料") },
        ],
      },
      {
        offeringId: "ai-integration",
        metrics: [
          { label: M("Optimized for", "", "優化對象"), value: M("Your system", "", "您的系統") },
          { label: M("First session", "", "首次課程"), value: M("Free", "", "免費") },
        ],
      },
    ],
  },
}

function mergeHomepage(stored?: Partial<HomepageBlocks>): HomepageBlocks {
  const d = defaultContent.homepage
  return {
    heroLogos: {
      enabled: stored?.heroLogos?.enabled ?? d.heroLogos.enabled,
      caption: { ...d.heroLogos.caption, ...stored?.heroLogos?.caption },
      // A stored array wins wholesale (the admin edits the full list); only
      // fall back to defaults when nothing was ever saved.
      items: stored?.heroLogos?.items ?? d.heroLogos.items,
    },
    cta: {
      title: { ...d.cta.title, ...stored?.cta?.title },
      body: { ...d.cta.body, ...stored?.cta?.body },
      buttonLabel: { ...d.cta.buttonLabel, ...stored?.cta?.buttonLabel },
      // Blank/missing URL falls back so an older blob can't produce a dead button.
      url: stored?.cta?.url?.trim() || d.cta.url,
    },
    proofMetrics: stored?.proofMetrics ?? d.proofMetrics,
  }
}

function mergeContent(stored?: Partial<SiteContent>): SiteContent {
  if (!stored) return defaultContent

  const storedHeroTitle = stored.hero?.title?.en?.trim()
  const storedHeroSubtitle = stored.hero?.subtitle?.en?.trim()
  const usesLegacyHero =
    storedHeroTitle === "Top-tier engineering, without the overhead" ||
    storedHeroSubtitle === "Senior AI and software delivery for SMEs. One senior team, one invoice, shipping in weeks."
  const hero = usesLegacyHero
    ? defaultContent.hero
    : {
        title: {
          ...defaultContent.hero.title,
          ...stored.hero?.title,
        },
        subtitle: {
          ...defaultContent.hero.subtitle,
          ...stored.hero?.subtitle,
        },
        cta: {
          label: {
            ...defaultContent.hero.cta.label,
            ...stored.hero?.cta?.label,
          },
          // Empty string is a valid "cleared" URL only if intentional; treat a
          // missing/blank stored URL as "use the default" so an older saved
          // content blob (written before the CTA was editable) still renders
          // the working calendar link instead of a dead button.
          url: stored.hero?.cta?.url?.trim() || defaultContent.hero.cta.url,
        },
      }

  return {
    ...defaultContent,
    ...stored,
    hero,
    homepage: mergeHomepage(stored.homepage),
    company: {
      ...defaultContent.company,
      ...stored.company,
      legalName: {
        ...defaultContent.company.legalName,
        ...stored.company?.legalName,
      },
      address: {
        ...defaultContent.company.address,
        ...stored.company?.address,
      },
      addressDisplay: {
        ...defaultContent.company.addressDisplay,
        ...stored.company?.addressDisplay,
      },
      phone: {
        ...defaultContent.company.phone,
        ...stored.company?.phone,
      },
      social: {
        ...defaultContent.company.social,
        ...stored.company?.social,
      },
      operatingMarkets: stored.company?.operatingMarkets ?? defaultContent.company.operatingMarkets,
    },
    settings: {
      ...defaultContent.settings,
      ...stored.settings,
      sections: {
        ...defaultContent.settings.sections,
        ...stored.settings?.sections,
      },
    },
    chatbot: {
      ...defaultContent.chatbot,
      ...stored.chatbot,
      title: {
        ...defaultContent.chatbot.title,
        ...stored.chatbot?.title,
      },
      subtitle: {
        ...defaultContent.chatbot.subtitle,
        ...stored.chatbot?.subtitle,
      },
      greeting: {
        ...defaultContent.chatbot.greeting,
        ...stored.chatbot?.greeting,
      },
      placeholder: {
        ...defaultContent.chatbot.placeholder,
        ...stored.chatbot?.placeholder,
      },
      systemPrompt: {
        ...defaultContent.chatbot.systemPrompt,
        ...stored.chatbot?.systemPrompt,
      },
      knowledge: {
        ...defaultContent.chatbot.knowledge,
        ...stored.chatbot?.knowledge,
      },
      quickQuestions: stored.chatbot?.quickQuestions ?? defaultContent.chatbot.quickQuestions,
      escalation: {
        ...defaultContent.chatbot.escalation,
        ...stored.chatbot?.escalation,
        message: {
          ...defaultContent.chatbot.escalation.message,
          ...stored.chatbot?.escalation?.message,
        },
      },
      limits: {
        ...defaultContent.chatbot.limits,
        ...stored.chatbot?.limits,
      },
    },
  }
}

export function isSectionEnabled(content: SiteContent, section: SectionKey): boolean {
  return content.settings.sections[section] !== false
}

function isHomepageSectionKey(value: unknown): value is HomepageSectionKey {
  return HOMEPAGE_SECTION_KEYS.includes(value as HomepageSectionKey)
}

/**
 * The saved homepage order, sanitised: unknown/duplicate keys dropped, and any key missing
 * from the saved list appended in default order so a newly added section never disappears.
 */
export function homepageSectionOrder(content: SiteContent): HomepageSectionKey[] {
  const saved = content.settings.homepageOrder ?? []
  const ordered: HomepageSectionKey[] = []
  for (const key of saved) {
    if (isHomepageSectionKey(key) && !ordered.includes(key)) ordered.push(key)
  }
  for (const key of HOMEPAGE_SECTION_KEYS) {
    if (!ordered.includes(key)) ordered.push(key)
  }
  return ordered
}

/**
 * Read stored content merged over defaults. Falls back to defaults when storage is empty/unconfigured.
 * Pass `{ revalidate: n }` to ISR-cache the read (used by layout metadata so reading SEO content
 * doesn't force every page dynamic); the default no-store read is for always-fresh consumers.
 */
export async function readContent(opts?: { revalidate?: number }): Promise<SiteContent> {
  const stored = await readStoredJSON<Partial<SiteContent>>(CONTENT_PATHNAME, opts)
  return stored ? mergeContent(withoutVietnamese(stored)) : defaultContent
}

/**
 * The site is English and Chinese only, with no Vietnamese anywhere (Niko, 2026-12-03). Content saved through the
 * admin before that still carries Vietnamese text under `vi` keys, and the whole content object reaches the page, so
 * every `vi` string is blanked on read. The `vi` fields stay in the types until the admin drops them.
 */
function withoutVietnamese<T>(value: T): T {
  if (Array.isArray(value)) return value.map(withoutVietnamese) as T
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[k] = k === "vi" && typeof v === "string" ? "" : withoutVietnamese(v)
    }
    return out as T
  }
  return value
}

export async function writeContent(content: SiteContent): Promise<void> {
  await putStored(CONTENT_PATHNAME, JSON.stringify(content), "application/json", { cacheSeconds: 60 })
}

/** Upload an image (team avatar, etc.) to Blob and return its public URL. */
export async function uploadImage(prefix: string, body: Blob): Promise<{ url: string }> {
  const ext = body.type.includes("png")
    ? "png"
    : body.type.includes("webp")
      ? "webp"
      : body.type.includes("svg")
        ? "svg"
        : "jpg"
  const pathname = `site-content/images/${prefix}-${Date.now()}.${ext}`
  return putStored(pathname, body, body.type || "image/jpeg")
}
