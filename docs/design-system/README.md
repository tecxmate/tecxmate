<!-- A copy of the TECXMATE design system, taken 2026-12-23. The original is
https://claude.ai/artifact/4bRmCroAnoiy1TPwDofYeE: change it there first, then copy README.md and tokens.json here.
On the website the values live in app/globals.css and the logo in components/brand/logo.tsx. -->

# TECXMATE

This system follows the official TECXMATE Design System v1.0 (Apr 2026): an Apple-inspired, engineer-clean look for every TECXMATE deck, page and app, including BizMap, Voltecx, SkyTecx, CoreTecx, TecxWork, AlphaTecx and the internal tools. Where this system differs from v1.0, the token note says so (for example `ink-3`, which is darker than the official value for contrast).

Sources: TECXMATE Design System v1.0; the live website (`app/globals.css` and `components/brand/logo.tsx` in tecxmate/tecxmate, for the dark theme and the logo); the shareholder update deck (slide scale and lockup); `apps/registry-manager/styles.css` in the tecxcorp repo.

## Principles

1. **Apple-clean by default.** System fonts, generous whitespace, neutral grays and subtle shadows. The interface gets out of the way so the work speaks.
2. **Purple is a tool, not décor.** Use `purple` (#8C52FF) for brand marks, primary actions and section statements. Never use it for decoration.
3. **Square, not rounded.** Cards, thumbnails and tiles use `radius-none`. Radius is for buttons, pills and form fields only.
4. **Glow on hover.** Interactive cards light up with a coloured border and an ambient shadow in their category colour, not a blunt elevation.

## Logo

The logo was redrawn in November 2026. Its symbol is **⟩⟨**: two brackets whose points meet, which reads as an X, as two sides meeting (tecx and mate), and as code.

- **The mark** is the ⟩⟨ X on its own: two chevrons at 58°, the same angle as the X in the wordmark, 1.17 times as wide as it is tall. It is the same outline as the favicon. Use it for favicons, app icons and avatars, and anywhere the name is already on screen. File: `tecxmate-mark-purple.svg` in the Logos group.
- **The wordmark** is the name in Sora Bold with its x replaced by the mark, redrawn at 58° and at Sora's own stroke weight. The X runs exactly from the baseline to the top of the m. It is about 18% wider than Sora's x on purpose, so the X stands out a little. It is drawn as outlines, so it never depends on the font loading. This is the logo for the whole company, on the website, decks and documents.
- **Purple on light, white on dark.** In light mode the wordmark and the mark are `purple`; in dark mode they are all white. The `black` footer uses white letters with the X in `purple`. No two-colour or black versions; never colour single letters, stretch, outline or add effects.
- **The ⟩⟨ X is for the graphic only.** When the name is written as text, in sentences, headings, titles or alt text, it is plain **TECXMATE** with a normal X. Never type or imitate the ⟩⟨ in text.
- In text the name is always all capitals: **TECXMATE**. Only the wordmark graphic is lowercase.
- **Product names spell Tecx the same way every time**, in text and in graphics: **Voltecx, SkyTecx, CoreTecx, TecxWork, AlphaTecx, VoiceTecx**. The descriptive word is in title case; never all capitals (not SKYTECX). A product name as a graphic (a product tile or page heading) is Sora Bold with its x replaced by the mark, like the wordmark; in sentences it is plain text.
- **Current names.** BizMap (商業地圖, in full 台灣商業地圖, Taiwan Business Map) was TecxMap; it has no x, so its graphic is Sora Bold letters only. Voltecx was eTecx. SkyTecx is the voice app; VoiceTecx is the speech model inside it. "VoiceTecx Enterprise" is the same in English and Chinese. CoreTecx is enterprise AI, with DataTecx as its data layer. List them in this order: BizMap, Voltecx, SkyTecx, CoreTecx, TecxWork.
- Leave clear space of at least the height of the X on every side. Do not set the wordmark smaller than 16px tall (about 108px wide); below that, use the mark alone.
- In official texts the company is TECXMATE COMPANY LIMITED, and TECXMATE CO., LTD in tight spaces.

Earlier logos are retired: the Instrument Serif Italic wordmark, the Fussion wordmark, the old X mark with bent stubs (`tecxmate-mark.png`, kept only for old decks), and the wide 45° X (replaced in December 2026, because it looked stretched beside the favicon).

## Content fundamentals

- Write plain English in full sentences, with the subject first. Use "We map 33,406 hospitals and clinics", never "Hospitals and clinics, mapped".
- Page titles are nouns ("Expected applications and impact"), not questions. A statement sentence may sit under the title as the headline.
- Ministries and agencies keep their Chinese names in English text: 中央健康保險署, 臺灣證券交易所, 數位發展部.
- Name every data source on the slide or page ("Source: 中央健康保險署"). Never show how data is geocoded or joined.
- Never overclaim. Every number matches its source.

## Colour

- **Brand.** `purple` #8C52FF; `purple-light` #A978FF for hover and dark grounds; `purple-dark` #6B3FCC for pressed states and small accent text; `purple-tint` is the 10% surface.
- **Surfaces.** Canvas `bg` #FAFAFA, `card` #FFFFFF, divider `surface-2` #F5F5F7, quiet fill `gray-100` #F4F4F4. `black` #000000 is for the footer block only. In the dark theme the canvas is #141414, `card` #1F1F1F, `surface-2` #262626 and `border` #404040, as on the website.
- **Text.** `ink` #1D1D1F, `ink-2` #6E6E73, `ink-3` #737378 (official #86868B, darkened to reach 4.5:1), `gray-500` #666666 for body copy.
- **Borders.** `border` #E5E5E7, `border-md` #D2D2D7, and #86868B on hover.
- **Status.** `success` #30D158, `warning` #FF9500, `danger` #D70015, always with a word. Positive numbers in text use `positive-text` #248A3D.
- **Charts.** `chart-1` to `chart-5`: purple #8C52FF, blue #2F6FDF, teal #0F8F80, amber #B97A00 and rose #D6336C, each with a lighter dark-theme value. See Charts below.
- **Section treatments.** White default; `bg` canvas wash; a `purple` statement block (one per deck, with `bg` text); a `black` footer; the purple radial wash only for a hero.

## Charts

Charts use the five chart colours, in order, and nothing else (added December 2026).

- Purple (`chart-1`) goes first, on the series or the thing the chart is about. A chart with one series uses only purple.
- The other series take `chart-2` (blue), `chart-3` (teal), `chart-4` (amber) and `chart-5` (rose), in that order.
- The same thing keeps the same colour in every chart of a document.
- Use at most five colours in one chart. Put further categories together as "Other" in `border-md`.
- Label the marks or add a key: the colours differ mostly in hue, so never rely on colour alone.
- Green, orange and red stay for status only. Text on a chart stays in `ink` and `ink-2`, never in a chart colour.
- Every chart colour reaches at least 3:1 on `bg` (light) and on `card` (dark), the minimum for chart marks.

## Type

- **Sans** is the SF Pro system stack, for everything: `-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Segoe UI", "Helvetica Neue", Helvetica, Arial, sans-serif`. Slides built on the web use Inter as the stand-in.
- **Accent** is Sora Bold (Google Fonts, SIL Open Font License), the face the wordmark is drawn from. Use it only for rare display moments; never for body copy. The wordmark itself is always the outlined file, never typed.
- **App scale:** H1 32/38.4, H2 28/33.6, H3 24/31.2, H4 20/26, H5 18/25.2, body 15/22.5, small 13/19.5, caption 12/16.8.
- **Slide scale (1920 x 1080):** title 64, sub 40, body 30, small 26, eyebrow 24; figures 88 and 54. Nothing on a slide is smaller than 24px.

## Spacing, radius and layout

- Spacing is 4 / 8 / 12 / 16 / 24 / 32 / 48. Slides use padding of 90 top, 120 sides and 78 bottom.
- Radius is `sm` 6, `md` 8, `lg` 12, `xl` 16, `pill` 999. Cards, tiles and thumbnails use `radius-none`.
- Use one idea per slide or screen. Repeated slides share one layout. Backgrounds on slides are white, #FAFAFA or #F4F4F4, with purple statement blocks.
- Avoid new palettes, gradients, emoji, left-border accent cards and centred body text.

## Iconography and imagery

Icons are Lucide, 24px, 1.75 stroke. Use real product screenshots, full width, with a `border` hairline or on a dark ground. Charts and maps must fit whole; scale them down rather than crop them.

## Decks

Every TECXMATE deck uses this system and opens with the wordmark. A QR code and a live link go on the first and last slide, and speaker notes carry timings. The `niko-style` skill in the tecxcorp repo has the writing and process rules.
