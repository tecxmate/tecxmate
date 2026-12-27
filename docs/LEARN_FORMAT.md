# TECXMATE Learn: lesson format

TECXMATE Learn (/learn) is a free library of AI recipes for work in Taiwan, in English and Traditional Chinese: one job
done with AI, step by step, with the exact prompt to copy. A short Basics track holds the skills every recipe uses and
links to Anthropic's own courses for the full detail. Lessons and recipes are files in git, so an agent can write them
quickly and Niko can fix any of them by hand at /cms.

## Files
- `content/learn/curriculum.json`: the tracks in order (Basics, then one track per job: Sales, Owners and managers, …),
  each with its title, audience and slugs in order. The left sidebar is built from it. To move or add a page, edit
  this list.
- `content/learn/lessons/<slug>.json`: one Basics lesson or one recipe (same format; a recipe has `"track"` set to its
  job and the recipe fields below).
- `public/learn/samples/<file>`: sample files a recipe lets the reader download and try (made-up data, marked as a
  sample inside the file).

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

## A recipe (extra fields)
```json
{
  "track": "sales",
  "who":     { "en": "Sales reps who cover a district", "zh": "負責一個區域的業務" },
  "needs":   { "en": "Markdown list: plan or tools needed (Claude plan, BizMap connector, Excel…)", "zh": "…" },
  "result":  { "en": "Markdown: what a good result looks like, so the reader can check theirs", "zh": "…" },
  "sample":  "/learn/samples/price-list.xlsx",
  "basics":  ["writing-a-clear-request", "checking-answers"]
}
```
- `body` holds the steps. `tryIt` holds the exact prompt to copy. `sample` is optional. `basics` links the Basics
  lessons the recipe relies on.
- A recipe names one TECXMATE product only where it does the job (BizMap for lead lists and locations, VoiceTecx for
  dictation, VoiceTecx Enterprise or CoreTecx when data must stay in-house).

## Search (every lesson and recipe)
```json
{
  "seo": {
    "title":       { "en": "AI for accounting: check a month of invoices in Excel", "zh": "AI 會計教學：用 Excel 檢查一個月的發票" },
    "description": { "en": "≤155 characters, the job and the result, with the main search words", "zh": "≤80 字" },
    "queries":     { "en": ["how to use AI for accounting", "…"], "zh": ["會計 AI 怎麼用", "…"] }
  }
}
```
- `seo.title` is the Google title: the job plus the words people search ("AI for accounting", 「AI 會計」, 「ChatGPT」 only
  if the recipe works the same there), 60 characters or fewer in English, 32 or fewer in Chinese. A statement.
- `seo.description` is the Google snippet: what the reader gets, in plain words.
- `seo.queries` are 4 to 8 real phrasings people search for in each language, questions allowed. The page shows them
  nowhere as headings; they guide the summary, the first paragraph and internal links. Take them from real search
  suggestions where possible.
- The first paragraph of `body` names the job and the main search words in natural language.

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
