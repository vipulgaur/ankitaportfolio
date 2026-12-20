# Asset inventory and licensing

Everything the hero and Ankita Desktop ship with, where it came from, and what still has to be settled before launch.

## Hero video

| File | What it is | Used by |
|---|---|---|
| `public/media/ankita-hero-intro.mp4` | The supplied 10 s AI-generated clip (`Woman_searching_tote_bag_studio_c62aa852_1080p.mp4`: 1920×1080, 24 fps, with audio). Kept as the master; not loaded by the page. | — |
| `public/media/ankita-hero-packed.mp4` | Derived. Colour frame (1920×1080) on top, foreground mask (960×540) below it, in one H.264 stream (4.8 MB, GOP 24, faststart), with the clip's audio loudness-normalised to −18 LUFS. | `VideoStage.tsx`, screens wider than 900 px |
| `public/media/ankita-hero-packed-sm.mp4` | Derived. The same packing at half size (960×810, 1.3 MB). | `VideoStage.tsx`, screens up to 900 px |
| `public/media/ankita-hero-poster.webp` | Derived. Frame 1, shown while the video loads. | `VideoStage.tsx` |
| `public/media/ankita-hero-final.webp` | Derived. Frame 240, the finished composition (reduced motion, video failure). | `VideoStage.tsx` |
| `public/media/ankita-hero-final-fg.webp` | Derived. Frame 240 cut out with alpha (the foreground layer without WebGL). | `VideoStage.tsx` |

- **Licence: to confirm.** The clip was generated with a video service. Check that service's terms for commercial use on a personal portfolio, and keep a record of the plan it was made on.
- **Watermark.** The service's sparkle mark at the lower right (about 1735, 905 in stage px) is left untouched and uncovered. Overlays are kept clear of it.
- **Masks** were made locally with macOS Vision (`VNGenerateForegroundInstanceMaskRequest`, on the whole frame and on a crop around the tote), plus a difference against the per-pixel median of all frames (the empty room) for the thrown tripod and the laptop, kept outside her own reach so her motion leaves no ghosts. Smoothed, then packed with ffmpeg. No third-party model or service.

## Flowers

| File | Source | Status |
|---|---|---|
| `src/assets/flowers/sunflower.webp` | Sunflower image from prathamfolio.com (`2-scaled.png`), downloaded on request as a reference. | **Stand-in only. Must be replaced before launch** with a licensed or own photograph of a sunflower on a transparent background, at the same file path. |

## Removed: the studio film

The assistant intro (Chapter 00) and all of its media (`studio-intro*.mp4`, `studio-intro-poster*.webp`, `studio-intro-door.webp`) were removed on request; the site opens on the hero film.

## Motion skills (`.claude/skills`, MIT, from iart-ai on GitHub)

Downloaded on request and read before installing: the `web-animation-skills`, `webgl-animation-skills`, `motion-design-skills` and `kinetic-typography-skills` packs (22 skills, each with its LICENSE). Guidance for Claude Code only; nothing from them ships with the site.

## About Ankita's pictures (`public/media/about`)

- `01.webp` to `06.webp`: Ankita's own photos, supplied by Ankita, cut out with macOS Vision (the same "lift subject" as Photos) and set on backgrounds drawn in code with the site's doodles. Nothing about Ankita in them is changed or generated. They replace the AI-generated mood board pictures, which showed someone else and were removed from the site.
- `ankita-sticker.webp`: the sticker in "A little detour", also one of Ankita's own photos.

## Selected Work covers (`public/media/work`)

- The nine thumbnails supplied by Ankita, cut to the edge of the card drawn on each (the empty mint margin around it is left off). Nothing on them is changed.

## Logo (`src/components/Logo.tsx`)

- Ankita's own logo, supplied as a picture and redrawn as outlines so it is sharp at any size. Used on the loading screen, in the header, in the desktop's menu bar, at the end of the page and, in a square, as the browser icon (`public/favicon.svg`).

## Portfolio files supplied by Ankita (`public/media/decks`, `camera-roll`, `reels`, `resume`)

