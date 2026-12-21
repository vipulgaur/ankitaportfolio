# Prompt: Ankita Pahwa portfolio, "The world inside my bag"

Build the opening of Ankita Pahwa's portfolio (strategist, creator, producer, storyteller) as a video-driven story. A 10 s clip shows Ankita in her room, rummaging in her tote and throwing three things out of it: a yellow book, a tripod and her laptop. Each throw sets off a reveal on the page, and the last one, a laptop, opens into her portfolio.

## Opening

The site opens straight on Ankita's film (the earlier studio/assistant intro was removed on request). First visit in a session: the film plays. Return visit (`ankita:hero-seen`) or reduced motion: the visitor lands on the finished hero, and "↺ Replay" plays it again. "Skip to portfolio →" jumps to the finished hero. Sound follows the site-wide button (`src/experience/audio.ts`); if audible autoplay is refused the film plays muted and a hint offers "Sound on for the full experience".

## Stack

- Vite + React 19 + TypeScript, Tailwind CSS v4 (tokens in `@theme`, plus a `wide` custom variant for landscape screens at least 768 px wide).
- GSAP 3.15: a paused master timeline, ScrollTrigger, DrawSVG, MotionPath, `quickTo`, `useGSAP`.
- Lenis for smooth scrolling. It is skipped when the user prefers reduced motion. `smoothScrollTo()` is shared.
- three.js and @react-three/fiber: the hero particles only, lazy-loaded into their own chunk, fetched once the film is playing and the browser has a quiet moment (never on a data-saving or 2G/3G connection), so the film and the page come first.
- Motion (`motion/react`) for the desktop windows.
- Fonts: Fraunces Variable (all axes), DM Sans Variable, Caveat 500, all self-hosted.

## The story (cue times in `heroCues.ts`, measured from the clip at 24 fps)

