import { describe, expect, it } from 'vitest'
import { BAG_ITEMS, BAG_ORDER } from './bagItems'
import { layoutBag, onCanvas } from './bagLayout'

const SCREENS = [[1920, 950], [1440, 789], [1366, 650], [1280, 640], [1180, 820], [1024, 768], [820, 1180], [768, 1024], [430, 780], [390, 664], [360, 640]]

describe('the things around the bag', () => {
  it('stand in the order she gave, the same order as their buttons', () => {
    expect(BAG_ORDER).toEqual(['camera', 'bottle', 'passport', 'jar', 'headphones', 'lunchbox', 'book'])
    expect(BAG_ITEMS.map((i) => i.id)).toEqual(BAG_ORDER.filter((id) => id !== 'jar'))
  })
  it.each(SCREENS)('have the jar in the middle, the largest, with nothing touching, at %i x %i', (w, h) => {
    const layout = layoutBag(w, h)
    const boxes = BAG_ORDER.map((id, i) => {
      const at = onCanvas(layout.homes[i]!, layout, w, h)
      const size = id === 'jar' ? { w: layout.jarPx.w, h: (layout.jarPx.w * 4) / 3 } : { w: layout.itemSize * at.px * 0.9, h: layout.itemSize * at.px }
      return { id, x: at.x, l: at.x - size.w / 2, r: at.x + size.w / 2, t: at.y - size.h / 2, b: at.y + size.h / 2 }
    })
    const jar = boxes[3]!
    expect(jar.x).toBeCloseTo(w / 2, 5)
    expect(jar.b - jar.t).toBeGreaterThan(1.8 * (boxes[0]!.b - boxes[0]!.t))
    // three on the left, three on the right
    expect(boxes.map((b) => Math.sign(Math.round(b.x - w / 2)))).toEqual([-1, -1, -1, 0, 1, 1, 1])
    // the two sides mirror each other
    for (const i of [0, 1, 2]) expect(Math.abs(boxes[i]!.x + boxes[6 - i]!.x - w)).toBeLessThan(w * 0.02)
    // the bubble: two lines of her hand-written text
    const line = Math.min(28, Math.max(18.4, w * 0.019))
    const bubble = { id: 'bubble', l: w / 2 - line * 3.6 - 20, r: w / 2 + line * 3.6 + 20, t: layout.bubbleTopPx, b: layout.bubbleTopPx + line * 2.1 + 24 }
    const all = [...boxes, bubble]
    for (const [i, a] of all.entries()) {
      expect(a.l).toBeGreaterThanOrEqual(0)
      expect(a.r).toBeLessThanOrEqual(w)
      expect(a.t).toBeGreaterThanOrEqual(h * 0.06)
      for (const b of all.slice(i + 1)) expect([a.id, b.id, Math.min(a.r, b.r) - Math.max(a.l, b.l) > 1 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 1]).toEqual([a.id, b.id, false])
    }
  })
})
