# Announcement pipeline (TecxPost)

Every TECXMATE announcement goes through one dedicated Claude session, **tecxpost**, and through the same seven
steps. The writing rules are in [ANNOUNCEMENT_STYLE.md](ANNOUNCEMENT_STYLE.md); the writer agent is
`.claude/agents/tecxmate-blog-writer.md`. This page is the process around them (Niko, 2026-12-22).

## 1. Intake

Niko, or any product session, sends tecxpost the news. A good request holds:

- what happened, and the date it happened;
- the facts to use, each with where it comes from (a file, a page, a listing, a message);
- links: the product page, the listing or the paper;
- who approved what (a partner quote counts only when the partner wrote and approved it);
- any picture to use (a screenshot, a photo, a chart).

## 2. Fact check

- Check every claim against its source: the repo, the live product or page, the listing.
- Ask the product's own session for anything missing. If that session can't be reached, ask Niko.
- Never invent a number, link, date or quote. Mark a gap in the draft and in the report to Niko.
- Never say or imply that a partner (Anthropic, MediaTek, a ministry) endorses, certified or partners with us unless
  they said so in writing. Never mention 數位發展部. BizMap names its sources, never its methods.

## 3. Draft

- English and Traditional Chinese, written with the blog-writer agent, in the shape set by ANNOUNCEMENT_STYLE.md.
- TECXMATE in capitals (the wordmark is the only exception); product names exactly BizMap, Voltecx, VoiceTecx,
  CoreTecx, VoiceTecx (TecxWork is off the site). No Vietnamese, no ® or ™, no "X, not Y" sentences, positive framing.
- Cover picture at 2400×1350, compressed once, photos in the post 2400px wide (never upscaled), in `public/news/<slug>-light.jpg` and `-dark.jpg`. A screenshot is cropped to leave out
  browser chrome, email addresses, names of people who didn't agree, and anything private.

## 4. Preview

- One branch `news/<slug>` from `origin/main`, one draft PR, with only the post, its pictures and nothing else.
- Send Niko the headline, the deck, the lead in both languages, the open gaps and the preview link
  (`https://news-<slug>-tecxmate-site.niko-tecx.workers.dev/blog/<slug>`, uploaded with
  `pnpm cf:build && pnpm cf:preview news-<slug>`; Vercel is off).

## 5. Publish

Only on Niko's "production":

1. Merge the PR (squash).
2. Build and deploy `origin/main` with the production command in the website session's notes
   (`pnpm -s cf:build && pnpm exec opennextjs-cloudflare deploy`, with the `NEXT_PUBLIC_*` values).
3. Check live: the post page, every `/_next/static` file returns 200, the share picture (`og:image`), the News list,
   `/feed.xml` and `/sitemap.xml`.

## 6. After

Draft the LinkedIn, X and Threads posts (English and Chinese) for Niko to post. tecxpost never posts on social
media, emails or messages anyone itself.

## 7. Log

Add one line to the table below in the same PR: date, slug, status.

| Date | Post | Status |
| --- | --- | --- |
| 2026-12-02 | tecxmate-joins-claude-startups | Live |
| 2026-12-17 | bizmap-in-claude-connector-directory | Live (published 2026-12-22) |
