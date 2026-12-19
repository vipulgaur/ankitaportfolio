// The hero's shared coordinate system: a virtual 1920x1080 stage that is the
// video frame itself. Everything that has to stay glued to the video (name,
// flowers, doodles, particles, the laptop screen) is positioned in these
// pixels, inside one layer that is scaled as a whole to the rendered video
// box, so alignment holds at every viewport size and orientation.
//
// All points below were measured on the source frames.

export const STAGE_W = 1920
export const STAGE_H = 1080

export type Point = { x: number; y: number }
export type TimedPoint = Point & { t: number }
export type ScreenQuad = { topLeft: Point; topRight: Point; bottomRight: Point; bottomLeft: Point }

/** Yellow book: up out of the tote, over her head, falling out at the left edge. */
export const BOOK_PATH: TimedPoint[] = [
  { t: 2.875, x: 509, y: 505 },
  { t: 3.0, x: 438, y: 385 },
  { t: 3.083, x: 371, y: 286 },
  { t: 3.167, x: 300, y: 224 },
  { t: 3.25, x: 235, y: 201 },
  { t: 3.333, x: 170, y: 233 },
  { t: 3.417, x: 101, y: 332 },
  { t: 3.5, x: 63, y: 441 },
  { t: 3.583, x: 21, y: 674 },
]

/** Black tripod: from her hand, over the upper middle, out the bottom right. */
export const TRIPOD_PATH: TimedPoint[] = [
  { t: 4.958, x: 738, y: 500 },
  { t: 5.0, x: 798, y: 454 },
  { t: 5.083, x: 921, y: 375 },
  { t: 5.167, x: 1040, y: 320 },
  { t: 5.25, x: 1179, y: 282 },
  { t: 5.333, x: 1314, y: 298 },
  { t: 5.417, x: 1458, y: 358 },
  { t: 5.5, x: 1610, y: 450 },
  { t: 5.583, x: 1739, y: 598 },
  { t: 5.667, x: 1813, y: 796 },
  { t: 5.75, x: 1838, y: 1000 },
]

/** Laptop centre while it flies (closed), then the open screen's centre. */
export const LAPTOP_PATH: TimedPoint[] = [
  { t: 7.54, x: 800, y: 475 },
  { t: 7.62, x: 860, y: 482 },
  { t: 7.79, x: 1061, y: 491 },
  { t: 7.88, x: 1130, y: 531 },
  { t: 7.96, x: 1151, y: 550 },
  { t: 8.12, x: 1175, y: 595 },
  { t: 8.29, x: 1235, y: 593 },
  { t: 8.46, x: 1259, y: 543 },
  { t: 8.62, x: 1285, y: 482 },
  { t: 8.83, x: 1294, y: 466 },
  { t: 9.95, x: 1303, y: 467 },
]

/** Where her hands are in the tote while she searches (Act I). */
export const BAG_MOUTH: Point = { x: 640, y: 720 }

/**
 * The open laptop screen (the blank cream glass), tracked per frame from frame
 * 205 (8.5 s, lid opening) to the last frame, smoothed over 3 frames:
 * [frame, tlx, tly, trx, try, brx, bry, blx, bly].
 */
const SCREEN_TRACK: number[][] = [
  [205, 954, 402, 1494, 376, 1525, 608, 1029, 611],
  [206, 970, 367, 1500, 342, 1528, 610, 1034, 609],
  [207, 981, 347, 1504, 321, 1530, 612, 1036, 608],
  [208, 991, 335, 1509, 311, 1531, 613, 1038, 608],
  [209, 1001, 327, 1513, 304, 1532, 615, 1039, 608],
  [210, 1011, 322, 1518, 299, 1532, 616, 1040, 608],
  [211, 1021, 319, 1522, 295, 1533, 618, 1042, 608],
  [212, 1030, 317, 1527, 293, 1533, 619, 1043, 608],
  [213, 1039, 316, 1532, 294, 1534, 621, 1045, 609],
  [214, 1047, 317, 1536, 296, 1534, 622, 1046, 610],
  [215, 1053, 319, 1539, 298, 1535, 624, 1047, 610],
  [216, 1059, 321, 1541, 301, 1535, 625, 1048, 611],
  [217, 1063, 323, 1544, 303, 1535, 627, 1049, 612],
  [218, 1067, 325, 1545, 306, 1536, 628, 1049, 612],
  [219, 1070, 326, 1547, 308, 1536, 629, 1050, 613],
  [220, 1072, 328, 1549, 310, 1536, 630, 1050, 614],
  [221, 1073, 329, 1551, 311, 1536, 631, 1050, 614],
  [222, 1074, 329, 1551, 312, 1536, 632, 1050, 614],
  [223, 1074, 329, 1551, 313, 1536, 632, 1050, 614],
  [224, 1074, 330, 1551, 313, 1536, 633, 1051, 614],
  [225, 1073, 330, 1551, 313, 1536, 633, 1051, 615],
  [226, 1073, 330, 1551, 313, 1536, 633, 1051, 615],
  [227, 1073, 330, 1552, 313, 1536, 633, 1051, 614],
  [228, 1073, 330, 1551, 313, 1536, 633, 1050, 614],
  [229, 1073, 330, 1550, 313, 1536, 633, 1050, 614],
  [230, 1073, 330, 1551, 313, 1536, 633, 1050, 614],
  [231, 1073, 329, 1551, 313, 1536, 632, 1050, 614],
  [232, 1073, 329, 1551, 313, 1536, 631, 1050, 613],
  [233, 1073, 328, 1551, 312, 1536, 630, 1050, 613],
  [234, 1073, 328, 1551, 312, 1536, 630, 1050, 612],
  [235, 1073, 327, 1551, 311, 1536, 630, 1050, 612],
  [236, 1073, 327, 1551, 310, 1536, 629, 1050, 612],
  [237, 1074, 326, 1551, 310, 1536, 629, 1050, 611],
  [238, 1074, 325, 1552, 310, 1536, 628, 1050, 610],
  [239, 1074, 325, 1552, 309, 1536, 627, 1050, 610],
  [240, 1073, 324, 1552, 308, 1536, 626, 1050, 610],
]

