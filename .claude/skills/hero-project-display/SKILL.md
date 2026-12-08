---
name: hero-project-display
description: Build the "Hero-Project-Display" — a pinned, scroll-driven 3D ring of glowing project cards (React Three Fiber + GSAP ScrollTrigger + Lenis) where scrolling rotates the curved wall of cards with heavy inertial smoothness, cards curl with scroll speed, hovering makes a card ripple like liquid glass, and the whole scene re-tints to the featured project's accent while its title rolls in. Use this whenever the user asks for the Hero-Project-Display, a 3D project carousel or ring, a curved card wall, a scroll-driven project showcase or hero, "cards moving on scroll", a work/projects hero with 3D motion, or wants to change, tune, restyle or debug that hero — even if they don't name it.
---

# Hero-Project-Display

A pinned hero section: project cards stand on a ring seen from outside, so the
wall curves away on both sides. Scrolling turns the ring; the motion is
deliberately heavy and glides to a stop. It's built from a working, tested
template, so **copy the template, don't rewrite it**, then adapt content and
tuning. The motion is the product here, and the template already encodes the
fiddly parts (two-layer smoothing, shader effects, accent blending, title
re-keying).

For the frame-by-frame breakdown of the reference recording, read
`references/motion-spec.md` when tuning the feel or when the user asks for a
detail the template lacks.

## What it uses (all already installed in this project)

| Piece | Library | Role |
|---|---|---|
| 3D scene | `three`, `@react-three/fiber` | Ring, cards, camera |
| Helpers | `@react-three/drei` | `useTexture`, `MeshReflectorMaterial`, `Line`, `PerformanceMonitor` |
| Glow and finish | `@react-three/postprocessing` | Bloom on HDR rims, vignette, grain |
| Damping | `maath` | Frame-rate-independent easing for rotation, velocity and camera |
| Scroll | `lenis` + `gsap/ScrollTrigger` | Smooth wheel, and progress 0..1 of the pinned section |
| Title | `gsap/SplitText`, `gsap/ScrambleTextPlugin`, `@gsap/react` | Masked letter roll and mono scramble |
| Styling | Tailwind v4 | Overlay and fallback |

Spline and Sketchfab are not needed here. If the user wants a 3D object in the
room (say, floating in front of the ring), add it as a GLB inside `Scene.tsx`,
not as a separate canvas.

## Build steps

1. **Copy the template** into the app (default `src/components/HeroProjectDisplay/`):
   ```bash
   cp -R .claude/skills/hero-project-display/assets/template src/components/HeroProjectDisplay
   ```
2. **Smooth scroll once at the root.** If the app has no Lenis yet, call
   `useSmoothScroll()` in the root component. If Lenis already exists, don't add a
   second instance; make sure the existing one calls `ScrollTrigger.update` on
   scroll and is driven by `gsap.ticker`. Two Lenis instances, or Lenis on its own
   rAF, cause the stutter that kills this effect.
3. **Project data.** Build a `HeroProject[]` (`title`, `subtitle`, `image`,
   `accent`, optional `href`). Images go in `public/` (e.g.
   `public/projects/<slug>.webp`), portrait ~4:5, about 1000 px tall. The shader
   cover-fits any aspect. Pick accents that are saturated and bright, because
   they become neon; muddy or dark accents make the rims vanish. Use the user's
   real projects and never invent client names. If content isn't provided yet,
   ask for it, or use clearly labelled placeholders.
4. **Render** `<HeroProjectDisplay projects={projects} />` as the first section.
5. **Fonts.** The title uses `font-serif` and the subtitle `font-mono`. Map these to
   the site's display serif and mono through Tailwind theme variables, rather
   than editing the component.
6. **Check it in the browser** (see "Verify"), then tune.

## Tuning

All of these are `config` props, or a one-line change. Change them in small steps and look after each.

