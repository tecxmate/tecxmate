"use client"

import { Check, ChevronDown, Globe } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { WORLD_LANGS, WORLD_NAMES, type WorldLang } from "@/lib/world-langs"

const LANGUAGES: { href: string; lang: string; name: string }[] = [
  { href: "/", lang: "en", name: "English" },
  { href: "/zh/services", lang: "zh-Hant", name: "繁體中文" },
  ...WORLD_LANGS.map((l) => ({ href: `/${l}`, lang: l, name: WORLD_NAMES[l] })),
]

/** The language button of the pages in lib/world.ts: it opens every language in place (Niko, 2026-12-30; it used to jump to the footer). */
export function LanguageMenu({ lang, label }: { lang: WorldLang; /** "Languages" in the page's own language */ label: string }) {
  return (
    <DropdownMenu modal={false} dir={lang === "ar" ? "rtl" : "ltr"}>
      <DropdownMenuTrigger
        aria-label={`${label}: ${WORLD_NAMES[lang]}`}
        className="flex h-11 items-center gap-2 rounded-lg px-3 text-base focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#8c52ff]"
      >
        <Globe className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
        <span>{WORLD_NAMES[lang]}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" style={{ transformOrigin: "calc(100% - 40px) top" }} className="nav-pop grid w-[19rem] max-w-[calc(100vw-2rem)] grid-cols-2 gap-x-1 rounded-xl p-2">
        {LANGUAGES.map((l) => (
          <DropdownMenuItem key={l.lang} asChild className="h-11 cursor-pointer justify-between rounded-[10px] px-3 text-base">
            <a href={l.href} lang={l.lang} hrefLang={l.lang} aria-current={l.lang === lang ? "page" : undefined} className={l.lang === lang ? "font-semibold" : undefined}>
              {l.name}
              {l.lang === lang && <Check className="h-4 w-4 text-[#8c52ff]" strokeWidth={2.5} aria-hidden="true" />}
            </a>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** Beside the English and Chinese switch on the home page only: the eight languages that have one page each (Niko, 2026-12-30). */
export function MoreLanguages({ label, className }: { label: string; className: string }) {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger aria-label={label} title={label} className={`${className} group`}>
        <ChevronDown className="h-4 w-4 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-data-[state=open]:rotate-180" aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" style={{ transformOrigin: "calc(100% - 40px) top" }} className="nav-pop grid w-72 max-w-[calc(100vw-2rem)] grid-cols-2 gap-x-1 rounded-xl p-2">
        {WORLD_LANGS.map((l) => (
          <DropdownMenuItem key={l} asChild className="h-11 cursor-pointer rounded-[10px] px-3 text-base">
            <a href={`/${l}`} lang={l} hrefLang={l}>{WORLD_NAMES[l]}</a>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
