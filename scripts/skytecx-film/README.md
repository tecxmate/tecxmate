# The films on the SkyTecx page

The sources behind `public/products/skytecx/film-*` and `screen-*`. Working scripts: check the paths at the
top of `comp.py` first. The stock photos `comp.py` draws on are not in this repository.

1. `screen.html?s=chat|mail|social|dev&l=zh|en&c=purple|blue|mint|peach|pink`: the app at work, drawn for any moment with `setT(seconds)`.
2. `frames.js`: takes every frame of it (30 a second, 9 seconds).
3. `comp.py <scene> <language>`: puts those frames on the screen in the photo, adds the sound waves, writes `film-*`.
4. The laptop film: `screen-mail-*` is the frames of step 2 with the last half second faded into the first frame (in RGB: `format=gbrp`, or white turns grey).

`screen-mail-*-small.mp4` is the same film at 960 by 600, for phones. The laptop itself is drawn live by
`components/skytecx-laptop.ts`; `laptop-*.webp` is a picture of it for browsers without 3D.
