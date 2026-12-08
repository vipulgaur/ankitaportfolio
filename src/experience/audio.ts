// One sound state for the whole film: Ankita's hero video. Media elements bind
// to it, so a toggle reaches whatever is playing without restarting it, and
// there is never a second copy of a track.
//
// Browsers may refuse audible autoplay. Then playback continues muted and
// `blocked` is set: the visitor still wants sound, the page just can't start it
// until they press the sound button (a user gesture).
import { useSyncExternalStore } from 'react'
import gsap from 'gsap'

export type AudioPreference = { muted: boolean; volume: number }
type AudioState = AudioPreference & {
  /** The browser refused audible autoplay; playback is muted until a click. */
  blocked: boolean
  /** Some bound media is playing right now (drives the button's sound waves). */
  playing: boolean
}

const KEY = 'ankita:audio'
const media = new Set<HTMLMediaElement>()
const listeners = new Set<() => void>()

function readPreference(): AudioPreference {
  try {
    const raw = sessionStorage.getItem(KEY)
    if (raw) {
      const p = JSON.parse(raw) as Partial<AudioPreference>
      return { muted: !!p.muted, volume: typeof p.volume === 'number' ? Math.min(1, Math.max(0, p.volume)) : 0.9 }
    }
  } catch {
    /* private mode */
  }
  return { muted: false, volume: 0.9 }
}

let state: AudioState = { ...readPreference(), blocked: false, playing: false }

/** Dev only: `?noautoplay` behaves like a browser that refuses audible autoplay until a click. */
let simulateBlocked = import.meta.env.DEV && new URLSearchParams(location.search).has('noautoplay')

function emit(next: Partial<AudioState>) {
  state = { ...state, ...next }
  listeners.forEach((l) => l())
}

/** What the speakers actually do right now. */
export const isMuted = () => state.muted || state.blocked

function persist() {
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ muted: state.muted, volume: state.volume }))
  } catch {
    /* private mode */
  }
}

function refreshPlaying() {
  const playing = [...media].some((m) => !m.paused && !m.ended)
  if (playing !== state.playing) emit({ playing })
}

function applyAll(fade: boolean) {
  const muted = isMuted()
  media.forEach((m) => {
    gsap.killTweensOf(m)
    if (!muted && fade && !m.paused) {
      m.volume = 0
      m.muted = false
      gsap.to(m, { volume: state.volume, duration: 0.3, ease: 'power1.out' })
    } else {
      m.muted = muted
      m.volume = state.volume
    }
  })
}

/** Keep a media element in step with the sound state. Returns the unbind. */
export function bindMedia(el: HTMLMediaElement | null) {
  if (!el) return () => {}
  media.add(el)
  el.muted = isMuted()
  el.volume = state.volume
  const onChange = () => refreshPlaying()
  const events = ['play', 'playing', 'pause', 'ended', 'emptied'] as const
  events.forEach((e) => el.addEventListener(e, onChange))
  return () => {
    events.forEach((e) => el.removeEventListener(e, onChange))
    gsap.killTweensOf(el)
    media.delete(el)
    refreshPlaying()
  }
}

/**
 * Play with the visitor's sound preference. If audible playback is refused,
 * fall back to muted playback (and remember that sound is blocked) rather than
 * failing. Rejects only if even muted playback is impossible.
 */
export async function playMedia(el: HTMLMediaElement, opts: { fadeIn?: number } = {}) {
  gsap.killTweensOf(el)
  el.muted = isMuted()
  el.volume = opts.fadeIn && !el.muted ? 0 : state.volume
  try {
    if (simulateBlocked && !el.muted) throw new DOMException('simulated', 'NotAllowedError')
    await el.play()
  } catch (err) {
    if ((err as DOMException)?.name !== 'NotAllowedError' || el.muted) throw err
    emit({ blocked: true })
    el.muted = true
    el.volume = state.volume
    await el.play()
    return
  }
  if (el.muted) return
  if (opts.fadeIn) gsap.to(el, { volume: state.volume, duration: opts.fadeIn, ease: 'power1.out' })
}

export function toggleSound() {
  simulateBlocked = false
  if (state.blocked) emit({ blocked: false, muted: false })
  else emit({ muted: !state.muted })
  persist()
  applyAll(true)
}

function subscribe(cb: () => void) {
  listeners.add(cb)
  return () => listeners.delete(cb)
}
const getState = () => state

export function useAudio() {
  const s = useSyncExternalStore(subscribe, getState, getState)
  return { ...s, effectiveMuted: s.muted || s.blocked, toggle: toggleSound }
}
