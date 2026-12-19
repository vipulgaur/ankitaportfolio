// Featured highlights: the nine projects on the ring. The ones with a deck take
// their name, line and cover colour from content/projects, so they look the same
// here and in the project index; every card opens a note first.
import { projectById, type NoteId } from '../../content/projects'

/** Extra scroll (svh) the ring stays pinned for. */
export const SCROLL_LENGTH = 320

export type WorkProject = {
  title: string
  /** Category line, shown in mono under the title and on the cover. */
  subtitle: string
  /** Cover colour and the text colour that reads on it. */
  cover: { background: string; ink: string }
  /** Aqua or lemon: the room's light re-tints to it when the card is featured. */
  accent: string
  /** The note its card opens. */
  note: NoteId
}

const AQUA = '#3cc4bf'
const LEMON = '#f5c518'
const CREAM = '#fbf7ea'
const INK = '#1d1b17'

const strategy = (id: string, accent: string): WorkProject => {
  const p = projectById(id)!
  return { title: p.name, subtitle: p.category, cover: { background: p.accent, ink: p.ink }, accent, note: p.id }
}

export const WORK: WorkProject[] = [
  strategy('reupyog', AQUA),
  strategy('doodlage', LEMON),
  strategy('uppercase', AQUA),
  strategy('air-india', LEMON),
  strategy('rendvo', AQUA),
  { title: 'That Hit Different', subtitle: 'Podcast', cover: { background: '#f7e34b', ink: INK }, accent: LEMON, note: 'hosting' },
  { title: 'A Circular Revolution', subtitle: 'Podcast · executed end to end and hosted', cover: { background: '#0d6b68', ink: CREAM }, accent: AQUA, note: 'hosting' },
  { title: 'Shopping Therapist', subtitle: 'Creator series · sustainable fashion', cover: { background: '#ef8064', ink: INK }, accent: LEMON, note: 'creator-portfolio' },
  { title: 'Clean Beauty Shelf', subtitle: 'Creator series · clean beauty', cover: { background: '#c9ebe6', ink: INK }, accent: AQUA, note: 'creator-portfolio' },
]
