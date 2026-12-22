/**
 * Site switches.
 *
 * SHOW_PRODUCTS: the four-product showcase on the homepage, with the links
 * that point to it (navbar "Products", hero "See products"). Hidden on
 * 2026-11-20 and brought back on 2026-11-25 (Niko); set to false to hide it.
 */
export const SHOW_PRODUCTS = true

/**
 * HIDDEN_PRODUCTS: products kept off every list on the site (hero, Products menu, homepage rows, quote form, News).
 * Their pages stay at their URLs for old links, marked noindex. AlphaTecx hidden on 2026-12-05 and TecxWork on 2026-12-23 (Niko).
 * TecxWork itself still runs at work.tecxmate.com; its page here forwards home (next.config.mjs).
 * Remove an id to bring the product back everywhere.
 */
export const HIDDEN_PRODUCTS: ReadonlySet<string> = new Set(["alphatecx", "tecxwork"])
export const isShownProduct = (id: string) => !HIDDEN_PRODUCTS.has(id)
