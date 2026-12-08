// The sunflowers, in video-stage pixels (1920x1080, see heroCoordinates.ts).
//
// Each flower is launched from the tripod's real flight path at `launch`
// seconds (so the burst visibly comes out of the throw), then flies to its
// resting place around Ankita. "back" flowers live in the rear layer, which
// the video's foreground cut-out covers, so they sit behind her; "front"
// flowers are drawn over her.
//
// sunflower.webp: the sunflower used on prathamfolio.com, used at the client's
// request as a stand-in. It must be replaced or licensed before launch.
import sunflower from '../../assets/flowers/sunflower.webp'

export { sunflower }

export type Flower = {
  id: string
  /** Resting centre and diameter, stage px. */
  x: number
  y: number
  size: number
  /** Resting angle, degrees. */
  turn: number
  layer: 'back' | 'front'
  /** Cursor parallax strength: front flowers feel closer, so move more. */
  depth: number
  /** Media time it leaves the tripod's path. */
  launch: number
  /** Scroll into the laptop: drift (stage px) and end scale. */
  scroll: { x: number; y: number; scale: number }
}

export const FLOWERS: Flower[] = [
  // behind her back, against the desk
  { id: 'shoulder', x: 112, y: 430, size: 175, turn: 12, layer: 'back', depth: 0.5, launch: 5.04, scroll: { x: -140, y: -40, scale: 0.55 } },
  // between her and where the laptop lands
  { id: 'back', x: 835, y: 468, size: 125, turn: -24, layer: 'back', depth: 0.45, launch: 5.1, scroll: { x: 40, y: -90, scale: 0.5 } },
  // the right-hand wall, down the tripod's fall
  { id: 'apex', x: 1800, y: 128, size: 150, turn: 30, layer: 'back', depth: 0.6, launch: 5.25, scroll: { x: 160, y: -140, scale: 0.5 } },
  { id: 'upper-right', x: 1768, y: 380, size: 190, turn: -40, layer: 'back', depth: 0.55, launch: 5.36, scroll: { x: 240, y: -60, scale: 0.55 } },
  { id: 'right', x: 1856, y: 590, size: 110, turn: 70, layer: 'back', depth: 0.5, launch: 5.46, scroll: { x: 200, y: 120, scale: 0.5 } },
  // foreground, on the floor by her boots
  { id: 'bag', x: 84, y: 922, size: 215, turn: 20, layer: 'front', depth: 1.3, launch: 5.16, scroll: { x: -520, y: 260, scale: 2.4 } },
  // on the floor beside the tote
  { id: 'boots', x: 842, y: 1012, size: 140, turn: -50, layer: 'front', depth: 1.2, launch: 5.2, scroll: { x: 120, y: 420, scale: 2.2 } },
  // peeking out of the tote
  { id: 'tote', x: 748, y: 712, size: 84, turn: 0, layer: 'front', depth: 0.8, launch: 5.3, scroll: { x: -300, y: 300, scale: 2 } },
]

/** Where the dot of the "ı" sunflower leaves the tripod's path. */
export const DOT_LAUNCH = 5.25
