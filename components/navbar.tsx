"use client"

import { useState, useCallback, useEffect } from "react"
import Link from "@/components/local-link"
import { BrandMark } from "@/components/brand/logo"
import { ProductWordmark } from "@/components/brand/product-wordmark"
import { Menu, X, Globe, ChevronDown, ArrowUpRight, Download } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { usePathname } from "next/navigation"
import { useLanguage, type Language } from "@/components/language-provider"
import { BAR_CELL, ThemeToggle } from "@/components/theme-toggle"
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

/** A link in the middle of the bar. The page you are on is semi-bold. */
const navLink = (current: boolean) => ({
  className: `text-base underline-offset-8 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8c52ff] ${current ? "font-semibold" : ""}`,
  "aria-current": current ? ("page" as const) : undefined,
})

export function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [sections, setSections] = useState<SectionVisibility>(DEFAULT_SECTIONS)
  const pathname = usePathname()
  const onVoiceTecx = englishPath(pathname ?? "").startsWith("/products/skytecx")
  // The News section is called Blogs in both languages (Niko, 2026-12-25); its address stays /blog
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
      {/* The bar of the design system (tecxmate/design, BRAND.md): 48 high, edge to edge, without a line or a shadow.
          What meets the edge of the screen is square; the logo square is the only solid purple in it. */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 w-full md:backdrop-blur-xl md:backdrop-saturate-150 ${
          isMenuOpen ? "bg-white dark:bg-[#1f1f1f]" : "bg-white/95 md:bg-white/80 dark:bg-[#1f1f1f]/95 md:dark:bg-[#1f1f1f]/85"
        }`}
      >
        <div className="relative flex h-12 items-center justify-between">
        {/* One rule on every page (Niko, 2026-12-23): the X square always sits top left and always goes home. The name
            beside it is where you are: TECXMATE, or the section (Blogs, Research, SkyTecx), which links to its front page. */}
        <div className="flex min-w-0 items-center gap-3 md:gap-4">
          <Link
            href="/"
            className="flex h-12 w-12 shrink-0 items-center justify-center bg-[#8c52ff] text-white focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white"
            aria-label="TECXMATE home"
          >
            <BrandMark className="block h-6 w-6" />
          </Link>
          {onVoiceTecx ? (
            <Link href="/products/skytecx" className="flex min-w-0 items-baseline text-lg" aria-label="SkyTecx">
              <ProductWordmark name="SkyTecx" className="block h-[0.78em] w-auto text-foreground" />
            </Link>
          ) : (
            <Link href={section?.href ?? "/"} className="truncate font-accent text-lg font-bold tracking-tight text-foreground">
              {section ? t(section.label) : "TECXMATE"}
            </Link>
          )}
        </div>
        <nav className="hidden h-12 items-center lg:flex gap-6 xl:absolute xl:left-1/2 xl:-translate-x-1/2">
          <Link
            href="/"
            {...navLink(isActive("/"))}
          >
            {t("home")}
          </Link>
          {sections.projects && (
            <Link
              href="/#portfolio"
              {...navLink(isActive("/#portfolio"))}
            >
              {t("projects")}
            </Link>
          )}
          {SHOW_PRODUCTS && sections.products && (
            <DropdownMenu>
              <DropdownMenuTrigger className="inline-flex items-center gap-1 h-12 text-base underline-offset-8 hover:underline focus-visible:outline-2 focus-visible:outline-[#8c52ff]">
                {t("nav_products")}
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-72 rounded-xl p-2">
                {NAV_PRODUCTS.map((p) => (
                  <DropdownMenuItem key={p.id} asChild className="cursor-pointer flex-col items-start gap-0.5 rounded-[10px] px-3 py-2 text-left">
                    <a
                      href={localPath(p.href, language)}
                      {...(p.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    >
                      <span className="flex items-center gap-1 text-base font-semibold text-foreground">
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
              {...navLink(isActive("/#team"))}
            >
              {t("team")}
            </Link>
          )}
          <Link
            href="/research"
            {...navLink(onResearch)}
          >
            {t("nav_research")}
          </Link>
          {SHOW_LEARN && (
            <Link
              href="/learn"
              {...navLink(onLearn)}
            >
              {t("nav_learn")}
            </Link>
          )}
          <Link
            href="/blog"
            {...navLink(onNews)}
          >
            {t("nav_news")}
          </Link>
          {sections.about && (
            <Link
              href="/about"
              {...navLink(isActive("/about"))}
            >
              {t("about")}
            </Link>
          )}
        </nav>
        {/* Language, then theme, on phones too, beside the menu button (Niko, 2026-11-29); on SkyTecx they follow Download
            (Niko, 2026-12-24). With only two languages the button switches straight to the other one. */}
        <div className="flex shrink-0 items-center">
          {onVoiceTecx && !(onWindows && WINDOWS_PAUSED) && (
            // the bar's one action: purple text, since the logo square is its only solid purple
            <a
              href={onWindows ? VOICETECX_WIN_ZIP : "/products/skytecx/download"}
              aria-label={t("sky_nav_download")}
              className={`${BAR_CELL} font-semibold text-[#6b3fcc] dark:text-[#c7a8ff] min-[430px]:px-4`}
            >
              <Download className="h-5 w-5 min-[430px]:hidden" strokeWidth={1.75} aria-hidden="true" />
              <span className="hidden min-[430px]:inline">{t("sky_nav_download")}</span>
            </a>
          )}
          {/* under 350px the SkyTecx bar has no room for these two; there they are in the phone menu */}
          <div className={onVoiceTecx ? "hidden items-center min-[350px]:flex" : "flex items-center"}>
            <button
              type="button"
              className={BAR_CELL}
              onClick={() => handleLanguageSelect(language === "zh" ? "en" : "zh")}
              aria-label={mounted && language === "zh" ? "Switch to English" : "切換為繁體中文"}
              title={mounted && language === "zh" ? "English" : "繁體中文"}
            >
              <Globe className="h-5 w-5" strokeWidth={1.75} />
            </button>
            <ThemeToggle />
          </div>
          <button type="button" className={`${BAR_CELL} lg:hidden`} onClick={toggleMenu} aria-expanded={isMenuOpen}>
            {isMenuOpen ? <X className="h-5 w-5" strokeWidth={1.75} /> : <Menu className="h-5 w-5" strokeWidth={1.75} />}
            <span className="sr-only">Toggle menu</span>
          </button>
        </div>
      </div>
      {isMenuOpen && (
        <div className="container max-h-[calc(100dvh-3rem)] overflow-y-auto overscroll-contain px-4 lg:hidden">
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
      <div className="h-12 shrink-0" aria-hidden />
    </>
  )
}
