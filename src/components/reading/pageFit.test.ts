import { describe, expect, it } from 'vitest'
import { FOOTER, fitSheet, fitWriting, type Ruler } from './pageFit'

/** Writing that covers `area` px² at 17px type, poured into sheets like the real ones. */
const writing = (area: number, width: number): Ruler => {
  const w = { portrait: Math.min(680, width) - 104, landscape: (Math.min(1180, width) - 184) / 2 }
  const tall = (shape: 'portrait' | 'landscape', type: number) => (area * (type / 17) ** 2) / w[shape]
  return {
    card: (type) => 100 + tall('portrait', type),
    columns: (shape, type, height) => Math.ceil(tall(shape, type) / (height - 100)),
    frame: () => 100,
  }
}
const laptop = { width: 1172, height: 713 }
const phone = { width: 374, height: 600 }

describe('the shape of a sheet', () => {
  it('keeps a short note on an upright card', () => {
    expect(fitWriting(laptop, writing(200_000, laptop.width))).toEqual({ shape: 'portrait', type: 17, height: null, views: 1 })
  })
  it('lays a note that is too long for one page open as a landscape spread', () => {
    const fit = fitWriting(laptop, writing(520_000, laptop.width))
    expect(fit).toMatchObject({ shape: 'landscape', views: 1 })
    // both pages end level: no taller than half of the words
    expect(fit.height! + 100).toBeLessThanOrEqual(laptop.height)
    expect(fit.height!).toBeLessThan(520_000 / 494 / 2 + 6)
  })
  it('makes the type a little smaller before it adds a page', () => {
    const fit = fitWriting(laptop, writing(680_000, laptop.width))
    expect(fit.views).toBe(1)
    expect(fit.type).toBeLessThan(17)
    expect(fit.type).toBeGreaterThanOrEqual(14.5)
  })
  it.each([['a laptop', laptop, 1_400_000], ['a phone', phone, 500_000]])('adds pages on %s when it still does not fit, with room for the buttons', (_, room, area) => {
    const ruler = writing(area, room.width)
    const fit = fitWriting(room, ruler)
    const side = fit.shape === 'landscape' ? 2 : 1
    expect(fit.views).toBeGreaterThan(1)
    expect(fit.type).toBeGreaterThanOrEqual(15)
    expect(fit.height! + 100).toBeLessThanOrEqual(room.height - FOOTER)
    // every word is on one of the pages
    expect(ruler.columns(fit.shape, fit.type, fit.height! + 100)).toBeLessThanOrEqual(fit.views * side)
  })
  it('never lays a phone open sideways', () => {
    expect(fitWriting(phone, writing(500_000, phone.width)).shape).toBe('portrait')
  })
  it('gives a hand-made sheet its own height, less the buttons when it has pages', () => {
    const pages = (n: number): Ruler => ({ card: () => 0, columns: () => n, frame: () => 90 })
    expect(fitSheet(laptop, pages(1), 480)).toEqual({ shape: 'landscape', type: 17, height: 390, views: 1 })
    expect(fitSheet(laptop, pages(2), 680)).toEqual({ shape: 'landscape', type: 17, height: laptop.height - FOOTER - 90, views: 2 })
  })
})
