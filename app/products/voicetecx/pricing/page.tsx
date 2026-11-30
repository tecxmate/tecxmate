import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { VoiceTecxPricingPage } from "@/components/voicetecx-pricing-page"
import { VoiceTecxFooterLinks } from "@/components/voicetecx-footer-links"
import { langAlternates, pageLang } from "@/lib/voicetecx-facts"
import type { Metadata } from "next"

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.tecxmate.com"
const title = "VoiceTecx pricing"
const description =
  "VoiceTecx pricing: free to start, founder offer NT$99 a month, Personal NT$149 a month or NT$1,490 a year, Team per seat, Enterprise on your own server. Prices in NT$, tax included."

const zhTitle = "VoiceTecx 價格｜Mac 繁體中文語音輸入"
const zhDescription =
  "VoiceTecx 價格：免費開始（前 7 天不限時間，之後每月 30 分鐘）；創始會員優惠每月 NT$99；個人版每月 NT$149 或每年 NT$1,490；團隊與企業版另洽。新台幣計價，含稅。"

type Props = { searchParams?: Promise<Record<string, string | string[] | undefined>> }

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const lang = await pageLang(searchParams)
  const t = lang === "zh" ? zhTitle : title
  const d = lang === "zh" ? zhDescription : description
  const alternates = langAlternates(`${baseUrl}/products/voicetecx/pricing`, lang)
  return {
    title: t,
    description: d,
    alternates,
    openGraph: { title: t, description: d, url: alternates.canonical, siteName: "Tecxmate", type: "website", locale: lang === "zh" ? "zh_TW" : "en_US" },
  }
}

export default function VoiceTecxPricing() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        <VoiceTecxPricingPage />
      </main>
      <VoiceTecxFooterLinks />
      <Footer />
    </div>
  )
}
