import home from "@/content/pages/home.json"
import type { Bi } from "@/lib/product-specs"

/** A page as an ordered list of blocks, edited at /cms (content/pages/*.json). Unknown or hidden blocks are skipped. */
export type BlockButton = { label: Bi; href: string; primary?: boolean }
export type PageBlock =
  | { type: "hero"; show?: boolean }
  | { type: "stories"; show?: boolean }
  | { type: "news"; show?: boolean }
  | { type: "team"; show?: boolean }
  | { type: "text"; show?: boolean; title: Bi; body: Bi; image?: string; imageAlt?: Bi; buttons?: BlockButton[] }
  | { type: "cta"; show?: boolean; title: Bi; body: Bi; buttons?: BlockButton[] }

export const HOME_BLOCKS = (home.blocks as PageBlock[]).filter((block) => block.show !== false)
