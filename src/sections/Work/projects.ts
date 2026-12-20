// Selected Work: the nine projects Ankita made a thumbnail for, and only those. The
// names and labels are the ones written on the thumbnails. A card opens the note its work
// belongs to, except the two podcasts Ankita wants to lead straight to the show.
import type { NoteId } from '../../content/projects'
import { SHOWS } from '../../content/site'

/** Extra scroll (svh) the ring stays pinned for. */
export const SCROLL_LENGTH = 320

export type WorkProject = {
  title: string
  /** The thumbnail's own label, shown in mono under the title. */
  subtitle: string
  /** Her thumbnail, cut to the edge of the card drawn on it. */
  image: string
  /** Aqua or lemon: the room's light re-tints to it when the card is featured. */
  accent: string
} & (
  | { /** The note its card opens. */ note: NoteId; href?: undefined }
  | { /** The page its card opens, in a new tab. */ href: string; note?: undefined }
)

const AQUA = '#3cc4bf'
const LEMON = '#f5c518'
const thumbnail = (name: string) => `/media/work/${name}.webp`

export const WORK: WorkProject[] = [
  { title: 'ReUpyog', subtitle: 'Brand building & positioning', image: thumbnail('reupyog'), accent: AQUA, note: 'brand-thinking' },
  { title: 'That Hit Different', subtitle: 'Podcast host · HT Smartcast', image: thumbnail('that-hit-different'), accent: LEMON, href: SHOWS.thatHitDifferent },
  { title: 'Doodlage', subtitle: 'Communication strategy', image: thumbnail('doodlage'), accent: AQUA, note: 'doodlage' },
  { title: 'GoaCast 2024', subtitle: 'Podcast host · featuring Prajakta Koli', image: thumbnail('goacast'), accent: LEMON, note: 'hosting' },
  { title: 'Rendvo', subtitle: 'Communication strategy', image: thumbnail('rendvo'), accent: AQUA, note: 'rendvo' },
  { title: '@ankita.pahwa', subtitle: 'UGC for sustainable brands', image: thumbnail('ugc'), accent: LEMON, note: 'creator-portfolio' },
  { title: 'Air India', subtitle: 'Capstone · IIM Indore', image: thumbnail('air-india'), accent: AQUA, note: 'air-india' },
  { title: 'A Circular Revolution', subtitle: 'Podcast host · HT Smartcast', image: thumbnail('a-circular-revolution'), accent: LEMON, href: SHOWS.aCircularRevolution },
  { title: 'follow.us/startups', subtitle: 'Content lead · host', image: thumbnail('follow-us-startups'), accent: AQUA, note: 'hosting' },
]
