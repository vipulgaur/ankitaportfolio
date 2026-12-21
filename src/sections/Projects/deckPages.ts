// The pages of the decks, fetched once each and shared by everyone who needs one: the
// reader, and a note getting its deck's first page ready while it is being read.
import { deckPage, type DeckId } from '../../content/projects'
import { savingData } from '../../lib/whenIdle'

export const loadDeckReader = () => import('./DeckReader')

const pages = new Map<string, Promise<boolean>>()

/** Fetches a page and has it decoded, so it can be shown, or turned, without a stutter.
 *  Resolves whether it loaded; a page that failed is tried again next time. */
export function fetchPage(src: string) {
  let job = pages.get(src)
  if (!job) {
    job = new Promise<boolean>((done) => {
      const image = new Image()
      image.onload = () => {
        const decoded = typeof image.decode === 'function' ? image.decode().catch(() => {}) : Promise.resolve()
        decoded.then(() => done(true))
      }
      image.onerror = () => {
        pages.delete(src)
        done(false)
      }
      image.src = src
    })
    pages.set(src, job)
  }
  return job
}

/** The visitor is one step away from this deck: have the reader and its first page ready. */
export function warmDeck(id: DeckId) {
  if (savingData()) return
  loadDeckReader().catch(() => {})
  fetchPage(deckPage(id, 1))
}
