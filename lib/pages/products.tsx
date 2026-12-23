import type { Metadata } from "next"
import type { ReactNode } from "react"
import { Footer } from "@/components/footer"
import { Navbar } from "@/components/navbar"
import { StructuredData } from "@/components/structured-data"
import { VoiceTecxFooterLinks } from "@/components/voicetecx-footer-links"
import { languageLinks, localPath } from "@/lib/local-path"
import { productSpec } from "@/lib/product-specs"
import { SHARE_IMAGE, siteUrl } from "@/lib/site-url"

/**
 * The product pages in English (app/products) and Chinese (app/zh/products). Each page file brings its own content, so
 * a visitor loads only the page they open.
 */
type Lang = "en" | "zh"
type Page = {
  path: string
  title: Record<Lang, string>
  description: Record<Lang, string>
  image?: { url: string; width: number; height: number; alt: string }
  /** SkyTecx's own row of links above the site footer */
  skytecxLinks?: boolean
}

const baseUrl = siteUrl()
const TECXMATE_IMAGE = { url: `${baseUrl}${SHARE_IMAGE.path}`, width: SHARE_IMAGE.width, height: SHARE_IMAGE.height, alt: "TECXMATE" }
const spec = (id: string) => productSpec(id)!

/** A page made from the product's own file; the words come from content/products. */
function product(id: string, path: string): Page {
  const s = spec(id)
  return {
    path,
    title: { en: s.name, zh: `${s.name}：${s.sub.zh}` },
    description: { en: s.metaDescription, zh: s.metaDescriptionZh || s.line.zh },
  }
}

const PAGES = {
  bizmap: product("tecxmap", "/products/bizmap"),
  voltecx: product("voltecx", "/products/voltecx"),
  coretecx: product("coretecx", "/products/coretecx"),
  skytecx: {
    path: "/products/skytecx",
    // Niko, 2026-12-23. When the picture changes, give it a new file name: chat apps keep the old one by address.
    title: { en: "SkyTecx – Private Assistant and Audio Intelligence", zh: "SkyTecx：私人助理・語音智慧" },
    description: {
      en: "SkyTecx: talk with your AI and type by voice in any app, in Taiwan Mandarin, English and Traditional Chinese. Your voice never leaves your computer.",
      zh: spec("voicetecx").metaDescriptionZh || spec("voicetecx").line.zh,
    },
    // The hero scene (MacBook screen, the person speaking, no shortcut keys, since people set their own), then the app
    // icon, wordmark and tagline in both languages. The main parts sit in the middle, so apps that crop it to a square
    // still show them. The address serves the file directly: some link-preview apps do not follow redirects.
    image: { url: "https://www.tecxmate.com/products/skytecx-share-5.png", width: 1200, height: 630, alt: "SkyTecx – Private Assistant and Audio Intelligence / 私人助理・語音智慧" },
    skytecxLinks: true,
  },
  enterprise: {
    path: "/products/voicetecx/enterprise",
    title: { en: "VoiceTecx Enterprise – Dictation on your own office server", zh: "VoiceTecx Enterprise：跑在自己伺服器上的語音輸入" },
    description: {
      en: "VoiceTecx Enterprise: your office server does the speech recognition for every Mac in the office. Speech and text stay in the building, nothing is kept. The voice input for CoreTecx. Now looking for pilot firms.",
      zh: spec("voicetecx-enterprise").metaDescriptionZh || spec("voicetecx-enterprise").line.zh,
    },
    image: { url: "https://www.tecxmate.com/products/voicetecx-share.png?v=2", width: 1200, height: 630, alt: "VoiceTecx – Private Voice Typing and Transcription / 私密語音輸入・逐字稿" },
    skytecxLinks: true,
  },
  support: {
    path: "/products/skytecx/support",
    title: { en: "SkyTecx Support", zh: "SkyTecx 支援" },
    description: {
      en: "Install SkyTecx on Mac or Windows, fix common problems, update or remove it, and ask about invoices and refunds.",
      zh: "在 Mac 或 Windows 上安裝 SkyTecx、解決常見問題、更新或移除，以及發票與退款說明。",
    },
    skytecxLinks: true,
  },
  specs: {
    path: "/products/skytecx/specs",
    title: { en: "SkyTecx Specifications", zh: "SkyTecx 規格" },
    description: { en: "What SkyTecx needs on Mac and Windows, and how it compares with other voice and AI tools.", zh: "SkyTecx 在 Mac 與 Windows 上的需求，以及和其他語音與 AI 工具的比較。" },
    skytecxLinks: true,
  },
  whatsNew: {
    path: "/products/skytecx/whats-new",
    title: { en: "What's New in SkyTecx", zh: "SkyTecx 新功能" },
    description: { en: "New features and fixes in each version of SkyTecx for Mac.", zh: "SkyTecx Mac 版每個版本的新功能與修正。" },
    skytecxLinks: true,
  },
  // Live launch text (Niko, 2026-12-23: "just go live"); a lawyer's read is still recommended.
  privacy: {
    path: "/products/skytecx/privacy",
    title: { en: "SkyTecx Privacy Policy", zh: "SkyTecx 隱私權政策" },
    description: { en: "What SkyTecx keeps on your computer, and when text leaves it.", zh: "SkyTecx 把哪些資料留在您的電腦上，以及文字何時會離開您的電腦。" },
    skytecxLinks: true,
  },
  terms: {
    path: "/products/skytecx/terms",
    title: { en: "SkyTecx Licence Agreement", zh: "SkyTecx 授權條款" },
    description: { en: "The licence agreement for SkyTecx: free use, plans and subscriptions, and refunds.", zh: "SkyTecx 的授權條款：免費使用、方案與訂閱，以及退款。" },
    skytecxLinks: true,
  },
  refund: {
    path: "/products/skytecx/refund",
    title: { en: "SkyTecx Refund Policy", zh: "SkyTecx 退款政策" },
    description: { en: "How refunds work for SkyTecx, from the day Premium opens.", zh: "SkyTecx 的退款方式，自 Premium 開放之日起適用。" },
    skytecxLinks: true,
  },
} satisfies Record<string, Page>

