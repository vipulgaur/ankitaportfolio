// The two levels above whatever the visitor was looking at: the note, and over
// it the deck. Mounted once at the root of the site.
import { lazy, Suspense } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { useLayer } from '../../lib/layers'
import { usePageLock } from '../../lib/pageLock'
import { DECK_INFO, type DeckId, type NoteId } from '../../content/projects'
import { PagedSheet } from '../../components/reading/PagedSheet'
import { HostingNote, PodcastNote } from './HostingNote'
import { Continue, NoteText } from './NoteText'
import { journey, useJourney } from './journey'
import { loadDeckReader } from './deckPages'
import { NOTE_DOODLES } from './noteDoodles'
import './Notes.css'

const DeckReader = lazy(loadDeckReader)

/** The notes named after their folder rather than a deck. */
const TITLES: Partial<Record<NoteId, string>> = { 'brand-thinking': 'Brand Thinking', hosting: 'Hosting & Interviews', podcasts: 'Podcast Production' }

function NoteWindow({ id }: { id: NoteId }) {
  useLayer(true, journey.closeNote)
  usePageLock()
  const deck = id as DeckId
  return (
    <>
      <div className="book-backdrop note-backdrop" aria-hidden />
      <Dialog.Content
        className="book-frame note-window"
        aria-describedby={undefined}
        style={{ '--accent': DECK_INFO[deck]?.accent } as React.CSSProperties}
        onOpenAutoFocus={(e) => {
          // start at the top of the note rather than on a button
          e.preventDefault()
          ;(e.currentTarget as HTMLElement | null)?.focus()
        }}
        onCloseAutoFocus={(e) => {
          e.preventDefault()
          journey.refocus('note')
        }}
      >
        <Dialog.Title className="sr-only">{TITLES[id] ?? DECK_INFO[deck].title}</Dialog.Title>
        <PagedSheet
          doodles={NOTE_DOODLES[id].margins}
          corner={<Dialog.Close className="book-close" aria-label="Close note">×</Dialog.Close>}
          top={<Dialog.Close className="note-back"><span aria-hidden>‹</span> Back</Dialog.Close>}
          onOutside={journey.closeNote}
        >
          {id === 'hosting' ? <HostingNote /> : id === 'podcasts' ? <PodcastNote /> : <NoteText id={id}><Continue deck={deck} /></NoteText>}
        </PagedSheet>
      </Dialog.Content>
    </>
  )
}

export function ProjectLayer() {
  const { note, deck } = useJourney()
  return (
    <>
      <Dialog.Root open={!!note} onOpenChange={(open) => !open && journey.closeNote()}>
        <Dialog.Portal>{note && <NoteWindow id={note} />}</Dialog.Portal>
      </Dialog.Root>
      <Dialog.Root open={!!deck} onOpenChange={(open) => !open && journey.closeDeck()}>
        <Dialog.Portal>
          {deck && (
            <>
              <div className="book-backdrop deck-backdrop" aria-hidden />
              <Suspense fallback={<p className="deck-loading" role="status">Opening the book…</p>}>
                <DeckReader key={deck} id={deck} />
              </Suspense>
            </>
          )}
        </Dialog.Portal>
      </Dialog.Root>
    </>
  )
}