| Act | Time | What happens |
|---|---|---|
| I | 0–2.9 s | "I make ideas happen and stories matter." types itself out beside her bag. At 1.2 s, as she starts to search, "WAIT, let me find my laptop & show you" fades in as small plain handwriting at her face. Both are real HTML; the page's h1 is her name (visually the masthead). |
| II | 2.96–4.2 s | The book throw. The letters of **Ankita Pahwa** (Fraunces, wght 560, SOFT 40, opsz 144, aqua-deep so it reads on the mint wall) peel off its arc and roll into place as a masthead across the top of her room, her head in front of it. The "ı" has no dot yet. |
| III | 4.96–6.1 s | The tripod throw. A trail is drawn along its flight, sunflowers burst out in two depth layers, and a small sunflower arcs onto the "ı" as its dot (bounce, then spin on hover). |
| IV | 6.58–7.54 s | She pulls the laptop out and lifts it. The handwritten line fades out as it leaves her hands, and stays hidden (also after a skip, or with reduced motion). |
| V | 7.54–9.95 s | The laptop throw: a glow follows it. Once it opens (8.5 s), a live mini desktop (1280×805, the glass's 16:10) is mapped onto its blank screen with `matrix3d`, following the tracked screen corners. A note reads "my whole world is in here". |

## How it is built

- **One clock.** `useVideoTimeline` sets `timeline.totalTime(mediaTime)` on every presented frame, through `requestVideoFrameCallback` or a rAF fallback. Buffering, seeking, replay, skip, tab switching and autoplay refusal can't desync the overlays. React re-renders only when the story phase changes (`loading → intro → identity → flowers → laptop → ready`).
- **True depth.** The video is packed with its own foreground mask (macOS Vision segmentation, smoothed over time). One `<video>` feeds both the opaque base and a WebGL canvas that redraws only Ankita, her tote, the thrown book and tripod, and the laptop (Vision on the frame and on a crop around the tote, plus a difference against a median "empty room" plate outside her own reach). The name and back flowers sit between the two, so she is genuinely in front of them.
- **One coordinate system.** Everything is laid out in a 1920×1080 stage that is scaled as a whole to the video box: on wide screens the room fills the screen (cover, but never more than 1.2× a full view, so nothing important is cropped); in the stacked phone layout the whole frame shows. Paths for the three throws and the laptop's screen corners (frames 205–240) are in `heroCoordinates.ts`.
- **Wrapper chains** keep the timeline, cursor, idle float and scroll from fighting over one transform.
- **Particles** (falling petals from the tripod's flight, dust off the book, sparkles around the laptop) are pure functions of media time, so they scrub with the video. Petals avoid the cursor.

## After the story (scroll, unlocked at "ready" or skip)

The hero is a sticky 100svh scene inside a 380svh section:

1. Annotations and the identity block fade out.
2. The name breathes (wght 560 → 900, SOFT 40 → 100) and its letters spread.
3. Back flowers shrink and blur into the distance; front flowers grow past the camera.
4. The camera dives into the laptop screen while the screen straightens from its tracked perspective into a flat rectangle.
5. The screen opens out until it is the whole window, and the next section, **Ankita Desktop**, takes its place with the same picture. The page rests there for 80svh of scroll and then carries on; nothing is locked.

Scrolling during the intro skips to the finished hero first.

## Ankita Desktop (`src/sections/Desktop`)

A clean desktop: menu bar, her roles as the headline, her introduction, eleven large folders and "Keep exploring". The laptop's screen in the hero is the same component. While the laptop is only a laptop, the folders are grey, don't react to the pointer, and "Hold on, we’re filling in the colours…" stands where "Keep exploring" will be; its three dots light up one by one as the zoom closes in. When the zoom has landed (not merely when the page passes a line) the colours sweep in one folder after the next, each with one small bounce, and "All set! Pick a folder ✦" shows for three seconds, or until the pointer reaches the folders, before "Keep exploring". Scrolling back, they go grey again, softly and all together, about 90px of scroll above the desktop (`LEAVING` in Hero.tsx; the screen still fills the window there, but its folders can't be clicked); between that and landing is a buffer, so a small wobble at the edge changes nothing. Both copies read one mark on the page (`data-desk-ready`, `data-desk-hello`), so they always match and swapping one for the other is never seen. Fills, not a filter, so only the icons repaint. Without the zoom (reduced motion) they are in colour from the start. A folder opens over wherever it was asked for (the desktop, the header, the shortcuts at the end of the page), in the same frame as About Ankita, and closing it leaves the visitor there. The Camera roll folder is a pile of prints to flick through (`Photos/PhotoPile.tsx`). **Playground** in the menus (`src/sections/Playground`) holds the jar of letters, which opens right there, and the tote bag, which leads to "A little detour" and unpacks itself.

## Decks (`src/sections/Projects/DeckReader.tsx`)

Every deck opens as a book in the About book's frame (one flat page at a time on phones and tall screens). A tap on the right-hand page turns it over to the left; a tap on the left-hand page turns back to the right. On a mouse the half under the pointer shows it: its outer edge darkens and an arrow comes in. Scrolling (one page per gesture), swiping, the arrows and the keys still turn it too; pinching or the buttons zoom, and a link on a page opens rather than turns. The About book and every paged sheet (the Communication & Creative Strategy folder among them) turn on a tap the same way (`useTapTurn.ts`, `TapArrows.tsx`); a tap on a cover, a link or a button is left to it. Each page is fetched and decoded once (`deckPages.ts`), the next two in the direction of reading first; a note fetches its deck's first page while it is being read.

## Contact

The message box grows with what is written in it and never scrolls on its own, so the wheel over it moves the page as smoothly as anywhere else.

## Loading

The loading screen is part of `index.html`, so it shows before any code has arrived; `main.tsx` fades it out once the site is up. The build names the site's main code, its styles and the three fonts of the first screen in the page (`vite.config.ts`), so the browser fetches them together instead of one after the other. Once the film is over or skipped, the deck and photo readers are fetched in a quiet moment, so the first one opened needn't wait.

## Selected Work, the project ring (`src/sections/Work`, `src/components/HeroProjectDisplay`)

Built from the project skill `.claude/skills/hero-project-display` (copied template, then adapted). The cards are Ankita's nine thumbnails on a real arc; scrolling turns the ring with a heavy glide, and clicking a card opens its note; the two podcasts open on Spotify in a new tab.

- **Readable cards**: the thumbnails have words on them, so the shader draws them in their true colours with no glass, pixel, glare or colour-split effects. The front card steps out and grows; a slow device gives up reflections first and never drops below 1.5x resolution.

- **Handoff**: the desktop's stage is sticky; as the ring comes up it shrinks a little and rounds (`WorkRing.tsx`).
- **Performance rules** (learned the hard way): size any WebGL canvas inside a CSS-transformed parent by layout (`resize={{ offsetSize: true }}`), or it grows with the transform; no animated `filter`, `mix-blend-mode` or `backdrop-filter` on anything that moves or sits over video/3D; no endless tweens on elements that are off screen.
- **Loading**: the ring is shown only at `hero-ready`, but its code is fetched earlier, once the page has loaded and the browser is quiet; the canvas renders only while near the screen, and rests while a note or folder is open.
- **Setting up without a hitch**: after `hero-ready` the ring still waits for the visitor to pause (`whenStill` in `src/lib/whenIdle.ts`: no scrolling, keys or taps for 0.7 s, then a quiet moment; at most 6 s), or for them to come within half a screen of it, so its setup never lands mid-dive. The setup itself comes in small pieces (`Prepare` in `HeroProjectDisplay.tsx`): the card pictures are decoded off the page's thread (`ImageBitmapLoader`, so they are stored top row first and the card shader flips them back; Safari ignores the decoder's own flip), go to the graphics card one per frame, and the shaders compile in the background (`compileAsync`); a quarter second of frames then readies the post effects. Shader error checks run only in development: on the live site they made the page wait on the graphics card for about 40 ms.

## Behind the Frames (`src/sections/Photos/BehindTheFrames.tsx`)

Loose, tilted prints in a row, one ordinary screen high: scrolling goes straight past. The arrows, dragging or a sideways swipe move the row. Reduced motion: rows that wrap.

## Shortcuts (`src/sections/Closing`)

The end of the page: quick links, every folder, ways to get in touch. Lists fold away on small screens and stand open on wide ones.

## Layouts

- **Landscape, at least 768 px wide:** the full-bleed stage, with identity copy in the frame's empty lower right.
- **Portrait or narrow:** a stacked composition: the full, uncropped frame, with the identity copy below it, and the small video.

## Accessibility and fallbacks

- "Skip intro", "Replay" and "Play intro" controls.
- Reduced motion: the finished composition, with no autoplay, no scroll motion and no particles.
- No WebGL: a static cut-out for the foreground. Video error or autoplay refused: the finished frame.
- All controls are keyboard-reachable with visible focus. The laptop screen is a labelled button.

## Performance

- Two video sizes chosen with `<source media>`.
- The foreground canvas backing store is capped at 1920 px.
- R3F DPR is capped at 1.5 (1 on low-power devices), with fewer petals on low power, and it renders only while the hero is visible.
- Three.js loads lazily.
- Every timeline, listener and observer is cleaned up on unmount.

See `docs/ASSETS.md` for the asset inventory and what still needs licensing or content.

## The site as a film (`src/experience/film.ts`, `src/experience/FilmControls.tsx`)

- **Play** (beside the sound button) plays the site on its own like a film: the dive into the laptop, a hold on the desktop, the ring sliding up and assembling, then the ring turning one project at a time with a rest on each. The shot list is built from the live layout each time, from wherever the visitor is. It waits for Ankita's hero film to finish rather than cutting it short. Any wheel, touch, key or click hands control straight back.
- **Timeline**: a slim playhead along the bottom edge follows the scroll (on GSAP's ticker, no React renders). Click or drag it to scrub the page like a video; on hover (and while playing) chapter chips jump to Hello / Desktop / Work. Play is hidden under reduced motion.
- **Glide**: Lenis is tuned heavier (`lerp 0.07`) so every scroll travels and settles like a camera move.
- On portrait phones the laptop dive stops at 7x zoom and the wallpaper veil comes in earlier (repainting the DOM at ~12x could flash blank).

## Chapter 06: what's in Ankita's bag? (`src/sections/Bag`)

An interactive 3D story right after the project ring.

1. **Curiosity.** As the section scrolls in, a puffy lemon speech bubble ("Wanna know more about Ankita?") swells in elastically, floats, leans toward the cursor and wobbles on hover. Handwritten doodles say "psst… click me!".
2. **The drop.** Click: the bubble pops into confetti and her denim tote falls in from above under Rapier physics, bounces, squashes and ripples, then settles. The camera leans in, the tote turns to face you and its mouth opens.
3. **Emergence.** Ten objects fly out one after another along curved 3D paths (GSAP tweening Catmull-Rom curves), spinning into an orbit around the bag.
4. **Discovery.** Hover lifts and spins an object (lemon halo, name label). Click, or its chip, brings it to the camera while the rest recede, and a panel (Motion) shows that side of her. Drag sideways to turn the whole composition; page scrolling is never captured. "Pack my bag again" flies everything home and closes the tote; "Unpack it again" reopens it.

**What controls what:** Rapier moves only the tote's rigid body. GSAP moves only child groups and the objects. Per-frame code handles hover, drag and tilt. No object has two masters.

**Panel content:** every panel line comes from her brief (`bagItems.ts`). Lines still waiting for her words or photos say "content from Ankita", as on the desktop. Photos are the project covers already on the site.

**Fallbacks and access:**
- Reduced motion: one tap shows everything in place, with no flight or float.
- No WebGL: a plain button and the chips still open every panel.
- Keyboard: a hidden button pops the bubble, the chips select objects, and Escape puts an object back and returns focus to its chip.

**Performance:** the scene loads a screen early and renders only while visible. Shaders are warmed before the first pop. DPR is capped and adaptive.

**Her real things:** each object (the tote too) switches to a cut-out of Ankita's own photo as soon as one is added: drop it in `photos/bag/` and run `npm run bag:photos`. A photo tote drops and bounces like the built one, but its mouth doesn't open.

The film's last scene glides down to the bubble; its timeline chip is still "Bag".