- `decks/<id>/NN.webp` and `decks/<id>/<id>.pdf`: every page of the eleven supplied decks, in order. Editing links and a private mailbox link found inside two of the PDFs were taken out; nothing on the pages was changed.
- `camera-roll`, `reels`, `resume`: the supplied photos, reels and resume, resized for the web where needed.
- Written content lives in `src/content`; `npm run check:content` checks that every file it names exists.

## Libraries added on request

- `@sketchfab/viewer-api` 1.12.1 (ISC): installed but no longer used. Chapter 06 replaced the three Sketchfab embeds (and their CC BY credits) with its own scene. Sketchfab *downloads* need a signed-in account, so none were downloaded; every 3D object in the bag (tote, makeup kit, podcast mic, can, iPad and pencil, books, headphones, camera, sunflower, notebook, perfume) is modelled in code in `src/sections/Bag/models`, with canvas-painted textures (`src/sections/Bag/textures.ts`). Nothing to license or credit; no brand marks (the can is plain silver with a red ribbon). To swap in a downloaded GLB later, replace one entry in `MODELS` (`models/objects.tsx`); `<Fit>` sizes it to match.
- `@react-three/rapier` 2.2 (MIT): the tote's drop, bounce and settle in chapter 06, in its own lazy chunk (`BagPhysics.tsx`, ~850 KB gzipped with its WebAssembly) so the speech bubble never waits for it.
- GSAP, three.js, `@splinetool/react-spline` + `@splinetool/runtime` and Motion were already installed at their latest versions. Spline is unused until there is a Spline scene of her own.

## Fonts (all self-hosted through Fontsource, SIL Open Font License 1.1)

- Fraunces Variable (full axes: wght, SOFT, opsz, WONK): the name and headings.
- DM Sans Variable: body and UI.
- Caveat 500: handwritten notes.

## Libraries (all MIT unless noted)

React 19, Vite, TypeScript, Tailwind CSS v4, GSAP 3.15 with ScrollTrigger, DrawSVG, MotionPath and `@gsap/react` (GSAP's standard "no charge" licence), Lenis, Motion (`motion/react`), three.js, @react-three/fiber.

## No longer used (safe to delete once confirmed)

- `public/media/ankita-hero-intro.mp4`: the original hero clip, kept as the audio source for the packed videos.
- npm package `@react-three/rapier`: no longer imported anywhere in `src`. It is still installed. (`@react-three/drei`, `@react-three/postprocessing` and `postprocessing` are used again by the project ring.)

- `src/assets/hero/ankita-toon.webp`: an earlier cartoon portrait made with the AnimeGANv2 `face_paint_512_v2` weights. Those weights are for **non-commercial use only**, so don't bring it back for a public site.
- `src/assets/hero/ankita-bag.png`: an earlier cut-out.
- `public/models/`: empty folder (the AnimeGAN weights stayed outside the project).

## Content still needed from Ankita

Everything marked `needsInput` in `src/sections/Desktop/desktopApps.ts` shows on the site as "content from Ankita". Nothing there was invented. Also needed:

- Contact details in `PROFILE`: email, LinkedIn, Instagram, résumé URL. The contact form stays disabled until the email is set.
- Case studies, links, cover art and copy for each project named in her brief. The project ring (`src/sections/Work/projects.ts`) shows the thumbnails she supplied.
- **Ankita's own photos for the bag (chapter 06).** Put them in `photos/bag/` (named `tote`, `makeup`, `mic`, `coke`, `ipad`, `books`, `headphones`, `camera`, `sunflower`, `notebook`, `perfume`) and run `npm run bag:photos`. `scripts/bag-cutout.swift` lifts each subject out of its background with macOS Vision and adds a cream sticker edge. Sharp then saves a ≤1024 px WebP with transparency in `public/media/bag/`, and `src/sections/Bag/bagPhotos.json` records which objects have one. In the scene each photo becomes a thick die-cut cut-out (`models/PhotoCutout.tsx`); objects without a photo keep their built model. Sketchfab was skipped at the user's request, so no third-party models are used.
