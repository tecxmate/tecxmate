import type { BlogPost } from "./blog"

/**
 * The sections News is split into; one with no posts gets no tab. A post is shown under a tab when its
 * category (content/news) matches that tab's `wpCategory` name.
 */
export const BLOG_CATEGORY_TABS = [
  {
    id: "our-stories",
    wpCategory: "Our Stories",
    labelKey: "blog_tab_our_stories",
    aliases: ["Tecxmate News"],
    tags: [],
  },
  {
    id: "our-products",
    wpCategory: "Our Products",
    labelKey: "blog_tab_our_products",
    aliases: [],
    // Product write-ups (TECXWORK, TECXNOTE, Vietnamy) are marked by tag
    // rather than by category.
    tags: ["projects"],
  },
  {
    // Studies made with our products; the models themselves are on /research (Niko, 2026-12-28).
    id: "case-studies",
    wpCategory: "Case Studies",
    labelKey: "blog_tab_case_studies",
    aliases: [],
    tags: [],
  },
  {
    id: "ai-guides",
    wpCategory: "AI Guides",
    labelKey: "blog_tab_ai_guides",
    aliases: [],
    tags: [],
  },
  {
    id: "industry-news",
    wpCategory: "Industry News",
    labelKey: "blog_tab_industry_news",
    // "News" is the category older industry pieces were filed
    // under; "Automated News" is what the agent used before the rename.
    aliases: ["News", "Automated News"],
    tags: [],
  },
] as const

/**
 * Category the RSS+LLM news agent files its daily briefs under. Named
 * explicitly rather than read by position, so reordering the tabs above
 * cannot silently redirect the agent's output into another section.
 */
export const AUTOMATED_NEWS_CATEGORY = "Industry News"

export type BlogCategoryTab = (typeof BLOG_CATEGORY_TABS)[number]
export type BlogCategoryTabId = BlogCategoryTab["id"]

/** Category names differ only by casing and stray spacing between WP installs. */
function normalize(value: string): string {
  return value.trim().toLowerCase()
}

export function postsForTab(posts: readonly BlogPost[], tab: BlogCategoryTab): BlogPost[] {
  const categories = new Set([tab.wpCategory, ...tab.aliases].map(normalize))
  const tags = new Set(tab.tags.map(normalize))

  return posts.filter(
    (post) =>
      categories.has(normalize(post.category || "")) ||
      (post.tags ?? []).some((tag) => tags.has(normalize(tag))),
  )
}

/**
 * Our Stories and Our Products first, then guides and industry posts, each group in the order it came: a batch of new
 * guides never pushes our own news out of the home page, the list or Recent posts (Niko, 2026-12-24).
 */
export function ownNewsFirst(posts: readonly BlogPost[]): BlogPost[] {
  const own = new Set(BLOG_CATEGORY_TABS.filter((tab) => tab.id === "our-stories" || tab.id === "our-products").flatMap((tab) => postsForTab(posts, tab)))
  return [...posts.filter((post) => own.has(post)), ...posts.filter((post) => !own.has(post))]
}

/** A post's category in the reader's language: the three News sections have labels; anything else shows as stored. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- t is typed by the site's key union
export function categoryLabel(category: string, t: (key: any) => string): string {
  const tab = BLOG_CATEGORY_TABS.find(
    (tb) => normalize(tb.wpCategory) === normalize(category) || tb.aliases.some((a) => normalize(a) === normalize(category)),
  )
  return tab ? t(tab.labelKey) : category
}
