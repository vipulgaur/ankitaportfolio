// Bits the scene and its lazily loaded physics share.
import type * as THREE from 'three'

/** Horizontal drag turns the whole composition; a drag is never a click. */
export const drag = { target: 0, moved: false }

/** The jar is a drawing on the page, not a model: the same one opens from The Ankita
 *  Lore. The scene carries it along with everything else through this element. */
export const jarSpot: { el: HTMLElement | null } = { el: null }

export type Point = { x: number; y: number; z: number }

export type Layout = {
  portrait: boolean
  dist: number
  lookY: number
  /** Where each thing stands and how it is turned, in the order of BAG_ORDER. */
  homes: Point[]
  rots: Point[]
  itemSize: number
  jarHeight: number
  /** The jar at home, on screen: its centre and its width, in px. */
  jarPx: { x: number; y: number; w: number }
  /** Top of the speech bubble, from the top of the section. */
  bubbleTopPx: number
  bubblePos: [number, number, number]
  dropY: number
  focusNdc: { x: number; y: number }
  focusDist: number
  focusScale: number
}

/** What the director needs from the tote's body (GSAP only ever touches these child groups). */
export type BagHandle = { face: THREE.Group; squash: THREE.Group; yaw: () => number }
