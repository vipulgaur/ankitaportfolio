# Motion spec: what the reference recording shows

Source: a 9.7 s, 120 fps screen recording of a dark portfolio "Work" view
(4096×2328). This file is the frame-by-frame breakdown the template was built
from. Read it when tuning the feel, or when a request mentions a detail that
the template does not do yet.

## Contents
1. Layout and camera
2. Card surface
3. Scroll motion
4. Hover
5. Featured project: color and title
6. Room
7. Timeline of the recording

## 1. Layout and camera
- About 20–24 portrait cards (~4:5) stand on a **ring seen from outside**: the
  ring's centre is behind the front card and every card faces outward.
- About 9 cards are visible at once: one centred, four on each side.
- Side cards **shrink, turn edge-on and rise toward the horizon**. The card bases
  form a smile-shaped arc and the tops a frown-shaped arc. This is what makes
  it read as a curved wall, not a flat strip.
- The camera sits a little above card centre, looking slightly down, so the
  floor and its reflections are visible under the ring.

## 2. Card surface
- Rounded corners (radius ≈ 6% of card width).
- **Neon rim**: a thin, bright, bloomed outline in the current accent color, plus
  an accent tint bleeding in from the edges.
- **Fluted glass**: vertical ribs (≈40–50 across a card) refract the image
  sideways and shade it in stripes. They are strongest on side cards and almost
  gone on the centred or hovered card.
- **Distance pixelation**: cards three or more slots from centre break into
  big mosaic blocks with RGB fringing. Far cards read as glitchy colour fields.
- Non-focused cards are dimmed to roughly 40%.

## 3. Scroll motion
- Wheel or scroll rotates the ring sideways. Direction: scrolling down moves
  cards right-to-left.
- The motion is **heavy and inertial**: the ring keeps gliding for ~0.5–0.8 s
  after input stops and settles without bounce. Two layers of smoothing produce
  this: Lenis on the scroll, plus a damped rotation in the render loop.
- While moving fast, cards **curl like pages** away from the direction of travel,
  and the RGB split grows. Both ease back to flat as the ring slows.
- There is no snapping: the ring rests wherever scrolling stops.

## 4. Hover
- The hovered card **ripples like liquid glass**: an S-shaped wave travels up its
  sides, the surface bulges slightly toward the viewer, and strong chromatic
  aberration splits the image. The ribs clear.
- In the reference the hovered card also shows glitchy terminal-style text and
  a small cursor dot. These are optional extras, not in the template.
- The hovered card becomes the **featured project**, overriding the centred one.

## 5. Featured project: color and title
- Each project has its own accent. When it becomes featured, **the whole scene
  eases to that accent** over about 0.5 s: every card rim, the floor ring, the
  beam and the reflections. Seen in the recording: violet, then electric blue,
  then teal, then magenta.
- Bottom-left: a large, light **serif title** preceded by "↳". It rolls up letter
  by letter through a mask (stagger ≈ 20 ms, expo-out, ≈ 0.9 s).
- Under it, a tiny **uppercase mono subtitle** that scrambles into place.
- The title only changes when the featured project changes. Scrolling across
  several cards quickly lets each title start, then get replaced.

## 6. Room
- Near-black background (#030306) with a slight blue-violet cast.
- A **mirror floor** with soft, blurred reflections of the cards.
- A thin **glowing ring** on the floor tracing the card bases, in the accent color.
- Faint **ceiling lines** converging to a vanishing point behind the ring, which
  sell depth.
- A soft vertical **light beam** from the top centre.
- Overall bloom, light vignette and faint film grain.

## 7. Timeline of the recording
| Time | What happens |
|---|---|
| 0.0–2.5 s | Scrolling down; the ring rotates right-to-left; violet accent |
| 2.5–3.0 s | Quick reverse scroll; cards curl the other way |
| 3.0–6.0 s | Pointer sweeps across cards; liquid hover; titles "TK KTL", "Safe Haven", "Gamemarket"; accent shifts to blue, then teal |
| 6.0–8.0 s | Scrolling again; back to violet |
| 8.0–9.7 s | Hover rests on one card ("Ksh Design"); accent moves to magenta |
