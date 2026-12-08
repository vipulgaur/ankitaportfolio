// Bits the scene and its lazily loaded physics share.
import type * as THREE from 'three'

/** Horizontal drag turns the whole composition; a drag is never a click. */
export const drag = { target: 0, moved: false }

export type Layout = {
  portrait: boolean
  dist: number
  lookY: number
  homes: THREE.Vector3[]
  rots: THREE.Euler[]
  itemSize: number
  bubblePos: [number, number, number]
  bubbleScale: number
  dropY: number
  focusNdc: THREE.Vector2
  focusDist: number
  focusScale: number
}

/** What the director needs from the tote's body (GSAP only ever touches these child groups). */
export type BagHandle = { face: THREE.Group; squash: THREE.Group; yaw: () => number }
