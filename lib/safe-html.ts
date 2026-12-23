/**
 * A post's text is HTML and can be edited at /cms, so only plain article markup gets through: the tags and attributes
 * below. Anything else (scripts, event handlers, javascript: links) is dropped, and a stray "<" shows as text.
 */
const TAGS = new Set("p h2 h3 h4 ul ol li strong em b i u s a img figure figcaption div span blockquote br hr code pre sub sup table thead tbody tr th td".split(" "))
const ATTRS = new Set("href src alt title class style loading width height target rel lang colspan rowspan".split(" "))

const safeUrl = (url: string) => /^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i.test(url.trim())

export function safeHtml(html: string): string {
  const text = html.replace(/<!--[\s\S]*?-->/g, "").replace(/<(script|style|iframe|object|svg|math|template)\b[\s\S]*?(<\/\1\s*>|$)/gi, "")
  return text.replace(/<(?:(\/?)([a-z][a-z0-9]*)((?:\s+[a-z][a-z0-9-]*(?:\s*=\s*(?:"[^"]*"|'[^']*'))?)*)\s*(\/?)>)?/gi, (match, close, name, attributes, self) => {
    if (match === "<") return "&lt;"
    const tag = name.toLowerCase()
    if (!TAGS.has(tag)) return ""
    if (close) return `</${tag}>`
    let out = ""
    for (const [, key, double, single] of (attributes as string).matchAll(/([a-z][a-z0-9-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'))?/gi)) {
      const attribute = key.toLowerCase()
      const value: string = double ?? single ?? ""
      if (!ATTRS.has(attribute)) continue
      if ((attribute === "href" || attribute === "src") && !safeUrl(value)) continue
      if (attribute === "style" && /url\(|expression|(^|;)\s*position\s*:|\\/i.test(value)) continue
      out += ` ${attribute}="${value.replace(/"/g, "&quot;")}"`
    }
    return `<${tag}${out}${self ? " /" : ""}>`
  })
}
