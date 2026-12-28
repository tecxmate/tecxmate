---
name: research-page
description: Publish a TECXMATE research paper on /research, or change one. Use when Niko has a new paper, preprint or model to publish, or asks for a change to a research page. It gives the one standard format - the full paper in a short, technical version.
---

Read `docs/RESEARCH_FORMAT.md` first and follow it. In short:

1. Facts of the paper: a new file in `lib/papers/`.
2. The text: a new component that fills `PaperPage` (`components/research-paper.tsx`). Copy `components/research-zh-tw.tsx`.
3. The page: copy `app/research/voicetecx-zh-tw/page.tsx`. The card: a new entry in `lib/research.ts`.
4. Charts are drawn with `components/research-charts.tsx`, never put in as pictures.
5. Every number comes from the paper. Check them one by one, then both languages, both themes, and a phone.
