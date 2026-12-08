# Prompt: Ankita Pahwa portfolio, "The world inside my bag"

Build the opening of Ankita Pahwa's portfolio (strategist, creator, producer, storyteller) as a video-driven story. A 10 s clip shows Ankita in her room, rummaging in her tote and throwing three things out of it: a yellow book, a tripod and her laptop. Each throw sets off a reveal on the page, and the last one, a laptop, opens into her portfolio.

## Opening

The site opens straight on Ankita's film (the earlier studio/assistant intro was removed on request). First visit in a session: the film plays. Return visit (`ankita:hero-seen`) or reduced motion: the visitor lands on the finished hero, and "↺ Replay" plays it again. "Skip to portfolio →" jumps to the finished hero. Sound follows the site-wide button (`src/experience/audio.ts`); if audible autoplay is refused the film plays muted and a hint offers "Sound on for the full experience".

## Stack

- Vite + React 19 + TypeScript, Tailwind CSS v4 (tokens in `@theme`, plus a `wide` custom variant for landscape screens at least 768 px wide).
- GSAP 3.15: a paused master timeline, ScrollTrigger, DrawSVG, MotionPath, `quickTo`, `useGSAP`.
- Lenis for smooth scrolling. It is skipped when the user prefers reduced motion. `smoothScrollTo()` is shared.
- three.js and @react-three/fiber: the hero particles only, lazy-loaded into their own chunk (loaded when the hero mounts).
- Motion (`motion/react`) for the desktop windows.
- Fonts: Fraunces Variable (all axes), DM Sans Variable, Caveat 500, all self-hosted.

## The story (cue times in `heroCues.ts`, measured from the clip at 24 fps)

