/** Shared by the early-bird form (client) and the sign-up handler (server). Labels: vt_ind_<id> in app/lang. */
/** Industries, most likely first (Niko, 2026-11-29). The form shows TOP_INDUSTRIES first, then the rest A–Z. */
export const TOP_INDUSTRIES = [
  "legal", "accounting", "healthcare", "media", "translation", "education", "student", "consulting", "tech", "sales",
] as const
export const OTHER_INDUSTRIES = [
  "finance", "realestate", "government", "nonprofit", "manufacturing", "semiconductor", "engineering", "design",
  "retail", "trade", "logistics", "hospitality", "arts", "hr", "customer", "pharma", "social", "religion",
  "agriculture", "energy", "telecom", "security", "personal", "other",
] as const
export const INDUSTRY_OPTIONS = [...TOP_INDUSTRIES, ...OTHER_INDUSTRIES] as const
