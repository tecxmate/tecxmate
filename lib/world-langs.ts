/** The languages that have one page of their own (lib/world.ts), apart from the words so any page can link to them. */
export const WORLD_LANGS = ["ja", "ko", "de", "fr", "it", "es", "sv", "ar"] as const
export type WorldLang = (typeof WORLD_LANGS)[number]
export const WORLD_NAMES: Record<WorldLang, string> = { ja: "日本語", ko: "한국어", de: "Deutsch", fr: "Français", it: "Italiano", es: "Español", sv: "Svenska", ar: "العربية" }
