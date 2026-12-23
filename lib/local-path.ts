/**
 * News and Learn have an address per language, so search engines find both: English at /blog and /learn, Chinese under
 * /zh. Every other page has one address and follows the visitor's language choice.
 */
// /learn/samples holds files, which have one address
const LOCALIZED = /^\/(?:zh\/)?(blog|learn)(?!\/samples\/)(?=[/?#]|$)/

export const isLocalizedPath = (path: string) => LOCALIZED.test(path)
/** The same page's English address: "/zh/blog/x" and "/blog/x" both give "/blog/x". */
export const englishPath = (path: string) => (LOCALIZED.test(path) ? path.replace(/^\/zh(?=\/)/, "") : path)
export const localPath = (path: string, lang: string) => (LOCALIZED.test(path) && lang === "zh" ? `/zh${englishPath(path)}` : englishPath(path))
export const pathLanguage = (path: string): "en" | "zh" | null => (LOCALIZED.test(path) ? (path.startsWith("/zh/") ? "zh" : "en") : null)

/** hreflang links for a page that has both languages. */
export const languageLinks = (baseUrl: string, path: string) => ({
  en: `${baseUrl}${path}`,
  "zh-Hant-TW": `${baseUrl}/zh${path}`,
  "x-default": `${baseUrl}${path}`,
})

/**
 * Runs in <head>: a visitor who reads the site in Chinese and opens an English News or Learn address goes to the Chinese
 * one before anything is drawn. Search engines have no stored choice, so they get the address they asked for.
 */
export const LANGUAGE_BOOT = `(function(){try{var p=location.pathname;
if(/^\\/zh(\\/|$)/.test(p))document.documentElement.lang="zh-Hant-TW";
else if(/^\\/(blog|learn)(\\/|$)/.test(p)&&localStorage.getItem("tecxmate:lang")==="zh")location.replace("/zh"+p+location.search+location.hash)}catch(e){}})()`