const lerp = (a: number, b: number, k: number) => a + (b - a) * k

/** Interpolated point on a timed path (clamped at both ends). */
export function pathAt(path: TimedPoint[], t: number): Point {
  if (t <= path[0].t) return { x: path[0].x, y: path[0].y }
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1]
    const b = path[i]
    if (t <= b.t) {
      const k = (t - a.t) / (b.t - a.t)
      return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) }
    }
  }
  const last = path[path.length - 1]
  return { x: last.x, y: last.y }
}

/** The laptop screen at media time t (frame-accurate, interpolated between frames). */
export function screenQuadAt(t: number): ScreenQuad {
  const f = t * 24 + 1
  const first = SCREEN_TRACK[0][0]
  const i = Math.max(0, Math.min(SCREEN_TRACK.length - 1, f - first))
  const i0 = Math.floor(i)
  const i1 = Math.min(SCREEN_TRACK.length - 1, i0 + 1)
  const k = i - i0
  const r = SCREEN_TRACK[i0].map((v, j) => lerp(v, SCREEN_TRACK[i1][j], k))
  return {
    topLeft: { x: r[1], y: r[2] },
    topRight: { x: r[3], y: r[4] },
    bottomRight: { x: r[5], y: r[6] },
    bottomLeft: { x: r[7], y: r[8] },
  }
}

export const FINAL_SCREEN = screenQuadAt(10)

/** Centre of a quad. */
export const quadCenter = (q: ScreenQuad): Point => ({
  x: (q.topLeft.x + q.topRight.x + q.bottomRight.x + q.bottomLeft.x) / 4,
  y: (q.topLeft.y + q.topRight.y + q.bottomRight.y + q.bottomLeft.y) / 4,
})

/** Blend a quad towards another, corner by corner. */
export function mixQuad(a: ScreenQuad, b: ScreenQuad, k: number): ScreenQuad {
  const m = (p: Point, q: Point) => ({ x: lerp(p.x, q.x, k), y: lerp(p.y, q.y, k) })
  return {
    topLeft: m(a.topLeft, b.topLeft),
    topRight: m(a.topRight, b.topRight),
    bottomRight: m(a.bottomRight, b.bottomRight),
    bottomLeft: m(a.bottomLeft, b.bottomLeft),
  }
}

/**
 * The rendered video box for a container, and its scale (CSS px per stage px).
 * `fill`: the room fills the screen like object-fit: cover, but never crops
 * more than CROP_MAX beyond a full view of the frame, so on unusual aspect
 * ratios the name, Ankita and the laptop stay in shot. Without it (stacked
 * phone layout) the whole frame shows, like object-fit: contain.
 */
const CROP_MAX = 1.2
/** Portrait phones/iPads: zoom in this far and centre on Ankita + her name, cropping the room's edges. */
const PORTRAIT_ZOOM = 1.32
const PORTRAIT_FOCUS_X = 890
export function fitStage(containerW: number, containerH: number, fill = false, portrait = false) {
  const contain = Math.min(containerW / STAGE_W, containerH / STAGE_H)
  const cover = Math.max(containerW / STAGE_W, containerH / STAGE_H)
  const scale = portrait ? Math.min(cover, contain * PORTRAIT_ZOOM) : fill ? Math.min(cover, contain * CROP_MAX) : contain
  const width = STAGE_W * scale
  const height = STAGE_H * scale
  const left = portrait
    ? Math.min(0, Math.max(containerW - width, containerW / 2 - PORTRAIT_FOCUS_X * scale))
    : (containerW - width) / 2
  return { scale, width, height, left, top: (containerH - height) / 2 }
}
