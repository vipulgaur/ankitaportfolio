// What's in Ankita's bag: ten objects, each one a door into a part of her.
//
// Every line here comes from Ankita's own brief (the same source as
// desktopApps.ts). Nothing is invented: where the brief names a thing but her
// words or photos still have to come from her, the line is marked `needsInput`
// and the panel says so plainly, like the desktop does.

export type BagLine = { title: string; note?: string; needsInput?: boolean }

export type BagItemId =
  | 'makeup'
  | 'mic'
  | 'coke'
  | 'ipad'
  | 'books'
  | 'headphones'
  | 'camera'
  | 'sunflower'
  | 'notebook'
  | 'perfume'

export type BagItem = {
  id: BagItemId
  /** What the object is, as a visitor would call it. */
  name: string
  /** The side of her it stands for (a heading from her brief). */
  aspect: string
  title: string
  intro?: string
  lines: BagLine[]
  /** Covers already on the site (the project ring) that belong to this side of her. */
  images?: { src: string; alt: string }[]
  /** The desktop folder that holds the rest. */
  app: string
  appLabel: string
}

const needs = (title: string, note?: string): BagLine => ({ title, note, needsInput: true })

export const BAG_ITEMS: BagItem[] = [
  {
    id: 'makeup',
    name: 'Makeup kit',
    aspect: 'Clean beauty',
    title: 'The Clean Beauty Shelf',
    lines: [{ title: 'Clean Beauty Shelf' }, needs('Product reviews')],
    images: [{ src: '/media/work/clean-beauty-shelf.webp', alt: 'Clean Beauty Shelf cover' }],
    app: 'creator',
    appLabel: 'My Creator World',
  },
  {
    id: 'mic',
    name: 'Podcast mic',
    aspect: 'The producer',
    title: 'Podcasts & audio',
    lines: [
      { title: 'That Hit Different', note: 'Podcast' },
      { title: 'A Circular Revolution', note: 'Executed end to end and hosted' },
      needs('My podcast portfolio'),
    ],
    images: [
      { src: '/media/work/that-hit-different.webp', alt: 'That Hit Different cover' },
      { src: '/media/work/a-circular-revolution.webp', alt: 'A Circular Revolution cover' },
    ],
    app: 'podcasts',
    appLabel: 'Podcasts & Audio',
  },
  {
    id: 'coke',
    name: 'Diet Coke',
    aspect: 'random_things',
    title: 'Very specific Ankita preferences',
    lines: [
      { title: 'Diet Coke' },
      { title: 'Dal chawal' },
      { title: 'Two sabzis on the plate' },
      { title: 'Dairy Milk Fruit & Nut' },
      { title: 'Bandanas' },
    ],
    app: 'random-things',
    appLabel: 'random_things',
  },
  {
    id: 'ipad',
    name: 'iPad & pencil',
    aspect: 'The idea factory',
    title: 'Ideas people want to engage with',
    intro: 'Source: reels on @ankitareimagines',
    lines: [needs('Campaign concepts'), needs('Campaign strategies'), needs('Creative briefs'), { title: 'Independent campaign ideas', note: 'Doodlage, Uppercase, Air India' }],
    images: [
      { src: '/media/work/doodlage.webp', alt: 'Doodlage campaign idea cover' },
      { src: '/media/work/uppercase.webp', alt: 'Uppercase campaign idea cover' },
      { src: '/media/work/air-india.webp', alt: 'Air India campaign idea cover' },
    ],
    app: 'campaigns',
    appLabel: 'Creative Strategy & Campaigns',
  },
  {
    id: 'books',
    name: 'Stack of books',
    aspect: 'The playground',
    title: 'Things I love',
    lines: [needs('Things I love', 'Films, books, music, creators, art'), needs('A few things I’ve learned'), { title: 'I ask too many questions.' }],
    app: 'playground',
    appLabel: 'The Playground',
  },
  {
    id: 'headphones',
    name: 'Headphones',
    aspect: 'Currently obsessed with',
    title: 'What’s playing',
    lines: [needs('Currently obsessed with'), needs('Things that inspire me'), needs('My internet brain')],
    app: 'playground',
    appLabel: 'The Playground',
  },
  {
    id: 'camera',
    name: 'Digital camera',
    aspect: 'The creator',
    title: 'My creator world',
    lines: [needs('My Instagram'), needs('UGC reels'), needs('My camera roll'), needs('Prajakta Koli interview'), needs('Interview with Shashi Sinha')],
    app: 'creator',
    appLabel: 'My Creator World',
  },
  {
    id: 'sunflower',
    name: 'Sunflower',
    aspect: 'From her hero film',
    title: 'The sunflowers',
    intro: 'They burst out of the duck’s flight at the top of this page.',
    lines: [needs('Random facts about me'), needs('Beyond work')],
    app: 'playground',
    appLabel: 'The Playground',
  },
  {
    id: 'notebook',
    name: 'Notebook',
    aspect: 'The creative brain',
    title: 'Things on my mind',
    lines: [
      { title: 'Wait, I have an idea.' },
      { title: 'I collect ideas.' },
      { title: 'I ask too many questions.' },
      { title: 'I will absolutely stop to read an interesting billboard.' },
    ],
    app: 'brain',
    appLabel: 'The Creative Brain',
  },
  {
    id: 'perfume',
    name: 'Perfume',
    aspect: 'Personal style',
    title: 'Sustainable fashion',
    lines: [{ title: 'Shopping Therapist series' }, needs('Branded work featured'), { title: 'Bandanas', note: 'A very specific Ankita preference' }],
    images: [{ src: '/media/work/shopping-therapist.webp', alt: 'Shopping Therapist cover' }],
    app: 'creator',
    appLabel: 'My Creator World',
  },
]

export const bagItem = (id: BagItemId) => BAG_ITEMS.find((i) => i.id === id)!
