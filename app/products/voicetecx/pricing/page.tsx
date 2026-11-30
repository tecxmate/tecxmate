import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { VoiceTecxPricingPage } from "@/components/voicetecx-pricing-page"
import { VoiceTecxFooterLinks } from "@/components/voicetecx-footer-links"
import { langAlternates, pageLang } from "@/lib/voicetecx-facts"
import type { Metadata } from "next"

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.tecxmate.com"
const title = "VoiceTecx pricing"
const description =
  "VoiceTecx pricing: free to start, Personal NT$990 a year (about NT$83 a month) or NT$99 a month, the first 200 subscribers keep their price for life, an office version on your own server, plans and pricing on request. Prices in NT$, tax included."

const zhTitle = "VoiceTecx 價格｜Mac 繁體中文語音輸入"
const zhDescription =
  "VoiceTecx 價格：免費開始（前 7 天不限時間，之後每月 30 分鐘）；個人版年繳 NT$990（約每月 NT$83）或月繳 NT$99；前 200 位創始會員價格終身不變；辦公室版在自己的伺服器上執行，方案與價格歡迎洽詢。新台幣計價，含稅。"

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