| Act | Time | What happens |
|---|---|---|
| I | 0–2.9 s | A handwritten note, "currently looking for my next big idea…", and an arrow drawn into the bag. Question marks pop around her head. |
| II | 2.96–4.2 s | The book throw. The letters of **Ankita Pahwa** (Fraunces, wght 560, SOFT 40, opsz 144, aqua-deep so it reads on the mint wall) peel off its arc and roll into place as a masthead across the top of her room, her head in front of it. The "ı" has no dot yet. |
| III | 4.96–6.1 s | The tripod throw. A trail is drawn along its flight, sunflowers burst out in two depth layers, and a small sunflower arcs onto the "ı" as its dot (bounce, then spin on hover). |
| IV | 6.0–6.8 s | "An internet home for everything going on in my head." Lemon pills (Strategist, Creator, Producer, Storyteller) open matching apps. All of it is real HTML; the page's h1 is her name (visually the masthead). |
| V | 7.54–9.95 s | The laptop throw: a glow follows it. Once it opens (8.5 s), a live mini desktop (1280×805, the glass's 16:10) is mapped onto its blank screen with `matrix3d`, following the tracked screen corners. A note reads "my whole world is in here". |

## How it is built

- **One clock.** `useVideoTimeline` sets `timeline.totalTime(mediaTime)` on every presented frame, through `requestVideoFrameCallback` or a rAF fallback. Buffering, seeking, replay, skip, tab switching and autoplay refusal can't desync the overlays. React re-renders only when the story phase changes (`loading → intro → identity → flowers → laptop → ready`).
- **True depth.** The video is packed with its own foreground mask (macOS Vision segmentation, smoothed over time). One `<video>` feeds both the opaque base and a WebGL canvas that redraws only Ankita, her tote, the thrown book and tripod, and the laptop (Vision on the frame and on a crop around the tote, plus a difference against a median "empty room" plate outside her own reach). The name and back flowers sit between the two, so she is genuinely in front of them.
- **One coordinate system.** Everything is laid out in a 1920×1080 stage that is scaled as a whole to the video box: on wide screens the room fills the screen (cover, but never more than 1.2× a full view, so nothing important is cropped); in the stacked phone layout the whole frame shows. Paths for the three throws and the laptop's screen corners (frames 205–240) are in `heroCoordinates.ts`.
- **Wrapper chains** keep the timeline, cursor, idle float and scroll from fighting over one transform.
- **Particles** (falling petals from the tripod's flight, dust off the book, sparkles around the laptop) are pure functions of media time, so they scrub with the video. Petals avoid the cursor.

## After the story (scroll, unlocked at "ready" or skip)

The hero is a sticky 100svh scene inside a 300svh section:

1. Annotations and the identity block fade out.
2. The name breathes (wght 560 → 900, SOFT 40 → 100) and its letters spread.
3. Back flowers shrink and blur into the distance; front flowers grow past the camera.
4. The camera dives into the laptop screen while the screen straightens from its tracked perspective into a flat rectangle.
5. The view fades to the desktop wallpaper, and the next section, **Ankita Desktop**, starts there.

Scrolling during the intro skips to the finished hero first.

## Ankita Desktop (`src/sections/Desktop`)

A macOS-inspired desktop: menu bar, 12 folders (apps) from Ankita's brief, a draggable sticky note, and a dock with running indicators. Windows open, close, minimise, maximise, focus, drag by the title bar, close on Esc and return focus to the opener. They go full-screen on narrow screens. Nothing is invented: material still to come from Ankita is labelled "content from Ankita".

## Chapter 05: selected work, the project ring (`src/sections/Work`, `src/components/HeroProjectDisplay`)

Built from the project skill `.claude/skills/hero-project-display` (copied template, then adapted). After the desktop, the page scrolls into a light aqua-and-lemon room taken from Ankita's mood board, where project cards stand on a ring. Scrolling turns it with a heavy glide; cards curl and split RGB with speed, ripple on hover, and the room re-tints to the featured project's accent while its title rolls in. Clicking a card opens that project's window on the desktop.

- **Projects** (`projects.ts`): nine names and categories from Ankita's brief, each linked to its desktop app. No invented content.
- **Covers** (`public/media/work/<slug>.webp`): mood-board collages (polaroid, torn paper or full-bleed photo with a sticky note) built from the client's mood board photos. They are visual stand-ins, not real project work; swap in real case-study art when it exists. `covers.ts` keeps the canvas-drawn fallback for a project without `cover`.
- **A real arc**: each card is bent onto the ring's cylinder in the vertex shader, so the wall curves continuously instead of being flat panels at angles. Two rails (aqua-deep and lemon) with beads frame it, and the camera sits slightly above and looks down so the curve reads.
- **Room** (`scene/Room.tsx`): an animated sky dome (cream to aqua, a lemon sun, drifting clouds), a glossy aqua mirror floor, card shadows and an accent light pool under the front card. Bloom only catches the HDR accent lines (threshold above paper white).
- **Motion in 3D, not CSS**: on arrival the cards fly in from a scatter and assemble front-first while the rails draw themselves and a crane camera comes down from above; while turning, the camera banks with speed and a sheen sweeps across each card. Mood-board pieces (sticky notes, sparks, brush dabs, checklists) float in the sky behind the ring and outside its sides (`scene/Floaters.tsx`), placed by hand so none covers a card or the heading.
- **Handoff**: the desktop is sticky, so it holds still and fully on screen while the ring slides up over it; as it is covered it shrinks a little, rounds and mists over (`WorkRing.tsx`). `smoothScrollTo` measures layout position (and handles sticky elements) so scrolling back to the desktop lands exactly.
- **Performance rules** (learned the hard way): size any WebGL canvas inside a CSS-transformed parent by layout (`resize={{ offsetSize: true }}`), or it grows with the transform; no animated `filter`, `mix-blend-mode` or `backdrop-filter` on anything that moves or sits over video/3D; no endless tweens on elements that are off screen.
- **Loading**: the ring chunk loads only at `hero-ready`; the canvas renders only while near the screen.
- **Desktop motion**: wallpaper layers drift with the pointer (`data-depth`), the headline rolls in by word and the hand note writes in, and folders pop in with a stagger.
- **Reduced motion**: the ring becomes a static grid, the desktop recede and pointer parallax are off. Not checked in a browser (the test browser can't emulate the setting).
- **Nav**: "Work" in the site header now scrolls to the ring.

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
