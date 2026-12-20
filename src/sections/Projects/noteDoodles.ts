// Which little drawings go with which note: one big one that says what it is about,
// a small one for each of Ankita's headings, and five to scatter in the margins.
import type { DoodleName } from '../../components/doodles/shapes'
import type { NoteId } from '../../content/projects'

export const HEADING_DOODLES: Partial<Record<string, DoodleName>> = {
  'THE THOUGHT': 'bulb',
  'THE CHALLENGE': 'question',
  'MY APPROACH': 'pencil',
  'THE RESULT': 'flag',
}

export const NOTE_DOODLES: Record<NoteId, { mark: DoodleName; margins: DoodleName[] }> = {
  reupyog: { mark: 'laptop', margins: ['star', 'squiggle', 'heart', 'flower', 'burst'] },
  doodlage: { mark: 'tee', margins: ['flower', 'burst', 'heart', 'squiggle', 'star'] },
  uppercase: { mark: 'suitcase', margins: ['star', 'arrow', 'cloud', 'heart', 'squiggle'] },
  'athena-education': { mark: 'cap', margins: ['flower', 'squiggle', 'star', 'bulb', 'burst'] },
  rendvo: { mark: 'pin', margins: ['heart', 'arrow', 'star', 'bubble', 'squiggle'] },
  'indian-singles-socials': { mark: 'mugs', margins: ['heart', 'burst', 'flower', 'squiggle', 'star'] },
  'air-india': { mark: 'plane', margins: ['cloud', 'squiggle', 'star', 'cloud', 'heart'] },
  toothsi: { mark: 'tooth', margins: ['star', 'burst', 'heart', 'squiggle', 'flower'] },
  'brand-thinking': { mark: 'bulb', margins: ['heart', 'squiggle', 'star', 'flower', 'arrow'] },
  'social-media': { mark: 'phone', margins: ['heart', 'hash', 'play', 'star', 'squiggle'] },
  'creator-portfolio': { mark: 'camera', margins: ['flower', 'squiggle', 'star', 'play', 'heart'] },
  hosting: { mark: 'mic', margins: ['bubble', 'squiggle', 'star', 'headphones', 'heart'] },
  podcasts: { mark: 'headphones', margins: ['star', 'squiggle', 'play', 'mic', 'heart'] },
}
