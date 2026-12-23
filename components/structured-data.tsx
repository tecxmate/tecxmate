/** Facts about the page for search engines (schema.org), in the page's first HTML. */
export function StructuredData({ data }: { data: object[] }) {
  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": data }).replace(/</g, "\\u003c")
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
}
