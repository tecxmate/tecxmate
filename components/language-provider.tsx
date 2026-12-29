'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import en from '@/app/lang/en.json'
import zh from '@/app/lang/zh.json'
import { WORLD_LANGS } from '@/lib/world-langs'
import { isLocalizedPath, localPath, pathLanguage } from '@/lib/local-path'

const dictionaries = {
  en,
  zh,
}

type Language = keyof typeof dictionaries

/** Languages offered on the site: English and Chinese only (no Vietnamese version, Niko 2026-11-26). */
export const AVAILABLE_LANGUAGES = ["en", "zh"] as const satisfies readonly Language[]

function isAvailableLanguage(value: string): value is Language {
  return (AVAILABLE_LANGUAGES as readonly string[]).includes(value)
}

interface LanguageContextValue {
  language: Language
  setLanguage: (lang: Language) => void
  t: (key: keyof typeof en) => string
}

const LanguageContext = createContext<LanguageContextValue | null>(null)

const LANGUAGE_STORAGE_KEY = 'tecxmate:lang'

/** `fixed`: show this language and leave the visitor's own choice alone (the preview at /cms). */
export function LanguageProvider({ children, fixed }: { children: ReactNode; fixed?: Language }) {
  const [chosen, setLanguageState] = useState<Language>('en')
  const pathname = usePathname() ?? ''
  const router = useRouter()
  // News and Learn pages have an address per language, so there the address decides (lib/local-path.ts)
  const inAddress = fixed ? null : pathLanguage(pathname)
  const language = fixed ?? inAddress ?? chosen

  useEffect(() => {
    if (typeof window === 'undefined') {
      return
    }

    const storedLanguage = window.localStorage.getItem(LANGUAGE_STORAGE_KEY)

    // A visitor who previously chose a now-disabled language falls back to English.
    if (storedLanguage && isAvailableLanguage(storedLanguage)) {
      setLanguageState(storedLanguage)
    }
  }, [])

  // someone reading a Chinese page gets the rest of the site in Chinese too
  useEffect(() => {
    if (inAddress !== 'zh') return
    setLanguageState('zh')
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, 'zh')
  }, [inAddress])

  useEffect(() => {
    // the one-page versions in other languages (lib/world-langs.ts) say their own
    const world = WORLD_LANGS.find((l) => pathname === `/${l}`)
    if (!fixed) document.documentElement.lang = world ?? (language === 'zh' ? 'zh-Hant-TW' : 'en')
  }, [fixed, language, pathname])

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang)

    if (typeof window !== 'undefined') {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, lang)
      if (!fixed && isLocalizedPath(pathname)) router.push(localPath(pathname, lang) + window.location.search, { scroll: false })
    }
  }, [fixed, pathname, router])

  const t = useCallback(
    (key: keyof typeof en) => {
      const translation = dictionaries[language][key]

      return translation ?? dictionaries.en[key] ?? key
    },
    [language],
  )

  const value = useMemo(
    () => ({
      language,
      setLanguage,
      t,
    }),
    [language, setLanguage, t],
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  const context = useContext(LanguageContext)

  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider')
  }

  return context
}

export type { Language }
