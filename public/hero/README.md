# Hero pictures

The TecxMap scene in the home page hero (components/hero-bg/tecxmap.tsx) is a simple version of the Atlas's 3D
front-page hero: Taiwan's main island as columns, one per 5 km block, as tall as the square root of the businesses
registered there (財政部稅籍登記). The paths are generated from bizmap `dist/overview.json`:

- keep cells with x >= 6200 (the main island; Kinmen, Matsu and Penghu lie west of it)
- bin into 160-unit blocks (5 km; one cell is 16 units, 500 m)
- x scale 12 per block, y scale 0.85 × 12 (a gentle tilt), height = sqrt(count) × 0.45, at least 3
- sort north to south, cut into 12 bands, and group each band's columns into 5 shades by height
- under the columns, the land: the Atlas's main-island outline rasterised onto the same 5 km grid, drawn as one
  dark path of row runs (#1c1538), so the mountains, where almost nobody registers a business, still read as land

Regenerate when the Atlas's counts change, and keep the output under about 20 KB.
