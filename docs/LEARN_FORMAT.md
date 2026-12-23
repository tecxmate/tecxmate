# TECXMATE Learn: lesson format

TECXMATE Learn (/learn) is a free AI course, simple to advanced, in English and Traditional Chinese. Lessons are files in
git, so an agent can write them quickly and Niko can fix any of them by hand at /cms.

## Files
- `content/learn/curriculum.json`: the levels in order, each with its title, audience and lesson slugs in order. The
  left sidebar is built from it. To move or add a lesson, edit this list.
- `content/learn/lessons/<slug>.json`: one lesson.

## A lesson
```json
{
  "slug": "writing-a-clear-request",
  "level": "start",
  "checkedOn": "2026-12-24",
  "draft": true,
  "title":   { "en": "Writing a clear request", "zh": "寫出清楚的請求" },
  "summary": { "en": "One sentence for the lesson list and search results.", "zh": "…" },
  "body":    { "en": "Markdown…", "zh": "Markdown…" },
  "tryIt":   { "en": "Markdown: one worked example to copy (a prompt, or code)", "zh": "…" },
  "mistake": { "en": "Markdown: the common mistake and the fix (may be empty)", "zh": "…" },
  "sources": [ { "url": "https://docs.claude.com/…", "note": "what it supports" } ]
}
```
- `body` is Markdown: `##` headings, short paragraphs, numbered steps, `code` and fenced code blocks, links. No HTML.
- `tryIt` holds the example the reader copies; put a prompt or code in a fenced block.
- `checkedOn` is the day every fact was last checked against the `sources`. The page shows it.
- `draft: true` hides a lesson from the public site until Niko approves it.
- Lesson length: 300 to 800 English words in `body`. One idea per lesson.

## Rules
- Product facts come only from official pages (docs.claude.com, code.claude.com, support.claude.com, claude.com,
  anthropic.com, modelcontextprotocol.io), listed in `sources`. If it can't be confirmed, leave it out.
- Never imply Anthropic endorses or partners with TECXMATE. No Anthropic logos.
- Titles and headings are statements, never questions, and never open with What, How, Why or Where; in Chinese no
  什麼、如何、為什麼、哪裡、怎麼、嗎、意義 in titles or headings. Search phrases go in the summary.
- House style: docs/ANNOUNCEMENT_STYLE.md (TECXMATE in capitals, plain short sentences, positive framing, no "X, not Y",
  no ® ™, no slogans). zh-TW in Traditional characters with Taiwan wording and full-width punctuation.

## Keeping lessons current
A weekly check reads the official changelogs and docs, lists lessons whose facts changed, and opens a draft pull request
with the fixes and a new `checkedOn` date. Niko approves it.
