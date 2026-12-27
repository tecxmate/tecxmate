# Research papers (PDF)

The page of a paper follows `docs/RESEARCH_FORMAT.md`. This file is only about PDFs that we host ourselves.

Each study in the research series (`lib/research.ts`) has its own page at `/research/<id>`. When a study has a full
paper, the PDF is kept in the site's R2 bucket and the study page lists it under **Downloads**. Until then the page
says "Full paper: in preparation".

## Where the files live

- Bucket: `tecxmate-site`, bound to the Worker as `SITE_BUCKET` (`wrangler.jsonc`).
- Key: `research/papers/<file>`.
- Served by `app/research/papers/[file]/route.ts` at `https://www.tecxmate.com/research/papers/<file>`, as
  `application/pdf`, shown in the browser (`Content-Disposition: inline`), cached for a year (`immutable`).
- The route only serves names matching `[a-z0-9-]+\.pdf`; anything else, or a missing file, is a 404.

## Naming

`<id>-v<N>.pdf` for English and `<id>-v<N>-zh.pdf` for Chinese, where `<id>` is the study's id in `lib/research.ts`.

- `voicetecx-benchmark-v1.pdf`
- `voicetecx-benchmark-v1-zh.pdf`
- `pharmacy-access-v2.pdf`

**Never overwrite a version.** Browsers and Cloudflare cache each file for a year, so a corrected paper is a new
version (`-v2`), not a new upload under the old name. Old versions stay in the bucket, so links and citations to them
keep working.

## Adding a paper

1. Upload the file to R2 (production bucket, so `--remote`):

   ```sh
   npx wrangler r2 object put tecxmate-site/research/papers/voicetecx-benchmark-v1.pdf \
     --file ./voicetecx-benchmark-v1.pdf \
     --content-type application/pdf \
     --remote
   ```

   Repeat for the `-zh.pdf` file if there is one.

2. Get the exact size in bytes for the download label:

   ```sh
   wc -c < voicetecx-benchmark-v1.pdf          # Linux and macOS
   ```

3. Add `pdf` to the study in `lib/research.ts`:

   ```ts
   pdf: {
     en: { file: "voicetecx-benchmark-v1.pdf", bytes: 1234567 },
     zh: { file: "voicetecx-benchmark-v1-zh.pdf", bytes: 1345678 },
     version: "v1",
   },
   ```

   Either language may be left out. `version` shows in the study's Details panel and in its structured data.

4. Check that the file opens: `curl -I https://www.tecxmate.com/research/papers/voicetecx-benchmark-v1.pdf` should
   answer `200` with `content-type: application/pdf`. The index card shows a small "PDF" label once `pdf` is set.

## A new version

Upload `<id>-v2.pdf` (step 1), then change `file`, `bytes` and `version` in `lib/research.ts`. Do not delete `-v1`.
