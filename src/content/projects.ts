// Every project and every folder with a note, in one place. A project keeps the
// same id, name, colour, note and deck wherever it appears: the index in
// Communication & Creative Strategy, Selected Work and the deck reader.
// Wording lives in notes.json, taken word for word from Ankita's documents.
import NOTES from './notes.json'
import DECKS from './decks/manifest.json'
import { RESUME } from './site'

export type NoteBlock = { h?: string; p?: string }
export type Note = { title: string; subtitle?: string; blocks: NoteBlock[] }
export type NoteId = keyof typeof NOTES
export type DeckId = keyof typeof DECKS

export const noteOf = (id: NoteId): Note => NOTES[id]
export const deckOf = (id: DeckId) => DECKS[id]

export type Project = {
  id: NoteId & DeckId
  /** Brand name as written in Ankita's project list. */
  name: string
  /** Small label on the cover. */
  category: string
  /** Cover colour and the text colour that reads on it. */
  accent: string
  ink: string
}

const CREAM = '#fbf7ea'
const INK = '#1d1b17'
const LEMON = '#f7e34b'

/** In the order of her Instructions. Toothsi has a folder, a note and a deck but
 *  isn't on that list, so it comes last. */
export const PROJECTS: Project[] = [
  { id: 'reupyog', name: 'ReUpyog', category: 'Partnership strategy & offline activation proposal', accent: '#2a7548', ink: CREAM },
  { id: 'doodlage', name: 'Doodlage', category: 'A communication strategy & campaign exploration', accent: '#a84a28', ink: CREAM },
  { id: 'uppercase', name: 'Uppercase', category: 'Cultural positioning & campaign strategy', accent: '#0b7080', ink: CREAM },
  { id: 'athena-education', name: 'Athena Education', category: 'Brand positioning & communication strategy exploration', accent: '#14382f', ink: LEMON },
  // her note has no line under the title; this is the label from her own deck cover
  { id: 'rendvo', name: 'Rendvo', category: 'Communication strategy', accent: '#dcb254', ink: INK },
  { id: 'indian-singles-socials', name: 'Indian Singles Socials', category: 'Creative content & community growth strategy', accent: '#c21650', ink: CREAM },
  { id: 'air-india', name: 'Air India', category: 'Brand repositioning & integrated campaign development', accent: '#6d0f63', ink: CREAM },
  { id: 'toothsi', name: 'Toothsi', category: 'A creator-led collaboration & storytelling proposal', accent: '#a9d8ec', ink: INK },
]

/** Everything the shared reader can open. */
export const DECK_INFO: Record<DeckId, { title: string; accent: string; ink: string }> = {
  ...(Object.fromEntries(PROJECTS.map((p) => [p.id, { title: p.name, accent: p.accent, ink: p.ink }])) as Record<DeckId, { title: string; accent: string; ink: string }>),
  'creator-portfolio': { title: 'UGC, With Strategy', accent: '#3cc4bf', ink: INK },
  // her second ReUpyog deck: the brand case study, not the pitch in the index
  'brand-thinking': { title: 'ReUpyog x Ankita', accent: '#312c80', ink: CREAM },
  'social-media': { title: 'Social Media Strategy & Management', accent: '#f7e34b', ink: '#0d6b68' },
  // the only upright one: two pages, side by side like a book
  resume: { title: 'My Resume', accent: '#0d6b68', ink: CREAM },
}

const two = (n: number) => String(n).padStart(2, '0')
export const deckFolder = (id: DeckId) => (id === 'resume' ? '/media/resume' : `/media/decks/${id}`)
export const deckPage = (id: DeckId, page: number) => `${deckFolder(id)}/${two(page)}.webp`
export const deckPdf = (id: DeckId) => (id === 'resume' ? RESUME.href : `${deckFolder(id)}/${id}.pdf`)

/** Copy for the Communication & Creative Strategy folder. */
export const STRATEGY = {
  hero: 'THE IDEA IS ONLY THE BEGINNING.',
  copy: [
    'I help brands translate their vision, values and purpose into clear positioning, compelling stories and creative communication that makes people care.',
    'Rooted in sustainability-first thinking, I bring strategy and storytelling together for purpose-led brands and businesses across industries',
  ],
  descriptor: 'COMMUNICATION STRATEGY / SOCIAL MEDIA PLAYBOOK/ CREATIVE CONCEPTS / BRAND STORYTELLING / CAMPAIGN IDEATIONS/ PITCHES',
  scroll: 'SCROLL TO EXPLORE SELECTED WORK ↓',
  index: 'A LITTLE INDEX OF IDEAS.',
}
