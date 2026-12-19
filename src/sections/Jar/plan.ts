// Where the jar stands and where its ten letters land, for any size of scene.
// Room to fan out: five columns with the jar in the middle one. A phone on its
// side: the jar in the middle, two rows of letters either side. Upright: a staggered
// grid under the jar, sized so that it all fits without scrolling (only a screen
// smaller than any phone's still scrolls).

/** The jar drawing is 240 x 320; its mouth is at (120, 66). */
export const JAR = { w: 240, h: 320, mouth: 66 }

export type JarBox = { x: number; y: number; w: number }
export type Spot = { x: number; y: number; r: number }
export type Plan = {
  closed: JarBox
  open: JarBox
  note: { w: number; h: number }
  /** Centre of each letter and its tilt. */
  spots: Spot[]
  /** Height of the whole arrangement; taller than the scene when it scrolls. */
  height: number
}

const TILTS = [-9, 5, 8, -6, -4, 7, 4, -8, 9, -5]
/** Kept free at the bottom for the buttons. */
export const FOOT = 76

/** Space a letter takes up at its steepest tilt. */
export const footprint = (w: number, h: number) => ({ w: w * 0.988 + h * 0.157, h: h * 0.988 + w * 0.157 })

export const mouthOf = (box: JarBox) => ({ x: box.x + box.w / 2, y: box.y + (box.w * JAR.mouth) / JAR.w })

export function planLetters(width: number, height: number): Plan {
  const ratio = JAR.h / JAR.w
  if (width >= 700 && height >= 440) {
    const pad = Math.max(16, width * 0.03)
    const col = Math.min(240, (width - pad * 2) / 5)
    const top = 20
    const row = (height - FOOT - top) / 3
    const w = Math.min(176, col / 1.14, row / 0.93)
    const h = w * 0.72
    const x = (c: number) => width / 2 + c * col
    const y = (r: number) => top + row * r
    const jarW = Math.min(220, col * 0.98, (height - FOOT - top) / ratio)
    const jar = { x: width / 2 - jarW / 2, y: top + (row * 3 - jarW * ratio) / 2, w: jarW }
    const at: [number, number][] = [[-2, 0.5], [-1, 0.95], [1, 0.95], [2, 0.5], [-2, 1.5], [2, 1.5], [-1, 2.05], [1, 2.05], [-2, 2.5], [2, 2.5]]
    return { closed: jar, open: jar, note: { w, h }, height, spots: at.map(([c, r], i) => ({ x: x(c), y: y(r), r: TILTS[i]! })) }
  }
  if (width > height && width >= 560) {
    const top = 10
    const row = (height - FOOT - top) / 2
    const jarW = Math.min(150, (row * 2) / ratio)
    const col = (width - jarW - 24) / 6
    const w = Math.min(150, (col - 4) / 1.11, (row - 4) / 0.87)
    const jar = { x: (width - jarW) / 2, y: top + (row * 2 - jarW * ratio) / 2, w: jarW }
    // three and three, then two and two in the gaps between them
    const at: [number, number][] = [[-2.5, 0], [-1.5, 0], [-0.5, 0], [0.5, 0], [1.5, 0], [2.5, 0], [-2, 1], [-1, 1], [1, 1], [2, 1]]
    const spots = at.map(([c, r], i) => ({ x: width / 2 + Math.sign(c) * (jarW / 2) + c * col, y: top + row * (r + 0.5), r: TILTS[i]! }))
    if (w > 70) return { closed: jar, open: jar, note: { w, h: w * 0.72 }, spots, height }
  }
  const cols = width >= 640 ? 4 : 3
  const lines = Math.ceil(TILTS.length / cols)
  const col = Math.min(210, (width - 24) / cols)
  const [edge, under, least] = [14, 14, 72]
  // as big as the columns allow, unless the rows would then run off the screen
  const tallest = (height - edge - least * ratio - under - FOOT) / (lines + 0.32)
  const w = Math.max(71, Math.min(176, col / 1.14, (tallest - 8) / footprint(1, 0.72).h))
  const h = w * 0.72
  const row = footprint(w, h).h + 8
  const stagger = row * 0.32
  const grid = row * lines + stagger
  const jarW = Math.min(190, width * 0.5, Math.max(least, (height - edge - under - grid - FOOT) / ratio))
  const first = edge + jarW * ratio + under + row / 2
  const spots = TILTS.map((r, i) => {
    const line = Math.floor(i / cols)
    // a short last row goes under the middle columns
    const inLine = Math.min(cols, TILTS.length - line * cols)
    const c = (i % cols) + Math.floor((cols - inLine) / 2)
    return { x: width / 2 + (c - (cols - 1) / 2) * col, y: first + line * row + (c % 2 ? stagger : 0), r }
  })
  const bottom = first - row / 2 + grid + FOOT
  const bigW = Math.max(80, Math.min(230, width * 0.62, (height - FOOT - 20) / ratio))
  return {
    closed: { x: (width - bigW) / 2, y: Math.max(10, (height - FOOT - bigW * ratio) / 2), w: bigW },
    open: { x: (width - jarW) / 2, y: edge, w: jarW },
    note: { w, h },
    spots,
    height: Math.max(height, bottom),
  }
}
