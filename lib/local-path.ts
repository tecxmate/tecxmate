/**
 * News, Services, Learn and the product pages have an address per language, so search engines find both: English at /blog, /learn
 * and /products, Chinese under /zh. Every other page has one address and follows the visitor's language choice.
 * Files that live under the same folders (/learn/samples, /products/*.png, /products/voicetecx/download) have one address,
 * so product pages are listed by name.
 */
const PAGES = "blog|services|learn(?!\\/samples\\/)|products\\/(?:bizmap|voltecx|coretecx|robotecx|voicetecx(?:\\/(?:enterprise|support|whats-new|privacy|terms|refund))?(?=\\/?(?:[?#]|$)))"
const LOCALIZED = new RegExp(`^\\/(?:zh\\/)?(?:${PAGES})(?=[/?#]|$)`)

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
 * Runs in <head>: a visitor who reads the site in Chinese and opens an English address that has a Chinese one goes to the Chinese
 * one before anything is drawn. Search engines have no stored choice, so they get the address they asked for.
 */
export const LANGUAGE_BOOT = `(function(){try{var p=location.pathname;
if(/^\\/zh(\\/|$)/.test(p))document.documentElement.lang="zh-Hant-TW";
else if(new RegExp(${JSON.stringify(`^\\/(?:${PAGES})(?=\\/|$)`)}).test(p)&&localStorage.getItem("tecxmate:lang")==="zh")location.replace("/zh"+p+location.search+location.hash)}catch(e){}})()`
