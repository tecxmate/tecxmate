import type { useLanguage } from "@/components/language-provider"
import { isShownProduct } from "@/lib/features"

type Key = Parameters<ReturnType<typeof useLanguage>["t"]>[0]

// One order everywhere: VoiceTecx, BizMap, Voltecx, CoreTecx, RoboTecx, then the rest (Niko, 2026-12-28). The hero follows this list.
/** The navbar's Products menu: each product's page, or its card on the homepage until it has one. */
// `short`: a few words for the phone menu, where the name and its description share one line (Niko, 2026-11-30).
const ALL_NAV_PRODUCTS: { id: string; name: string; sub: Key; short: Key; href: string; external?: boolean }[] = [
  { id: "voicetecx", name: "VoiceTecx", sub: "ph_voicetecx_sub", short: "nav_short_voicetecx", href: "/products/voicetecx" },
  { id: "tecxmap", name: "BizMap", sub: "ph_tecxmap_sub", short: "nav_short_tecxmap", href: "/products/bizmap" },
  { id: "voltecx", name: "Voltecx", sub: "ph_voltecx_sub", short: "nav_short_voltecx", href: "/products/voltecx" },
  { id: "coretecx", name: "CoreTecx", sub: "ph_coretecx_sub", short: "nav_short_coretecx", href: "/products/coretecx" },
  { id: "robotecx", name: "RoboTecx", sub: "ph_robotecx_sub", short: "nav_short_robotecx", href: "/products/robotecx" },
  { id: "alphatecx", name: "AlphaTecx", sub: "ph_alphatecx_sub", short: "nav_short_alphatecx", href: "/products/alphatecx" },
  { id: "tecxwork", name: "TecxWork", sub: "ph_tecxwork_sub", short: "nav_short_tecxwork", href: "/products/tecxwork" },
]

/** Hidden products (lib/features.ts) are left out of the menu and the hero. */
export const NAV_PRODUCTS = ALL_NAV_PRODUCTS.filter((p) => isShownProduct(p.id))

export const CAREERS_URL = "https://work.tecxmate.com"
