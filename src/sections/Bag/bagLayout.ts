// Where everything stands once the bag is open, for any size of screen. The six
// things sit on an arch around the tote, three each side, spaced evenly along it;
// the jar stands at its crown, in the exact middle, larger than the rest. The
// speech bubble goes between the jar and the bag. World units; the tote stands on
// y = 0 and the camera looks straight at x = 0. Plain numbers only: the page uses
// this too, and must not load the 3D library for it.
import { BAG_ORDER, type BagItemId } from './bagItems'
import type { Layout, Point } from './sceneShared'

export const FOV = 32
const DEG = Math.PI / 180
export const TAN = Math.tan((FOV / 2) * DEG)
/** The top of the tote's strap. */
const STRAP = 2.03
/** Half the tote's width. */
const TOTE_SIDE = 0.86
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

// a little extra tilt per object so each shows its best side
const TILT: Partial<Record<BagItemId, [number, number, number]>> = {
  book: [0.05, 0.25, 0],
  passport: [0.1, -0.2, 0.08],
  headphones: [0.1, 0, 0],
  camera: [0.15, -0.25, 0],
  bottle: [0.05, 0, -0.1],
  lunchbox: [0.1, 0.1, 0],
}

/** How far in front of the resting camera a point is. */
const depthOf = (p: Point, dist: number, lookY: number) => ((lookY + dist * 0.1 - p.y) * 0.1 + (dist - p.z)) / Math.hypot(1, 0.1)
/** Where a point lands on the canvas, in px, seen from the resting camera. */
export function onCanvas(p: Point, { dist, lookY }: Pick<Layout, 'dist' | 'lookY'>, width: number, height: number) {
  const depth = depthOf(p, dist, lookY)
  const up = ((p.y - (lookY + dist * 0.1)) + (dist - p.z) * 0.1) / Math.hypot(1, 0.1)
  const px = height / (2 * TAN * depth)
  return { x: width / 2 + p.x * px, y: height / 2 - up * px, px }
}

export function layoutBag(width: number, height: number): Layout {
  const aspect = width / Math.max(1, height)
  const portrait = aspect < 0.95
  // the arch widens with the screen: tall on a phone, wide on a laptop
  const rx = clamp(1.3 + (aspect - 0.46) * 3.4, 1.3, 3.1)
  const ry = clamp(2.5 - (aspect - 0.46) * 1.9, 1.62, 2.5)
  const cy = 1.42 + (ry - 1.62) * 0.6 - (portrait ? 0 : 0.62)
  const itemSize = clamp(0.62 + (aspect - 0.46) * 0.25, 0.62, 0.76)
  const jarHeight = portrait ? 1.85 : 1.65
  // the bubble tucks in under the jar, over the top of the strap
  const jarFoot = STRAP + (portrait ? 0.6 : 0.35)

  const a0 = (portrait ? -40 : -9) * DEG
  const a1 = Math.PI - a0
  const samples: { a: number; len: number }[] = []
  let len = 0
  for (let k = 0, prev = null as { x: number; y: number } | null; k <= 400; k++) {
    const a = a0 + ((a1 - a0) * k) / 400
    const p = { x: rx * Math.cos(a), y: ry * Math.sin(a) }
    if (prev) len += Math.hypot(p.x - prev.x, p.y - prev.y)
    samples.push({ a, len })
    prev = p
  }
  const pad = itemSize * 0.62
  const middle = BAG_ORDER.indexOf('jar')
  /** How far along each half of the arch, from its crown, the first thing stands. */
  const first = portrait ? 0.4 : 0.37
  const homes = BAG_ORDER.map((_, i): Point => {
    const k = i - middle
    if (!k) return { x: 0, y: jarFoot + jarHeight / 2, z: 0.3 }
    const along = Math.sign(k) * (first + ((1 - first) * (Math.abs(k) - 1)) / (middle - 1))
    const a = (samples.find((q) => q.len >= (len * (1 - along)) / 2) ?? samples[samples.length - 1]!).a
    const x = rx * Math.cos(a)
    const y = cy + ry * Math.sin(a)
    // keep the low ones clear of the tote's sides
    return { x: y < 1.88 ? Math.max(Math.abs(x), TOTE_SIDE + pad + 0.1) * Math.sign(k) : x, y, z: k % 2 ? 0.3 : -0.35 }
  })
  const rots = BAG_ORDER.map((id, i): Point => {
    if (id === 'jar') return { x: 0, y: 0, z: 0 }
    const t = TILT[id] ?? [0, 0, 0]
    const side = homes[i]!.x > 0 ? -1 : 1
    return { x: 0.08 + t[0], y: side * 0.28 + t[1], z: (i % 3) * 0.06 - 0.06 + t[2] }
  })

  // fit everything between the top of the section (the heading on a phone; on wider
  // screens the heading is to the left of the jar) and the chips at the bottom
  const side = width >= 768
  const top = portrait ? 0.31 : 0.1
  const bottom = side ? 0.15 : 0.2
  const usable = 1 - top - bottom
  const around = homes.filter((_, i) => i !== middle)
  const minY = Math.min(-0.05, ...around.map((h) => h.y - pad))
  const maxY = Math.max(jarFoot + jarHeight, ...around.map((h) => h.y + pad))
  const halfW = Math.max(...around.map((h) => Math.abs(h.x))) + pad + 0.2
  const dist = Math.max(halfW / (TAN * aspect), (maxY - minY) / (2 * TAN * usable)) + 0.4
  const visH = 2 * TAN * dist
  const centerY = (minY + maxY) / 2
  const lookY = centerY + (top + usable / 2 - 0.5) * visH
  // the panel sits on the right from 768px (as in ItemPanel), below that it's a
  // bottom sheet and the heading steps aside, so the object takes the top
  const focusDist = dist * 0.42
  const focusVisH = 2 * TAN * focusDist
  const focusSize = Math.min((side ? 0.34 : 0.27) * focusVisH, (side ? 0.36 : 0.58) * focusVisH * aspect)
  const seen = { dist, lookY }
  const jarAt = onCanvas(homes[middle]!, seen, width, height)
  return {
    portrait,
    dist,
    lookY,
    homes,
    rots,
    itemSize,
    jarHeight,
    jarPx: { x: jarAt.x, y: jarAt.y, w: Math.round(jarHeight * 0.75 * jarAt.px) },
    bubbleTopPx: Math.round(onCanvas({ x: 0, y: jarFoot - 0.04, z: 0.3 }, seen, width, height).y),
    bubblePos: [0, centerY + 0.1, 0.6],
    dropY: lookY + visH / 2 + 1.4,
    focusNdc: side ? { x: -0.42, y: 0.04 } : { x: 0, y: 0.54 },
    focusDist,
    // about a third of the screen, never wider than the space beside the panel
    focusScale: focusSize / itemSize,
  }
}
