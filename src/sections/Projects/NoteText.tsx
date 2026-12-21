// A note as Ankita wrote it: title, the line under it, then her paragraphs.
// Whatever comes next (Continue, a list of episodes) follows the last one.
import { useEffect, type ReactNode } from 'react'
import { Doodle } from '../../components/doodles/Doodle'
import { noteOf, type DeckId, type NoteId } from '../../content/projects'
import { warmDeck } from './deckPages'
import { journey } from './journey'
import { HEADING_DOODLES, NOTE_DOODLES } from './noteDoodles'

const isShout = (t: string) => t.length > 12 && t === t.toUpperCase()

/** A heading with its little drawing, picked out with a marker pen. */
function Heading({ children }: { children: string }) {
  const doodle = HEADING_DOODLES[children]
  return <h4 className="note-heading">{doodle && <Doodle name={doodle} />}<span>{children}</span></h4>
}

export function NoteText({ id, children }: { id: NoteId; children?: ReactNode }) {
  const note = noteOf(id)
  const personal = note.title.endsWith("glad you're here!")
  return (
    <article className="note-text">
      <Doodle name={NOTE_DOODLES[id].mark} className="note-mark" />
      <h3 className={personal ? 'note-hello' : 'note-title'}>{note.title}</h3>
      {note.subtitle && <p className="note-sub">{note.subtitle}</p>}
      {note.blocks.map((b, i) =>
        b.h ? (
          <Heading key={i}>{b.h}</Heading>
        ) : b.p === 'Love Love' ? (
          <p key={i} className="note-love">{b.p}<Doodle name="heart" /></p>
        ) : (
          <p key={i} className={isShout(b.p!) ? 'note-shout' : undefined}>{b.p}</p>
        ),
      )}
      {children}
    </article>
  )
}

/** On to the deck. The same button, in the same words, on every note. While the note is
 *  read, the deck's first page is fetched, so it opens straight onto it. */
export function Continue({ deck }: { deck: DeckId }) {
  useEffect(() => warmDeck(deck), [deck])
  return (
    <button type="button" className="note-cta" onClick={(e) => journey.openDeck(deck, e.currentTarget)}>
      Continue <span aria-hidden>→</span>
    </button>
  )
}
