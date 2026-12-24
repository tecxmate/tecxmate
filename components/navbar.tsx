"use client"

import { useState, useCallback, useEffect } from "react"
import Link from "@/components/local-link"
import { BrandMark, Wordmark } from "@/components/brand/logo"
import { ProductWordmark } from "@/components/brand/product-wordmark"
import { Menu, X, Globe, ChevronDown, ArrowUpRight, Download } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { usePathname } from "next/navigation"
import { useLanguage, type Language } from "@/components/language-provider"
import { ThemeToggle } from "@/components/theme-toggle"
import type { SectionVisibility } from "@/lib/site-content"
import { englishPath, localPath } from "@/lib/local-path"
import { SHOW_LEARN, SHOW_PRODUCTS } from "@/lib/features"
import { NAV_PRODUCTS } from "@/lib/products-nav"
import { VOICETECX_WIN_ZIP, WINDOWS_PAUSED } from "@/lib/product-specs"

const DEFAULT_SECTIONS: SectionVisibility = {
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

export function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [sections, setSections] = useState<SectionVisibility>(DEFAULT_SECTIONS)
  const pathname = usePathname()
  const onVoiceTecx = englishPath(pathname ?? "").startsWith("/products/skytecx")
  // The News section is called TecxBlogs in both languages (Niko, 2026-12-24); its address stays /blog
  const onNews = englishPath(pathname ?? "").startsWith("/blog")
  // Research says Research the same way (Niko, 2026-12-23).
  const onResearch = pathname?.startsWith("/research") ?? false
  const onLearn = englishPath(pathname ?? "").startsWith("/learn")
  // the section whose name stands in the bar
  const section = onNews ? { href: "/blog", label: "nav_news" as const } : onResearch ? { href: "/research", label: "nav_research" as const } : onLearn ? { href: "/learn", label: "nav_learn" as const } : null
  const { language, setLanguage, t } = useLanguage()
  // On the SkyTecx pages the bar always carries a Download button (Niko, 2026-12-22): the Windows beta on Windows,
  // the Mac app everywhere else.
  const [onWindows, setOnWindows] = useState(false)

  useEffect(() => {
    setMounted(true)
    setOnWindows(/Windows/i.test(navigator.userAgent))
  }, [])

  useEffect(() => {
    fetch("/api/content", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((content) => {
        setSections({
          ...DEFAULT_SECTIONS,
          ...content?.settings?.sections,
        })
      })
      .catch(() => undefined)
  }, [])

  const languageLabels: Record<Language, string> = {
    en: "English",
    zh: "繁體中文",
  }
  const shortLabels: Record<Language, string> = {
    en: "EN",
    zh: "繁體",
  }

  const isActive = useCallback((path: string) => {
    if (!mounted) return false
    // For homepage hash links, they are only "active" if we are on the homepage AND the hash matches
    // But since usePathname doesn't give us the hash, we'll just match the path part
    // To avoid all hash links being active on home, we only highlight the exact path match
    return pathname === path
  }, [pathname, mounted])
  
  const toggleMenu = useCallback(() => {
    setIsMenuOpen(prev => !prev)
  }, [])
  
  const closeMenu = useCallback(() => {
    setIsMenuOpen(false)
  }, [])

  const handleLanguageSelect = useCallback(
    (lang: Language) => {
      setLanguage(lang)
      closeMenu()
    },
    [setLanguage, closeMenu],
  )

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 w-full border-b border-border/40 md:bg-background/80 md:backdrop-blur-2xl shadow-sm ${
          isMenuOpen ? "bg-background" : "bg-background/95"
        }`}
      >
        <div className="container relative flex h-16 items-center justify-between px-4 md:px-6">
        {/* One rule on every page (Niko, 2026-12-23): the TECXMATE wordmark always sits top left and always goes
            home. On a section (News, Research, SkyTecx) the section's name follows it after a thin rule and links to
            that section's front page, as on Apple Newsroom. */}
        <div className="flex min-w-0 items-center gap-2.5 md:gap-3">
          <Link href="/" className={`flex shrink-0 items-baseline`} aria-label="TECXMATE home">
            {onVoiceTecx || section ? (
              <>
                {/* A section bar shows the X mark, then the section's name (Niko, 2026-12-23). */}
                <span className="text-primary dark:text-white">
                  <BrandMark className="block h-6 w-6" />
                </span>
              </>
            ) : (
              <span className="text-2xl text-primary dark:text-white">
                <Wordmark className="block h-[0.78em] w-auto" />
              </span>
            )}
          </Link>
          {(onVoiceTecx || section) && (
            <>
              <span aria-hidden="true" className="h-5 w-px shrink-0 self-center bg-border" />
              {onVoiceTecx ? (
                <Link href="/products/skytecx" className="flex min-w-0 items-baseline" aria-label="SkyTecx">
                  <span className="text-lg md:text-xl">
                    <ProductWordmark name="SkyTecx" className="block h-[0.78em] w-auto text-foreground" />
                  </span>
                </Link>
              ) : section && (
                <Link
                  href={section.href}
                  className="truncate font-accent text-lg font-bold tracking-tight text-foreground md:text-xl"
                >
                  {t(section.label)}
                </Link>
              )}
            </>
          )}
        </div>
        <nav className="hidden lg:flex gap-6 xl:absolute xl:left-1/2 xl:-translate-x-1/2">
          <Link
            href="/"
            className={`text-sm font-medium transition-colors ${isActive("/") ? "text-primary" : "hover:text-primary"}`}
          >
            {t("home")}
          </Link>
          {sections.projects && (
            <Link
              href="/#portfolio"
              className={`text-sm font-medium transition-colors ${isActive("/#portfolio") ? "text-primary" : "hover:text-primary"}`}
            >
              {t("projects")}
            </Link>
          )}
          {SHOW_PRODUCTS && sections.products && (
            <DropdownMenu>
              <DropdownMenuTrigger className="inline-flex items-center gap-1 text-sm font-medium transition-colors hover:text-primary rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background">
                {t("nav_products")}
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-72 p-1.5">
                {NAV_PRODUCTS.map((p) => (
                  <DropdownMenuItem key={p.id} asChild className="cursor-pointer flex-col items-start gap-0.5 px-2.5 py-2 text-left">
                    <a
                      href={localPath(p.href, language)}
                      {...(p.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    >
                      <span className="flex items-center gap-1 text-sm font-semibold text-foreground">
                        {p.name}
                        {p.external && <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />}
                      </span>
                      <span className="text-xs text-muted-foreground">{t(p.sub)}</span>
                    </a>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          {sections.team && (
            <Link
              href="/#team"
              className={`text-sm font-medium transition-colors ${isActive("/#team") ? "text-primary" : "hover:text-primary"}`}
            >
              {t("team")}
            </Link>
          )}
          <Link
            href="/research"
            className={`text-sm font-medium transition-colors ${onResearch ? "text-primary" : "hover:text-primary"}`}
          >
            {t("nav_research")}
          </Link>
          {SHOW_LEARN && (
            <Link
              href="/learn"
              className={`text-sm font-medium transition-colors ${onLearn ? "text-primary" : "hover:text-primary"}`}
            >
              {t("nav_learn")}
            </Link>
          )}
          <Link
            href="/blog"
            className={`text-sm font-medium transition-colors ${onNews ? "text-primary" : "hover:text-primary"}`}
          >
            {t("nav_news")}
          </Link>
          {sections.about && (
            <Link
              href="/about"
              className={`text-sm font-medium transition-colors ${isActive("/about") ? "text-primary" : "hover:text-primary"}`}
            >
              {t("about")}
            </Link>
          )}
        </nav>
        {/* Language, then theme, in the bar on phones too, beside the menu button (Niko, 2026-11-29). With only two
            languages the language button switches straight to the other one; no menu. A fixed minimum width keeps it the same
            size in both languages, so nothing beside it moves. */}
        {/* the SkyTecx bar holds four controls, so below 380px they sit closer and lose the globe */}
        <div className={`flex items-center md:gap-2 ${onVoiceTecx ? "gap-0 min-[400px]:gap-1" : "gap-1"}`}>
          {onVoiceTecx && !(onWindows && WINDOWS_PAUSED) && (
            <a
              href={onWindows ? VOICETECX_WIN_ZIP : "/products/skytecx/download"}
              aria-label={t("sky_nav_download")}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#8c52ff] text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#7a3ff0] sm:w-auto sm:px-4 md:h-10 lg:px-5"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">{t("sky_nav_download")}</span>
            </a>
          )}
          {/* Language and theme as two icons to the right of Download, on phones too (Niko, 2026-12-24). Under 350px they
              would touch the name, so there they stay in the phone menu. */}
          {onVoiceTecx && (
            <div className="hidden items-center min-[350px]:flex">
              <Button
                variant="ghost"
                size="icon"
                className="h-11 w-11 md:h-9 md:w-9"
                onClick={() => handleLanguageSelect(language === "zh" ? "en" : "zh")}
                aria-label={mounted && language === "zh" ? "Switch to English" : "切換為繁體中文"}
                title={mounted && language === "zh" ? "English" : "繁體中文"}
              >
                <Globe className="h-4 w-4" />
              </Button>
              <ThemeToggle />
            </div>
          )}
          {!onVoiceTecx && (
            <>
          {/* under 350px the language button is the globe alone, so "TecxBlogs" fits beside it */}
          <Button
            variant="ghost"
            className={`flex items-center justify-center gap-1.5 h-11 text-sm md:h-10 ${onVoiceTecx ? "min-w-0 px-1 min-[380px]:px-2.5 lg:min-w-[8.5rem]" : "min-w-11 px-0 min-[350px]:min-w-[5.25rem] min-[350px]:px-3 md:min-w-[8.5rem]"} md:gap-2 md:px-4`}
            onClick={() => handleLanguageSelect(language === "zh" ? "en" : "zh")}
            aria-label={mounted && language === "zh" ? "Switch to English" : "切換為繁體中文"}
          >
            <Globe className={`h-3.5 w-3.5 md:h-4 md:w-4 ${onVoiceTecx ? "hidden min-[380px]:block" : ""}`} />
            <span className={onVoiceTecx ? "lg:hidden" : "max-[349px]:hidden md:hidden"}>{mounted ? shortLabels[language] : shortLabels.en}</span>
            <span className={onVoiceTecx ? "hidden lg:inline" : "hidden md:inline"}>{mounted ? languageLabels[language] : languageLabels.en}</span>
          </Button>
          <div className="flex">
            <ThemeToggle />
          </div>
            </>
          )}
          <Button variant="ghost" size="icon" className="h-11 w-11 lg:hidden" onClick={toggleMenu}>
            {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            <span className="sr-only">Toggle menu</span>
          </Button>
        </div>
      </div>
      {isMenuOpen && (
        <div className="container max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain px-4 lg:hidden">
          <nav className="flex flex-col px-0 py-2">
            <Link
              href="/"
              className={`py-3 text-base font-medium transition-colors ${isActive("/") ? "text-primary" : "hover:text-primary"}`}
              onClick={closeMenu}
            >
              {t("home")}
            </Link>
            {sections.projects && (
              <Link
                href="/#portfolio"
                className={`py-3 text-base font-medium transition-colors ${isActive("/#portfolio") ? "text-primary" : "hover:text-primary"}`}
                onClick={closeMenu}
              >
                {t("projects")}
              </Link>
            )}
            {SHOW_PRODUCTS && sections.products && (
              <div className="flex flex-col">
                <span className="py-3 text-base font-medium">{t("nav_products")}</span>
                <div className="flex flex-col pl-4 border-l border-border">
                  {NAV_PRODUCTS.map((p) => (
                    <a
                      key={p.id}
                      href={localPath(p.href, language)}
                      {...(p.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      // name in bold, what it is under it: the same line the desktop menu shows
                      className="group flex min-h-11 flex-col justify-center gap-0.5 py-2 transition-colors"
                      onClick={closeMenu}
                    >
                      <span className="text-base font-semibold text-foreground group-hover:text-primary">{p.name}</span>
                      <span className="text-xs text-muted-foreground">{t(p.sub)}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}
            {sections.team && (
              <Link
                href="/#team"
                className={`py-3 text-base font-medium transition-colors ${isActive("/#team") ? "text-primary" : "hover:text-primary"}`}
                onClick={closeMenu}
              >
                {t("team")}
              </Link>
            )}
            <Link
              href="/research"
              className={`py-3 text-base font-medium transition-colors ${onResearch ? "text-primary" : "hover:text-primary"}`}
              onClick={closeMenu}
            >
              {t("nav_research")}
            </Link>
            {SHOW_LEARN && (
              <Link
                href="/learn"
                className={`py-3 text-base font-medium transition-colors ${onLearn ? "text-primary" : "hover:text-primary"}`}
                onClick={closeMenu}
              >
                {t("nav_learn")}
              </Link>
            )}
            <Link
              href="/blog"
              className={`py-3 text-base font-medium transition-colors ${onNews ? "text-primary" : "hover:text-primary"}`}
              onClick={closeMenu}
            >
              {t("nav_news")}
            </Link>
            {sections.about && (
              <Link
                href="/about"
                className={`py-3 text-base font-medium transition-colors ${isActive("/about") ? "text-primary" : "hover:text-primary"}`}
                onClick={closeMenu}
              >
                {t("about")}
              </Link>
            )}
            {onVoiceTecx && (
              <div className="mt-2 flex min-[350px]:hidden items-center justify-between border-t border-border py-2">
                <Button
                  variant="ghost"
                  className="h-11 gap-2 px-0 text-base font-medium"
                  onClick={() => handleLanguageSelect(language === "zh" ? "en" : "zh")}
                >
                  <Globe className="h-4 w-4" />
                  {mounted ? languageLabels[language === "zh" ? "en" : "zh"] : languageLabels.zh}
                </Button>
                <ThemeToggle />
              </div>
            )}
          </nav>
        </div>
      )}
      </header>
      {/* Spacer so page content is not hidden under fixed navbar */}
      <div className="h-16 shrink-0" aria-hidden />
    </>
  )
}
