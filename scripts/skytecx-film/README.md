# The scenes on the SkyTecx page

The app at work is drawn live in the browser by `components/skytecx-demo.ts`, on the laptop (`skytecx-laptop.ts`,
`skytecx-stage.tsx`) and behind the photos (`skytecx-film.tsx`). There are no films.

`photo.py` makes the photos, `public/products/skytecx/scene-*.webp`: it cuts the hole where the screen shows through and
takes the computer maker's name off. The corners of the screens are in both `photo.py` and `skytecx-demo.ts`; change them
together. The stock photos are not in this repository; check the paths at the top first.

`laptop-*.webp` is a picture of the laptop for browsers without 3D.