export type ProductPageId = keyof typeof PAGES

export function productMetadata(id: ProductPageId, lang: Lang): Metadata {
  const page: Page = PAGES[id]
  const url = baseUrl + localPath(page.path, lang)
  const title = page.title[lang]
  const description = page.description[lang]
  const images = [page.image ?? TECXMATE_IMAGE]
  return {
    // English titles get " | TECXMATE" from the site's layout
    title: lang === "zh" ? { absolute: `${title}｜TECXMATE` } : title,
    description,
    alternates: { canonical: url, languages: languageLinks(baseUrl, page.path) },
    openGraph: { title, description, url, siteName: "TECXMATE", type: "website", locale: lang === "zh" ? "zh_TW" : "en_US", images },
    twitter: { card: "summary_large_image", title, description, images },
  }
}

// For search engines and AI answers (Niko, 2026-11-29: the invented name is what makes the app findable, so it has one
// exact spelling, with the spaced spelling as an alternate). Only the free version is an offer: paid plans are added
// when buying opens on Paddle.
const skytecxApp = (lang: Lang) => ({
  "@type": "SoftwareApplication",
  name: "SkyTecx",
  alternateName: ["Sky Tecx", "SkyTecx by TECXMATE", "VoiceTecx"], // the old name, so searches for it still find the app
  description: PAGES.skytecx.description[lang],
  url: baseUrl + localPath("/products/skytecx", lang),
  image: PAGES.skytecx.image.url,
  applicationCategory: "UtilitiesApplication",
  operatingSystem: "macOS 14 or later (Apple silicon); Windows 10 or 11, 64-bit (beta)",
  inLanguage: ["zh-TW", "en"],
  downloadUrl: `${baseUrl}/products/skytecx/download`,
  offers: {
    "@type": "Offer", name: lang === "zh" ? "免費，每月 300 分鐘" : "Free, 300 minutes a month", price: "0", priceCurrency: "TWD",
    url: baseUrl + localPath("/products/skytecx", lang),
  },
  publisher: { "@type": "Organization", name: "TECXMATE", legalName: "TECXMATE COMPANY LIMITED", alternateName: "特科盟", url: baseUrl },
})

export function ProductPage({ id, lang, children }: { id: ProductPageId; lang: Lang; children: ReactNode }) {
  const page: Page = PAGES[id]
  return (
    <div className="min-h-screen bg-background">
      {id === "skytecx" && <StructuredData data={[skytecxApp(lang)]} />}
      <Navbar />
      <main>{children}</main>
      {page.skytecxLinks && <VoiceTecxFooterLinks />}
      <Footer />
    </div>
  )
}
