// The path through a project: note first, then its deck. One store for every way
// in (the project index, Featured Highlights, the folders), so closing always
// leads back to wherever the visitor came from.
import { useSyncExternalStore } from 'react'
import type { DeckId, NoteId } from '../../content/projects'

type Journey = { note: NoteId | null; deck: DeckId | null }
let state: Journey = { note: null, deck: null }
const listeners = new Set<() => void>()
const set = (patch: Partial<Journey>) => {
  state = { ...state, ...patch }
  listeners.forEach((l) => l())
}

/** What to give the focus back to once a level closes. */
const openers: { note: HTMLElement | null; deck: HTMLElement | null } = { note: null, deck: null }

export const journey = {
  openNote(id: NoteId, from?: HTMLElement | null) {
    if (state.note) return
    openers.note = from ?? (document.activeElement as HTMLElement | null)
    set({ note: id })
  },
  openDeck(id: DeckId, from?: HTMLElement | null) {
    if (state.deck) return
    openers.deck = from ?? (document.activeElement as HTMLElement | null)
    set({ deck: id })
  },
  closeNote: () => set({ note: null }),
  closeDeck: () => set({ deck: null }),
  refocus(level: 'note' | 'deck') {
    const el = openers[level]
    if (el && document.contains(el)) el.focus({ preventScroll: true })
  },
}

export const useJourney = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => state,
  )
