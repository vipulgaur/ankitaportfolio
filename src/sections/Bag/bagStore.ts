// Shared state between the bag's 3D scene and its DOM (panel, chips, buttons).
// A tiny external store: the scene reads it in useFrame without re-rendering,
// React components subscribe through useBag().
import { useSyncExternalStore } from 'react'
import type { BagItemId } from './bagItems'

/**
 * hidden   the section hasn't scrolled in yet
 * idle     the speech bubble floats, waiting for a click
 * dropping the bubble popped; the tote is falling (Rapier)
 * opening  landed; the camera leans in, the tote opens, objects fly out (GSAP)
 * settled  everything is out and can be explored
 * packing  objects fly back in, the tote closes
 * packed   closed again; clicking it (or "Unpack it again") reopens
 */
export type BagStage = 'hidden' | 'idle' | 'dropping' | 'opening' | 'settled' | 'packing' | 'packed'

export type BagState = {
  stage: BagStage
  focused: BagItemId | null
  hovered: BagItemId | null
}

let state: BagState = { stage: 'hidden', focused: null, hovered: null }
const listeners = new Set<() => void>()

export const bag = {
  get: () => state,
  set(patch: Partial<BagState>) {
    const next = { ...state, ...patch }
    if (next.stage === state.stage && next.focused === state.focused && next.hovered === state.hovered) return
    state = next
    listeners.forEach((l) => l())
  },
  subscribe(l: () => void) {
    listeners.add(l)
    return () => listeners.delete(l)
  },
  /** The visitor asked for an object (3D click, chip or keyboard). Only once everything is out. */
  focus(id: BagItemId | null) {
    if (id && state.stage !== 'settled') return
    bag.set({ focused: id, hovered: id ? null : state.hovered })
  },
}

export function useBag() {
  return useSyncExternalStore(bag.subscribe, bag.get, bag.get)
}

/** One field only, so hovering doesn't re-render whoever only cares about the stage. */
export function useBagField<K extends keyof BagState>(key: K): BagState[K] {
  const read = () => state[key]
  return useSyncExternalStore(bag.subscribe, read, read)
}

/** From elsewhere on the page (the Playground): the bag unpacks itself once it is in sight. */
export const askForBag = () => window.dispatchEvent(new Event('bag:wanted'))

/** Requests the DOM makes of the scene (the scene owns the animation). A visitor who
 *  jumps straight to the bag can ask before the scene has loaded: the request waits. */
export type BagCommand = 'open' | 'pack' | 'unpack'
const commandListeners = new Set<(c: BagCommand) => void>()
let waiting: BagCommand | null = null
export const bagCommands = {
  send(c: BagCommand) {
    if (commandListeners.size) commandListeners.forEach((l) => l(c))
    else waiting = c
  },
  /** Nobody is coming for it any more. */
  forget() {
    waiting = null
  },
  on(l: (c: BagCommand) => void) {
    commandListeners.add(l)
    if (waiting) {
      const c = waiting
      waiting = null
      l(c)
    }
    return () => {
      commandListeners.delete(l)
    }
  },
}
