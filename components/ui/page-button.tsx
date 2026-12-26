import { ArrowUpRight } from "lucide-react"

/**
 * The buttons inside a page, as in tecxmate/design BRAND.md: 48 high with a corner of 12. The main one is purple, the
 * second one grey. Under a pointer the whole button turns to ink. A screen has one main button.
 */
const BASE =
  "inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-lg [text-shadow:none] px-5 sm:px-6 text-base font-semibold transition-[color,background-color,transform] duration-200 active:scale-[.96] motion-reduce:active:scale-100 disabled:pointer-events-none disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8c52ff]"
const INK = "hover:bg-foreground hover:text-background"
/** On a surface that is dark in both themes. */
const INK_ON_DARK = "hover:bg-white hover:text-[#1d1d1f]"

export function pageButton(primary: boolean, dark?: boolean) {
  const colour = primary ? "bg-[#8c52ff] text-white" : dark ? "bg-white/15 text-white" : "bg-[#ebebee] text-foreground dark:bg-[#303030]"
  return `${BASE} ${colour} ${dark ? INK_ON_DARK : INK}`
}

/** After the label of a button that leaves the site. */
export function ExternalIcon() {
  return <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
}
