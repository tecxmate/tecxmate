"use client"

import { useState, useCallback, useEffect } from "react"
import Link from "@/components/local-link"
import { BrandMark, Wordmark } from "@/components/brand/logo"
import { ProductWordmark } from "@/components/brand/product-wordmark"
import { Globe, ChevronDown, ArrowUpRight, Download } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { usePathname } from "next/navigation"
import { MoreLanguages } from "@/components/language-menu"
import { useLanguage, type Language } from "@/components/language-provider"
import { BAR_CELL, ThemeToggle } from "@/components/theme-toggle"
import type { SectionVisibility } from "@/lib/site-content"
import { englishPath, localPath } from "@/lib/local-path"
import { SHOW_LEARN, SHOW_PRODUCTS } from "@/lib/features"
import { NAV_PRODUCTS } from "@/lib/products-nav"
import { VOICETECX_WIN_ZIP, WINDOWS_PAUSED, isLinuxDesktop } from "@/lib/product-specs"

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
  // the VoiceTecx app's pages, not VoiceTecx Enterprise's
  const onVoiceTecx = /^\/products\/voicetecx(?!\/enterprise)(?=[/?#]|$)/.test(englishPath(pathname ?? ""))
  // The News section is called Blogs in both languages (Niko, 2026-12-25); its address stays /blog
  const onNews = englishPath(pathname ?? "").startsWith("/blog")
  // Research says Research the same way (Niko, 2026-12-23).
  const onResearch = pathname?.startsWith("/research") ?? false
  const onLearn = englishPath(pathname ?? "").startsWith("/learn")
  const onServices = englishPath(pathname ?? "") === "/services"
  // the section whose name stands in the bar
  const section = onNews ? { href: "/blog", label: "nav_news" as const } : onResearch ? { href: "/research", label: "nav_research" as const } : onLearn ? { href: "/learn", label: "nav_learn" as const } : null
  const { language, setLanguage, t } = useLanguage()
  // On the VoiceTecx pages the bar always carries a Download button (Niko, 2026-12-22): the Windows beta on Windows,
  // the Mac app everywhere else.
  const [onWindows, setOnWindows] = useState(false)
  const [onLinux, setOnLinux] = useState(false)

  useEffect(() => {
    setMounted(true)
    setOnWindows(/Windows/i.test(navigator.userAgent))
    setOnLinux(isLinuxDesktop(navigator.userAgent))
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

  // While the phone menu is open the page behind it stands still. Escape, or a window as wide as a computer's, closes it.
  useEffect(() => {
    if (!isMenuOpen) return
    const root = document.documentElement
    const wide = window.matchMedia("(min-width: 1024px)")
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setIsMenuOpen(false)
    const onWide = () => wide.matches && setIsMenuOpen(false)
    root.classList.add("nav-open")
    window.addEventListener("keydown", onKey)
    wide.addEventListener("change", onWide)
    return () => {
      root.classList.remove("nav-open")
      window.removeEventListener("keydown", onKey)
      wide.removeEventListener("change", onWide)
    }
  }, [isMenuOpen])

  const handleLanguageSelect = useCallback(
    (lang: Language) => {
      setLanguage(lang)
      closeMenu()
    },
    [setLanguage, closeMenu],
  )

  return (
    <>
      {/* 48 high, without a line or a shadow, in the colour of the page. Its two ends stand exactly on the edges of the
          content column (Niko, 2026-12-26): the bar of a web app such as BizMap goes edge to edge, a website's does not. */}
      <header
        className={`fixed top-0 left-0 right-0 w-full md:backdrop-blur-xl md:backdrop-saturate-150 ${
          isMenuOpen ? "z-[60] bg-background" : "z-50 bg-background/95 md:bg-background/80"
        }`}
      >
        <div className="container relative flex h-12 max-w-7xl items-center justify-between px-4 md:px-6">
        {/* One rule on every page (Niko, 2026-12-23): the logo always sits top left and always goes home. On a section
            (Blogs, Research, VoiceTecx) it is the X alone, and the section's name follows and links to its front page. */}
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/"
            className="flex h-12 shrink-0 items-center text-2xl text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8c52ff] dark:text-white"
            aria-label="TECXMATE home"
          >
            {onVoiceTecx || section ? <BrandMark className="block h-6 w-6" /> : <Wordmark className="block h-[0.78em] w-auto" />}
          </Link>
          {(onVoiceTecx || section) && <span aria-hidden="true" className="h-5 w-px shrink-0 bg-border" />}
          {onVoiceTecx ? (
            <Link href="/products/voicetecx" className="flex min-w-0 items-baseline text-lg md:text-xl" aria-label="VoiceTecx">
              <ProductWordmark name="VoiceTecx" className="block h-[0.78em] w-auto text-foreground" />
            </Link>
          ) : (
            section && (
              <Link href={section.href} className="truncate font-accent text-lg font-bold tracking-tight text-foreground md:text-xl">
                {t(section.label)}
              </Link>
            )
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
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger className="group inline-flex items-center gap-1 h-12 text-base underline-offset-8 hover:underline focus-visible:outline-2 focus-visible:outline-[#8c52ff]">
                {t("nav_products")}
                <ChevronDown className="h-3.5 w-3.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-data-[state=open]:rotate-180" aria-hidden="true" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="nav-pop w-72 rounded-xl p-2">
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
          {/* what we do for companies, beside what we make (Niko, 2026-12-28) */}
          <Link
            href="/services"
            {...navLink(onServices)}
          >
            {t("nav_services")}
          </Link>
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
        {/* Language, then theme, on phones too, beside the menu button (Niko, 2026-11-29); on VoiceTecx they follow Download
            (Niko, 2026-12-24). With only two languages the button switches straight to the other one. */}
        {/* the last icon, not its tap area, stands on the edge of the column */}
        <div className="-mr-3 flex shrink-0 items-center md:-mr-2.5">
          {onVoiceTecx && !onLinux && !(onWindows && WINDOWS_PAUSED) && (
            // the bar's one action: purple text, since the logo square is its only solid purple
            <a
              href={onWindows ? VOICETECX_WIN_ZIP : "/products/voicetecx/download"}
              aria-label={t("sky_nav_download")}
              className={`${BAR_CELL} font-semibold text-[#6b3fcc] dark:text-[#c7a8ff] min-[430px]:px-3`}
            >
              <Download className="h-5 w-5 min-[430px]:hidden" strokeWidth={1.75} aria-hidden="true" />
              <span className="hidden min-[430px]:inline">{t("sky_nav_download")}</span>
            </a>
          )}
          {/* under 350px the VoiceTecx bar has no room for these two; there they are in the phone menu */}
          <div className={onVoiceTecx ? "hidden items-center min-[350px]:flex" : "flex items-center"}>
            <button
              type="button"
              className={`${BAR_CELL} px-2 md:px-3`}
              onClick={() => handleLanguageSelect(language === "zh" ? "en" : "zh")}
              aria-label={mounted && language === "zh" ? "Switch to English" : "切換為繁體中文"}
              title={mounted && language === "zh" ? "English" : "繁體中文"}
            >
              <Globe className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
              {/* The language you are reading, where there is room; on phones only the globe (Niko, 2026-12-27: "not
                  show the Chinese or English in this cramped top bar"). The width is fixed, so nothing beside it moves. */}
              <span className="hidden min-w-16 text-left md:inline">{mounted && language === "zh" ? "繁體中文" : "English"}</span>
            </button>
            {pathname === "/" && <MoreLanguages label={mounted && language === "zh" ? "其他語言" : "Other languages"} className={`${BAR_CELL} -ml-2 px-1.5`} />}
            <ThemeToggle />
          </div>
          <button type="button" className={`${BAR_CELL} lg:hidden`} onClick={toggleMenu} aria-expanded={isMenuOpen} aria-controls="phone-menu">
            <span className="nav-burger" data-open={isMenuOpen} aria-hidden="true"><i /><i /><i /></span>
            <span className="sr-only">Toggle menu</span>
          </button>
        </div>
      </div>
        {/* Always in the page, so it can close as gently as it opens; hidden and out of reach while closed. It covers the
            whole screen. The motion is in globals.css, .nav-menu. */}
        <div id="phone-menu" className="nav-menu bg-background lg:hidden" data-open={isMenuOpen} inert={!isMenuOpen}>
          <nav className="container flex max-w-7xl flex-col px-4 py-2 md:px-6">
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
            <Link
              href="/services"
              className={`py-3 text-base font-medium transition-colors ${onServices ? "text-primary" : "hover:text-primary"}`}
              onClick={closeMenu}
            >
              {t("nav_services")}
            </Link>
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
      </header>
      {/* Spacer so page content is not hidden under fixed navbar */}
      <div className="h-12 shrink-0" aria-hidden />
    </>
  )
}