| Want | Change |
|---|---|
| Heavier, floatier glide | `smoothing` up (0.35, then 0.5). Lenis `lerp` down (0.085, then 0.06) |
| Snappier | `smoothing` 0.2, Lenis `lerp` 0.12 |
| Longer hero / slower turn | `scrollLength` up (vh pinned), or `scrollTurns` down |
| More cards visible | `slots` up (ring grows), or `fov` up a little |
| Stronger curve | `cameraDistance` down (0.85, then 0.7) |
| Bigger cards | `cardSize` (keep about 4:5) |
| Less glow | Bloom `intensity` in `Scene.tsx`, or the rim multipliers in `cardMaterial.ts` |
| Calmer hover | Wave amplitude `0.06` in the vertex shader, CA `0.018` in the fragment shader |
| Light theme | Background, fog and floor colors in `Scene.tsx` and `Room.tsx`. Additive glow reads weakly on light backgrounds, so lean on rims and shadows instead |

The camera and lens settings switch automatically on portrait screens (the
camera steps back and the lens widens).

## How it works (read before changing behaviour)

- **Pinning is CSS `position: sticky`**, not a GSAP pin. The section is
  `100vh + scrollLength` tall. ScrollTrigger only writes `progress` into
  `heroStore`. Sticky with Lenis avoids pin-spacer jumps.
- **No React state per frame.** `heroStore` is a plain mutable object read in
  `useFrame`. Only the featured-project change notifies React, for the title.
  Keep it that way: a `useState` driven by scroll would re-render 60 times a second.
- **Two-layer smoothing.** Lenis smooths the scroll; `Ring.tsx` then damps the
  ring's rotation toward the scroll target. Velocity is the damped difference of
  rotation per frame, normalised to roughly -1..1, and drives the page-curl and the RGB split.
- **Shader uniforms per card**, set in one loop in `Ring.tsx`:
  `uActive` (nearness to centre), `uPixel` (far-card mosaic), `uHover`,
  `uVelocity`, `uOpacity` (fades cards turning edge-on). All materials share one
  `THREE.Color` accent instance, so a single `lerp` re-tints the whole scene.
- **Bloom only catches HDR values.** `luminanceThreshold = 1`, and anything meant
  to glow (rims, floor ring) is pushed above 1.0 with `toneMapped: false`. The
  image itself stays below 1, so it never blooms.
- **Title re-keying.** The title block has `key={active}`. Without it, SplitText's
  revert writes the previous title's letters back over React's new text, and
  the title gets stuck on the first project. (This bug was hit and fixed while testing.)

## Accessibility and fallbacks (keep these)

- `prefers-reduced-motion` or no WebGL2 → `HeroFallback`, a static grid with the
  same content. Lenis is also skipped under reduced motion.
- Visually hidden real links (`sr-only` list) give keyboard and screen-reader
  users the projects. The title overlay is `aria-live="polite"`.
- `PerformanceMonitor` drops to DPR 1, no reflections and softer bloom on weak
  GPUs.

## Verify

Run the dev server and check in the browser at desktop size (about 1440×900) and on mobile:
1. On load: centre card big and bright, side cards shrinking and pixelating,
   rims glowing, mirror floor and floor ring visible.
2. Send real wheel input. The browser tool's scroll jumps natively and bypasses
   Lenis, so use JS instead:
   `for (let i=0;i<10;i++){ window.dispatchEvent(new WheelEvent('wheel',{deltaY:120})); await new Promise(r=>setTimeout(r,40)) }`.
   Mid-scroll, the cards should curl. After the wheel stops, the ring should glide for about half a second.
3. Title, subtitle and accent all change to the same project.
4. Hovering a card makes it ripple, makes it featured, and shows a pointer cursor if it has `href`.
5. The console has no errors. After the hero, the page scrolls on normally.
6. With reduced motion emulated, the fallback grid shows.

## Known limits and extensions

- Images only. For video cards, add a `video` field and build a
  `THREE.VideoTexture` from a muted, looping, `playsInline` video element in
  `Ring.tsx`. Keep clips short and compressed (ffmpeg, H.264 or VP9, under 2 MB).
- The reference's glitchy terminal text on hover isn't included. Add it as a
  DOM overlay that follows the pointer, not inside the shader.
- No drag-to-rotate. If the user wants it, add a pointer-drag offset to the
  rotation target in `Ring.tsx`. It must add to the scroll target, not replace it.
