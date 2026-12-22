import { ArrowUpRight } from "lucide-react"

/** The one pill button of the product pages: 48px high, filled primary or 1px ghost. */
const BASE =
  "inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-full border px-4 sm:px-6 font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8c52ff]"
const PRIMARY = "border-[#8c52ff] bg-[#8c52ff] text-white hover:border-[#7a42ee] hover:bg-[#7a42ee]"
const GHOST = "border-foreground/30 text-foreground hover:border-foreground/60"
/** The ghost on a surface that is dark in both themes. */
const GHOST_DARK = "border-white/30 text-white hover:border-white/60"

export function pillButton(primary: boolean, dark?: boolean) {
  return `${BASE} ${primary ? PRIMARY : dark ? GHOST_DARK : GHOST}`
}

/** After the label of a button that leaves the site. */
export function ExternalIcon() {
  return <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
}
