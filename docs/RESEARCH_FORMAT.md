# The research page format

One format for every TECXMATE research page (Niko, 2026-12-28): **the full paper in a short version**, in the paper's
own order, terms and numbers. The first one, and the one to copy, is
[VoiceTecx-zh-TW](https://www.tecxmate.com/research/voicetecx-zh-tw).

## What belongs on /research

Only foundational work: the models and methods our products are built on, each with a paper. A study made **with** a
product (a location study, a comparison of tools) is a Case Study in Blogs: `content/news`, category `Case Studies`.

## The page

`PaperPage` (`components/research-paper.tsx`) gives the title, the menu, the numbered headings, the citation and the
links. A section that is left out is a type error.

| Section | What it says | About how much |
|---|---|---|
| Title | The official name with its mark | |
| Lead | What it is, as a noun, and what was done; the only text between the title and the buttons | 1-2 sentences |
| Buttons | The product that runs on it (purple), the PDF, the code. The publication page is the DOI link in the author line | 2-3 |
| Abstract | First the graphical abstract, above the heading: the problem, the method, the result, with real outputs. Then the heading and the text: base, method, data, main result with its test, what it replaces | 1 figure, 2 paragraphs |
| 1. Motivation | The gap in numbers, the earlier solution and its cost, the research question | 2 paragraphs |
| 2. Training data | A table of sources and amounts; filters; how test data is kept out | 1 table, 3 points |
| 3. Method | Why this method; a table of settings; the runs and why one was chosen | 1 table, 1 chart |
| 4. Evaluation setup | A table of test sets; the metrics; the significance test | 1 table, 3 points |
| 5. Results | Accuracy, significance, detail, side effects, size and speed, errors, other models | subsections 5.1, 5.2, ... |
| 6. Limitations | What was not tested, and what the numbers cannot show | 4-6 points |
| 7. Future work | The next steps | 1 paragraph |
| 8. Release and reproducibility | Paper, code, data, model, and what is not released | `Facts` |
| Citation | Made from the paper's facts | |

## Rules

- **Titles and headings are nouns, never questions** (Niko: "Never use question as title. Use nouns. Look at how I
  write my paper").
- **Technical.** Use the paper's terms and explain a metric once, in section 4. Short sentences, no slogans.
- **Every number is the paper's.** Nothing new, nothing rounded in our favour. Name the test beside the number.
- **Say where others are ahead**, in the same section as our own results. Never "the best". Mark a test that is close to
  the training data as in-domain.
- **Both languages**, complete, with the terms used in Taiwan.
- **Charts are drawn, never pictures** (Niko: pictures are "not sharp on all screen"). Use `BarPanels`, `ScatterChart` and
  `LineChart` from `components/research-charts.tsx` in a `ChartFigure`. Ours is purple, the others grey (or the colour of their maker, as in the scatter chart); every value can
  be read as a number. The note says which figure of the paper it follows.
- **On a phone** figures and tables run edge to edge and the words keep their margin. The components do this.
- No keys, no client names, nothing that the paper itself does not make public.

## Adding a paper

1. **Facts:** `lib/papers/<id>.ts`, a `Paper` (`lib/research-paper.ts`): name, kind, DOI, PDF, code, author, date, mark, cover.
   The search data, the share picture and the citation are made from it.
2. **Text:** `components/research-<id>.tsx`, copied from `components/research-zh-tw.tsx`: `<PaperPage paper lead
   graphicalAbstract sections product />`. The parts for the sections are `P`, `Sub`, `List`, `Table`, `Facts`, `Thanks` and
   the charts.
3. **Page:** `app/research/<id>/page.tsx`, copied from `app/research/voicetecx-zh-tw/page.tsx`.
4. **Card on /research:** an entry in `STUDIES` in `lib/research.ts` with the same `id`, and the announcement's picture as
   `cover`. The sitemap follows by itself.
5. **PDF:** a link to the publication (Zenodo), or our own copy: `docs/RESEARCH_PAPERS.md`.
6. **Check:** every number against the PDF, every link, English and Chinese, light and dark, 390 px and 1200 px wide, the menu.
   Show Niko before it goes live.
