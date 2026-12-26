# The films on the SkyTecx page

The sources behind `public/products/skytecx/film-*`, `screen-*` and `stage/`. Working scripts: check the paths at the
top of `comp.py` and `fin.py` first. The stock photos `comp.py` draws on are not in this repository.

1. `screen.html?s=chat|mail|social|dev&l=zh|en&c=purple|blue|mint|peach|pink`: the app at work, drawn for any moment with `setT(seconds)`.
2. `frames.js`: takes every frame of it (30 a second, 9 seconds).
3. `comp.py <scene> <language>`: puts those frames on the screen in the photo, adds the sound waves, writes `film-*`.
4. The laptop film: `screen-mail-*` is the frames of step 2 with the last half second faded into the first frame (in RGB: `format=gbrp`, or white turns grey).
5. `wall.js`, then `seq.py 1600 900 16 142 <picture numbers>` (Blender as a Python module, `pip install bpy`): the laptop that opens, 98
   pictures, and `seq142.json`, the corners of its screen (copied to `components/skytecx-stage.json`).
6. `msk.py 1600 900 16 142 <the same numbers>`: the laptop's exact outline for each picture.
7. `fin.py`: white ground, soft shadow, the large and small pictures in `stage/`.

The picture numbers are 0 to 74, then every third to 141 (PICTURES in `components/skytecx-stage.tsx`).
