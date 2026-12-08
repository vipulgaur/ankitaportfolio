// Shared state between the DOM (scroll, title overlay) and the WebGL scene.
// Hot values (progress, velocity) are plain mutable fields read inside useFrame,
// so scrolling never triggers React re-renders. Only `active` changes notify
// subscribers, because the title overlay needs to re-render when it changes.
import { useSyncExternalStore } from 'react'
import * as THREE from 'three'

type Listener = () => void

export const heroStore = {
  /** 0..1 scroll progress through the pinned hero section (written by ScrollTrigger). */
  progress: 0,
  /** 0..1 as the section scrolls into view; drives the assembly (cards fly into the arc). */
  enter: 0,
  /** Damped copy of enter, shared by the ring, camera and floating objects. */
  build: 0,
  /** Signed, damped angular velocity of the ring, roughly -1..1. Drives bend + RGB split. */
  velocity: 0,
  /** Card slot index under the pointer, or null. */
  hovered: null as number | null,
  /** Project index (not slot index) currently featured: hovered, else the centered one. */
  active: 0,
  /** The live accent color. One shared instance, so every material and light reads the same value. */
  accent: new THREE.Color('#3cc4bf'),

  listeners: new Set<Listener>(),
  setActive(i: number) {
    if (i === this.active) return
    this.active = i
    this.listeners.forEach((l) => l())
  },
  subscribe(l: Listener) {
    heroStore.listeners.add(l)
    return () => heroStore.listeners.delete(l)
  },
}

export function useActiveProject() {
  return useSyncExternalStore(heroStore.subscribe, () => heroStore.active)
}
