# How TECXMATE writes announcements

The house style for every post on the blog that announces something: a product, a partnership, a programme, a
milestone. Modelled on how Anthropic (anthropic.com/news) and NVIDIA (nvidianews.nvidia.com) write theirs, read on
2026-12-01 (Niko: "it should sound grand and important, and apply to all our blogs").

The lesson from both: **they sound important because of what they state, not because of adjectives.** Each post
names who is involved, says what changes and for whom, backs significance with a concrete fact or number, and
lets a quote carry the praise. The copy itself stays calm and plain.

## The shape

1. **Headline.** At most about 55 characters in English (about 8 words) and 25 in Chinese, so a News card shows it
   whole; the deck carries the detail. Sentence case, present tense, an active verb, TECXMATE or the product first.
   It says what happened and why it matters.
   - "TECXMATE joins Anthropic's Claude Startups Program"
   - "TECXMATE launches TecxWork, its hiring system"
2. **Date.** "December 1, 2026" / 「2026 年 12 月 1 日」. No city unless one is real and relevant.
3. **Deck.** One sentence under the headline that names the partner, programme or product and the main benefit.
4. **Lead.** One or two sentences, 15 to 25 words each. Starts with "Today," when it is news. Who, what, and why it
   matters to the reader. Give the other party a short descriptor ("Anthropic, the company behind Claude").
5. **Body.** Two to four short sections, each with a subhead that states a point ("Built on Claude", "Confidential work,
   transcribed in-house"). Never a question as a title or subhead, and no headings that open with What, How,
   Why or Where (Niko, 2026-12-23). In Chinese, no 什麼、如何、為什麼、哪裡、意義 headings. Bullets for lists of products or benefits. One concrete fact or number per
   section where we have one.
6. **Quote.** One, from Niko (name and title), 40 to 80 words, placed after the first section. A partner quote
   only when the partner has written and approved it.
7. **Looking ahead.** A closing section: what we will do next, with dates only when they are committed.
8. **Call to action.** One line: "Learn more at …" or "Book a call …", with a link.
9. **About TECXMATE.** The same boilerplate at the foot of every announcement (below).
10. **Media contact.** official@tecxmate.com

## Making it sound important, truthfully

- **Borrow stature from facts.** Name the partner and what it is. State the scale we can verify (products, data
  sources, the number of businesses BizMap covers, programmes joined).
- **Tie it to the mission.** Every announcement ends up at the same place: AI products that Taiwan's businesses can
  use today.
- **Let the quote carry the emotion.** Words like "proud" and "milestone" belong in Niko's quote, not the copy.
- **Show, then claim.** A superlative ("the first", "the fastest") only with its proof beside it. Otherwise, leave it out.
- **Frame it positively (Niko, 2026-12-01).** Tell setbacks as what was learned and where it led: "explored",
  "learned", "found its direction". Never "failed", "mistake", "hit a wall" or "unconvinced" about TECXMATE, its
  people or its partners. Engineering terms that describe reliability ("failure isolation") are fine.
- **Plain verbs.** joins, launches, brings, expands, opens, connects. Not "revolutionises", "unleashes",
  "game-changing", "cutting-edge", "leverage".

## Two voices (Niko, 2026-12-01)

**Stories for buyers** (announcements, customer stories, company milestones). Readers are industry buyers who may not
know much about AI. Tell it as a story: the background (the situation and what was at stake), the main character (a
customer, a founder, a team), the turning point (what we built or decided, and the moment it worked), and what it
means for the reader now. One concrete number beats three adjectives. No jargon without a plain-language gloss.

**Technical posts** (how a system works, benchmarks, research notes). Follow Niko's academic structure, from his
paper in *Measurement* (2023, tool condition monitoring): open with the industry shift, quantify the problem ("about
20% of machine downtime is due to tool wear"), survey what exists and where it stops short, state what we built and
how it is different, then give the reader a map of the sections. Keep that order and the precision of numbers and
sources; drop the passive voice and the dense citation style, since this is a blog post.

## House rules that still apply

- Only verified facts. No amounts, dates or customer names we cannot show.
- The legal name is TECXMATE COMPANY LIMITED; "TECXMATE" in running text. No ® or ™.
- Product names: BizMap (Taiwan Business Map; 商業地圖 / 台灣商業地圖; formerly TecxMap, renamed 2026-12-15), Voltecx, VoiceTecx (the Mac voice app, its speech models and VoiceTecx Enterprise; the app was briefly named SkyTecx, 2026-12-20 to 2026-12-27; the face in the app has no name since 2026-12-30: write VoiceTecx, never Sky, "the little face" or 小幫手), CoreTecx. TecxWork is off the site (Niko, 2026-12-23): do not name it. AlphaTecx is hidden from the site (Niko,
  2026-12-05): leave it out of new posts and the boilerplate.
- Never say we work with 數位發展部. BizMap: name sources, never methods.
- No slogans and no AI-sounding filler (Niko, 2026-12-22). In Chinese, never 打造、賦能、助力、一站式、全方位、無縫、引領未來 or 開啟…新時代; use plain verbs such as 開發、做、建置. In English, never "unlock", "empower", "seamless", "game-changer" or "the future of". No em dashes, no hashtags in posts, no lists of three adjectives for rhythm.
- No "X, not Y" constructions. English and Traditional Chinese, each written natively, not translated word for word.
  No Vietnamese.
- No partner logo without the partner's written permission.

## About TECXMATE (boilerplate)

**EN.** TECXMATE builds AI products for businesses in Taiwan: BizMap (Taiwan Business Map), Voltecx (AI-driven power
electronics and PCB simulator), VoiceTecx (on-device dictation for Mac) and CoreTecx (enterprise AI on your own servers).
Learn more at www.tecxmate.com.

**中文.** TECXMATE 為臺灣企業開發 AI 產品，包括 商業地圖（台灣商業地圖）、Voltecx（AI 驅動的電力電子與 PCB 模擬器）、VoiceTecx（Mac 裝置端語音輸入）與 CoreTecx（部署於自有伺服器的企業 AI）。了解更多：www.tecxmate.com。

## Publishing a post

Posts live in `content/news`, one JSON file per post named after its `slug`, with `en` and `zh` versions (title, deck,
Markdown body; see docs/PAGE_EDITOR.md for pictures), an author (Nikolas Doan / 段皇方), a date, a category (Our Stories, Our Products, Case Studies or Industry News), a title that is a noun phrase and never a question (Niko, 2026-12-28) and a cover image in `public/news/`. A new post is a pull
request: preview it, then it goes live with the next deploy. There is no WordPress (removed 2026-12-01).
