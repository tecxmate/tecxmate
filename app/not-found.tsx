"use client"

import Link from 'next/link'
import { Navbar } from '@/components/navbar'
import { Footer } from '@/components/footer'
import { Button } from '@/components/ui/button'
import { useLanguage } from '@/components/language-provider'

export default function NotFound() {
  const { t } = useLanguage()

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-24 text-center">
        <h1 className="text-6xl font-bold mb-4">404</h1>
        <h2 className="text-2xl font-semibold mb-4">{t("nf_title")}</h2>
        <p className="text-muted-foreground mb-8 max-w-md">
          {t("nf_body")}
        </p>
        <div className="flex flex-wrap gap-4 justify-center">
          <Button asChild className="h-12 rounded-lg px-6 text-base">
            <Link href="/">{t("nf_home")}</Link>
          </Button>
          <Button asChild variant="outline" className="h-12 rounded-lg px-6 text-base">
            <Link href="/quote">{t("nf_quote")}</Link>
          </Button>
        </div>
      </main>
      <Footer />
    </div>
  )
}
