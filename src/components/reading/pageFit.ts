// Decides what shape a piece of writing gets, from how much of it there is and how
// much room the screen has:
//   1. it fits on one upright card            -> an upright card
//   2. it doesn't                             -> a landscape sheet, two pages side by side
//   3. still too long for this screen         -> more pages to turn, never a scrollbar
// The type steps down a little before a page is added, and stops while it is still
// comfortable to read. Nothing here touches the screen: the measuring is passed in.

export type Fit = {
  shape: 'portrait' | 'landscape'
  /** Size of the body text in px; everything else on the sheet follows it. */
  type: number
  /** Height of the writing area in px, or null to simply be as tall as the words. */
  height: number | null
  /** How many times the sheet is filled: 1 means everything is on show. */
  views: number
}

export type Ruler = {
  /** Height of the upright card at this type size, however tall that is. */
  card(type: number): number
  /** Columns needed when the sheet is `height` tall, paddings included. */
  columns(shape: Fit['shape'], type: number, height: number): number
  /** The part of the sheet's height that isn't writing. */
  frame(shape: Fit['shape']): number
}

export const UPRIGHT = [17, 16]
export const TYPES = [17, 16.5, 16, 15.5, 15]
/** One more step, only if it puts a whole note on a single open spread. */
const SPREAD_TYPES = [...TYPES, 14.5]
/** The page buttons under the sheet. */
export const FOOTER = 60
const CARD_MAX = 900
const SHEET_MAX = 780
/** Narrower than this and two columns would be too thin to read. */
export const WIDE = 700

/** The lowest sheet that still needs no more than `most` columns, so both pages end
 *  level instead of one being full and the other half empty. */
function level(r: Ruler, shape: Fit['shape'], type: number, height: number, most: number) {
  let low = Math.round(height * 0.5)
  let high = height
  while (high - low > 3) {
    const mid = Math.round((low + high) / 2)
    if (r.columns(shape, type, mid) <= most) high = mid
    else low = mid
  }
  return high
}

export function fitWriting(room: { width: number; height: number }, r: Ruler): Fit {
  for (const type of UPRIGHT) {
    if (r.card(type) <= Math.min(room.height, CARD_MAX)) return { shape: 'portrait', type, height: null, views: 1 }
  }
  const shape = room.width >= WIDE ? 'landscape' : 'portrait'
  const side = shape === 'landscape' ? 2 : 1
  const fit = (type: number, height: number, views: number): Fit => ({ shape, type, views, height: level(r, shape, type, height, views * side) - r.frame(shape) })

  const whole = Math.min(room.height, SHEET_MAX)
  for (const type of side === 2 ? SPREAD_TYPES : TYPES) if (r.columns(shape, type, whole) <= side) return fit(type, whole, 1)

  const paged = Math.min(room.height - FOOTER, SHEET_MAX)
  let best = { type: TYPES[0]!, views: Infinity }
  for (const type of TYPES) {
    const views = Math.ceil(r.columns(shape, type, paged) / side)
    if (views < best.views) best = { type, views }
  }
  return fit(best.type, paged, best.views)
}

/** A sheet laid out by hand (the project index): always the full width, `ideal` tall
 *  when there is room, and one page per turn. */
export function fitSheet(room: { width: number; height: number }, r: Ruler, ideal: number): Fit {
  const shape = room.width >= WIDE ? 'landscape' : 'portrait'
  const at = (height: number) => ({ shape, type: TYPES[0]!, height: height - r.frame(shape), views: r.columns(shape, TYPES[0]!, height) }) satisfies Fit
  const whole = at(Math.min(room.height, ideal))
  return whole.views === 1 ? whole : at(Math.min(room.height - FOOTER, ideal))
}
