// "A little detour": the six things that pop out of Ankita's bag. Every word
// here is hers, from her brief, as she wrote it.

export type BagItemId = 'book' | 'passport' | 'lunchbox' | 'headphones' | 'bottle' | 'camera'

/** A food she ticks or crosses off (her "ispar tick / cross maardo"). */
export type Marked = { text: string; mark: 'tick' | 'cross' }

export type BagFact = { label: string; text: string | Marked[] }

export type BagItem = {
  id: BagItemId
  /** What the object is, as a visitor would call it. */
  name: string
  quote: string
  facts: BagFact[]
  /** A list shown as little tags (her camera roll). */
  list?: { label: string; items: string[] }
  /** Her aside, set like a stamp. */
  aside?: string
}

export const BAG_ITEMS: BagItem[] = [
  {
    id: 'book',
    name: 'Book',
    quote: 'I love fiction that leaves you thinking about it long after you’ve finished it reading',
    facts: [
      { label: 'Currently on my reading list', text: 'Kafka on the Shore by Haruki Murakami' },
      { label: 'A book I’ll always recommend', text: 'The Kite Runner by Khaled Hossein' },
    ],
  },
  {
    id: 'passport',
    name: 'Passport',
    quote: 'Forced to pick beach over mountains ‘cus my motion sickness has already made the decision for me',
    facts: [
      { label: 'Travel personality', text: 'Local food over fancy cafes. Getting lost over following itineraries.' },
      { label: 'Dream destination', text: 'Greece' },
    ],
    aside: 'Currently accepting sponsorships, job offers and flight tickets',
  },
  {
    id: 'lunchbox',
    name: 'Lunchbox',
    quote: 'I believe a good plate needs to have a little bit of everything',
    facts: [
      {
        label: 'Comfort food',
        text: [
          { text: 'Lasagna', mark: 'cross' },
          { text: 'Biryani', mark: 'tick' },
        ],
      },
      { label: 'Food ick', text: 'Mushrooms. Absolutely not. Don’t even try.' },
    ],
  },
  {
    id: 'headphones',
    name: 'Headphones',
    quote: 'Sorry but I’m a certified bollywood paglu. If a bollywood banger comes on, I’m dancing',
    facts: [{ label: 'Currently on repeat', text: 'Tera Raasta Chhodoon Na' }],
  },
  {
    id: 'bottle',
    name: 'Water bottle',
    quote: 'If you see me without my reusable water bottle, kindly report to the police',
    facts: [{ label: 'Favorite beverage', text: 'Just water. Big fan of 100% hydration.' }],
  },
  {
    id: 'camera',
    name: 'Camera',
    quote: 'I document everything. If you think I click too many pictures, that sounds like a YOU problem.',
    facts: [],
    list: {
      label: 'My Camera roll',
      items: [
        'Candids of people laughing',
        'Flowers',
        'Sunsets',
        'My sustainable outfit checks',
        'Lots of food porn',
        'Dogs and Cats and Cats and Dogs',
        'BTS of pretty much everything',
      ],
    },
  },
]

export const bagItem = (id: BagItemId) => BAG_ITEMS.find((i) => i.id === id)!

/** Her handwritten notes, folded into envelopes around the bag. */
export const LETTERS = [
  'I’m very emotionally attached to my camera roll.',
  'I won’t judge you if you like ketchup on your maggi',
  'I don’t trust people who think santa isn’t real',
  'If I laugh at your jokes, don’t get too excited. I laugh at everything.',
  'I’ll say I’m leaving in 5 minutes. I mean 45.',
  'I’m the friend who will convince you that you don’t need that purchase.',
  'I DO NOT share my fries. GO AWAY',
  'If you don’t hire me, I’ll need a day to emotionally process it',
  'If you get my random bollywood references, I’ll cherish you for life.',
  'Biggest Polyester hater. Biggest Patriarchy hater. Very consistent with my dislikes.',
]
