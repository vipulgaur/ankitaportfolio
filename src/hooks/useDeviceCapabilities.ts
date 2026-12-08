// What this device can comfortably do. Kept local and synchronous on purpose:
// no GPU benchmark download, just signals the browser already has.
import { useSyncExternalStore } from 'react'

export type DeviceCapabilities = {
  reducedMotion: boolean
  finePointer: boolean
  /** Phones, low core counts or little memory: fewer particles, smaller video. */
  lowPower: boolean
  webgl: boolean
}

function detectWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

let cached: DeviceCapabilities | null = null
function read(): DeviceCapabilities {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const finePointer = window.matchMedia('(pointer: fine)').matches
  const nav = navigator as Navigator & { deviceMemory?: number }
  const lowPower =
    !finePointer || (navigator.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory !== undefined && nav.deviceMemory <= 4)
  const webgl = cached?.webgl ?? detectWebGL()
  const next = { reducedMotion, finePointer, lowPower, webgl }
  if (
    !cached ||
    cached.reducedMotion !== next.reducedMotion ||
    cached.finePointer !== next.finePointer ||
    cached.lowPower !== next.lowPower
  )
    cached = next
  return cached
}

function subscribe(cb: () => void) {
  const queries = ['(prefers-reduced-motion: reduce)', '(pointer: fine)'].map((q) => window.matchMedia(q))
  queries.forEach((m) => m.addEventListener('change', cb))
  return () => queries.forEach((m) => m.removeEventListener('change', cb))
}

export function useDeviceCapabilities() {
  return useSyncExternalStore(subscribe, read, () => ({
    reducedMotion: false,
    finePointer: true,
    lowPower: false,
    webgl: true,
  }))
}
