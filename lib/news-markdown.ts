import { Marked } from "marked"
import { localPath } from "./local-path"
import { safeHtml } from "./safe-html"

/**
 * A post's text is Markdown, written in the visual editor at /cms. A picture is `![what it shows](address "caption")`
 * on its own line; two on neighbouring lines sit side by side on wide screens.
 */
const escape = (s: string) => s.replace(/&(?!#?\w+;)/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
const PICTURE = /!\[((?:\\.|[^\]\\])*)\]\(\s*(\S+?)(?:\s+"((?:\\.|[^"\\])*)")?\s*\)/
const LINE = new RegExp(`^ {0,3}${PICTURE.source}[ \\t]*(?:\\n {0,3}${PICTURE.source}[ \\t]*)?(?:\\n+|$)`)
const plain = (s = "") => s.replace(/\\([^\w\s])/g, "$1")

function figure(alt: string, src: string, caption: string, side: boolean): string {
  // screenshots keep their top edge when cropped; photos keep their middle
  const style = side
    ? ` style="width:100%;max-width:none;max-height:none;object-fit:cover;${/-shot-/.test(src) ? "object-position:top;" : ""}aspect-ratio:3/2;margin:0"`
    : ""
  return `<figure${side ? ' style="margin:0"' : ""}><img src="${escape(src)}" alt="${escape(alt)}" loading="lazy"${style} />${caption ? `<figcaption>${escape(caption)}</figcaption>` : ""}</figure>`
}

const markdown = new Marked({
  // only links the writer made: automatic ones swallow the Chinese full stop after an address
  tokenizer: { url: () => undefined },
  extensions: [
    {
      name: "pictures",
      level: "block",
      start: (src) => src.match(/^ {0,3}!\[/m)?.index,
      tokenizer(src) {
        const m = LINE.exec(src)
        if (!m) return undefined
        const pictures = [[m[1], m[2], m[3]], [m[4], m[5], m[6]]].filter((p) => p[1]).map((p) => p.map((v) => plain(v)))
        return { type: "pictures", raw: m[0], pictures }
      },
      renderer(token) {
        const list = token.pictures as string[][]
        if (list.length === 1) return `${figure(list[0][0], list[0][1], list[0][2], false)}\n`
        return `<div class="news-pair" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;align-items:start;margin:1.5rem 0">${list.map((p) => figure(p[0], p[1], p[2], true)).join("")}</div>\n`
      },
    },
    {
      // Standard Markdown leaves the stars visible in 「**會議。**團隊」, where bold ends in punctuation with no space after.
      name: "strong",
      level: "inline",
      start: (src) => src.indexOf("**"),
      tokenizer(src) {
        const m = /^\*\*(?=\S)([\s\S]*?\S)\*\*(?!\*)/.exec(src)
        return m ? { type: "strong", raw: m[0], text: m[1], tokens: this.lexer.inlineTokens(m[1]) } : undefined
      },
    },
  ],
})

export function newsHtml(text: string, lang: "en" | "zh" = "en"): string {
  const html = safeHtml(markdown.parse(text || "", { async: false }))
  // a link to another post or lesson stays in the text's language
  return html.replace(/ href="(\/[^"]*)"/g, (_, path) => ` href="${localPath(path, lang)}"`)
}
