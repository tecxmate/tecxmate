import type { Metadata } from "next"
import type { Bi } from "@/lib/research"
import { siteUrl } from "@/lib/site-url"

/**
 * The facts of one published paper, from which its page, its search data and its citation are made. One file for each
 * paper in lib/papers. The format is in docs/RESEARCH_FORMAT.md.
 */
export type Paper = {
  /** Its address: /research/<id>, and its entry in lib/research.ts. */
  id: string
  /** The official name of the model or system: the page's title. */
  name: string
  /** What it is, as a noun: "Speech-to-text model for Taiwan Mandarin". */
  kind: Bi
  /** One sentence for search engines, in English. */
  description: string
  /** Its white mark, in public/. It stands on the brand purple. */
  mark?: string
  /** The picture of its announcement, in public/: the card on /research and the share picture. */
  cover: { src: string; width: number; height: number }
  /** The full title of the paper. */
  title: string
  /** YYYY-MM-DD */
  published: string
  status: Bi
  author: { name: Bi; citedAs: string; last: string; first: string; orcid: string }
  doi: string
  /** The DOI of all versions, which always opens the newest one. */
  allVersions?: string
  pdf: string
  code?: string
}

export const paperUrl = (p: Paper) => `${siteUrl()}/research/${p.id}`
export const doiUrl = (doi: string) => `https://doi.org/${doi}`
const MONTHS = ["Jan.", "Feb.", "Mar.", "Apr.", "May", "June", "July", "Aug.", "Sept.", "Oct.", "Nov.", "Dec."]
const month = (p: Paper) => Number(p.published.slice(5, 7)) - 1

/** The month under the page's top line. */
export function paperMonth(p: Paper): Bi {
  const long = new Date(`${p.published}T00:00:00Z`).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" })
  return { en: long, zh: `${p.published.slice(0, 4)} 年 ${month(p) + 1} 月` }
}

export const paperCitation = (p: Paper) =>
  `${p.author.citedAs}, "${p.title}," preprint, Zenodo, ${MONTHS[month(p)]} ${p.published.slice(0, 4)}, doi: ${p.doi}.`

export const paperBibtex = (p: Paper) => `@misc{${p.author.last.toLowerCase()}${p.published.slice(0, 4)}${p.id.split("-")[0]},
  title  = {${p.title}},
  author = {${p.author.last}, ${p.author.first}},
  year   = {${p.published.slice(0, 4)}},
  month  = ${MONTHS[month(p)].slice(0, 3).toLowerCase()},
  publisher = {Zenodo},
  doi    = {${p.doi}},
  url    = {${doiUrl(p.doi)}}
}`

export function paperMetadata(p: Paper): Metadata {
  const title = `${p.name}: ${p.kind.en[0].toLowerCase()}${p.kind.en.slice(1)}`
  const { description } = p, url = paperUrl(p)
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: "TECXMATE", type: "article", images: [{ url: `${siteUrl()}${p.cover.src}`, width: p.cover.width, height: p.cover.height }] },
  }
}

export const paperJsonLd = (p: Paper) => ({
  "@context": "https://schema.org",
  "@type": "ScholarlyArticle",
  headline: p.title,
  name: p.name,
  description: p.description,
  url: paperUrl(p),
  datePublished: p.published,
  author: { "@type": "Person", name: `${p.author.first} ${p.author.last}`, sameAs: p.author.orcid, affiliation: { "@type": "Organization", name: "TECXMATE Company Limited" } },
  license: "https://creativecommons.org/licenses/by/4.0/",
  publisher: { "@type": "Organization", name: "TECXMATE" },
  sameAs: doiUrl(p.doi),
})
