import type { ProductName } from "@/components/brand/product-wordmark"
import alphatecx from "@/content/products/alphatecx.json"
import coretecx from "@/content/products/coretecx.json"
import robotecx from "@/content/products/robotecx.json"
import tecxmap from "@/content/products/tecxmap.json"
import tecxwork from "@/content/products/tecxwork.json"
import voicetecxEnterprise from "@/content/products/voicetecx-enterprise.json"
import voicetecx from "@/content/products/voicetecx.json"
import voltecx from "@/content/products/voltecx.json"

/**
 * The product pages at /products/<id>, in a spec-sheet layout: a tile, one line,
 * two buttons, then specification groups. English and Chinese only.
 *
 * The words live in content/products/<id>.json, edited by hand at /cms or by an agent in git.
 * Why each line reads as it does: docs/PRODUCT_COPY_NOTES.md.
 *
 * Every value there is already public on tecxmate.com or the product's own site,
 * or was confirmed by that product's team. Add a row only with a source.
 */

export type Bi = { en: string; zh: string }

/** `compare`: an optional side-by-side table after the rows, e.g. Mac and Windows (Niko, 2026-12-05). */
export type SpecCompare = { cols: [Bi, Bi]; rows: [Bi, Bi, Bi][] }
export type SpecGroup = { title: Bi; rows: [Bi, Bi][]; note?: Bi; compare?: SpecCompare }

export type ProductSpec = {
  id: string
  name: ProductName
  /** Words after the name graphic, as one product name: "VoiceTecx" + "Enterprise" (Niko, 2026-12-23). */
  suffix?: string
  /** The product's own app icon mark (an SVG in /public), shown in the tile instead of the wordmark. */
  icon?: string
  /** A product's tagline, shown under its name in the hero. */
  tagline?: Bi
  sub: Bi
  line: Bi
  /** Shown under the line: "<status> at <link>" or "<status> · <link>", or the status alone. */
  status: Bi
  statusLink?: { label: Bi; href: string; joiner: "at" | "dot" }
  ctas: { label: Bi; href: string; primary?: boolean }[]
  summary: Bi
  groups: SpecGroup[]
  metaDescription: string
  metaDescriptionZh?: string
}

export const VOICETECX_DMG = "https://huggingface.co/tecxmate/SkyTecx-releases/resolve/main/VoiceTecx.dmg"
// The Windows early preview (Niko, 2026-12-05: public now, called an early preview): an unsigned zip, on-device.
export const VOICETECX_WIN_ZIP = "https://huggingface.co/tecxmate/SkyTecx-releases/resolve/main/SkyTecx-Windows-Beta.zip"
// Windows is paused (Niko, 2026-12-24): the public 0.2.6 freezes when text is copied. No page links to the Windows file
// while this is true. Set it to false when 0.2.8 is out and checked; every button and help text comes back by itself.
export const WINDOWS_PAUSED: boolean = true
/** While Windows is paused, the file's address is swapped for this one, so the page does not carry it at all. */
export const WINDOWS_PAUSED_HREF = "/products/voicetecx/download#windows"
/** Linux and Chromebooks: there is no VoiceTecx for them, so they get no Download button (Niko, 2026-12-27). Android also says "Linux". */
export const isLinuxDesktop = (ua: string) => /Linux|CrOS/i.test(ua) && !/Android/i.test(ua)
export const MAC_ONLY_LINE: Bi = { en: "VoiceTecx is available for Mac", zh: "VoiceTecx 提供 Mac 版" }
export const WINDOWS_PAUSED_LINE: Bi = { en: "Windows: a new version is coming shortly", zh: "Windows 版：新版即將推出" }

/** A product file as the editor saves it: rows are named fields, and optional parts may be missing or left empty. */
export type SpecFile = {
  id: string
  name: string
  suffix?: string
  icon?: string
  tagline?: Bi
  sub: Bi
  line: Bi
  status: Bi
  statusLink?: { label?: Bi; href?: string; joiner?: string }
  buttons: { label: Bi; href: string; primary?: boolean }[]
  summary: Bi
  groups: {
    title: Bi
    rows?: { label: Bi; value: Bi }[]
    compare?: { left?: Bi; right?: Bi; rows?: { label: Bi; left: Bi; right: Bi }[] }
    note?: Bi
  }[]
  metaDescription: string
  metaDescriptionZh?: string
}

/** The editor writes empty strings for a part that is left blank; the pages expect it to be absent. */
const filled = (v?: Bi): Bi | undefined => (v && (v.en || v.zh) ? { en: v.en || v.zh, zh: v.zh || v.en } : undefined)

export function toSpec(f: SpecFile): ProductSpec {
  const link = f.statusLink
  const linkLabel = filled(link?.label)
  return {
    id: f.id,
    name: f.name as ProductName,
    suffix: f.suffix || undefined,
    icon: f.icon || undefined,
    tagline: filled(f.tagline),
    sub: f.sub,
    line: f.line,
    status: f.status,
    statusLink: link?.href && linkLabel ? { label: linkLabel, href: link.href, joiner: link.joiner === "at" ? "at" : "dot" } : undefined,
    ctas: f.buttons.map((c) => ({ label: c.label, href: WINDOWS_PAUSED && c.href === VOICETECX_WIN_ZIP ? WINDOWS_PAUSED_HREF : c.href, primary: c.primary || undefined })),
    summary: f.summary,
    groups: (f.groups ?? []).map((g) => {
      const left = filled(g.compare?.left)
      const right = filled(g.compare?.right)
      const compareRows = g.compare?.rows ?? []
      return {
        title: g.title,
        rows: (g.rows ?? []).map((r): [Bi, Bi] => [r.label, r.value]),
        note: filled(g.note),
        compare:
          left && right && compareRows.length
            ? { cols: [left, right], rows: compareRows.map((r): [Bi, Bi, Bi] => [r.label, r.left, r.right]) }
            : undefined,
      }
    }),
    metaDescription: f.metaDescription,
    metaDescriptionZh: f.metaDescriptionZh || undefined,
  }
}

export const PRODUCT_SPECS: ProductSpec[] = (
  [voicetecx, voicetecxEnterprise, tecxmap, voltecx, coretecx, robotecx, alphatecx, tecxwork] as SpecFile[]
).map(toSpec)

export function productSpec(id: string): ProductSpec | undefined {
  return PRODUCT_SPECS.find((p) => p.id === id)
}
