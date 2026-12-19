// "A little detour": the six things that pop out of Ankita's bag, and the jar that
// comes with them. Every word here is hers, from her brief, as she wrote it.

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

/** Her six things, left to right as they stand around the bag. */
export const BAG_ITEMS: BagItem[] = [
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
  {
    id: 'bottle',
    name: 'Water bottle',
    quote: 'If you see me without my reusable water bottle, kindly report to the police',
    facts: [{ label: 'Favorite beverage', text: 'Just water. Big fan of 100% hydration.' }],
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
    id: 'headphones',
    name: 'Headphones',
    quote: 'Sorry but I’m a certified bollywood paglu. If a bollywood banger comes on, I’m dancing',
    facts: [{ label: 'Currently on repeat', text: 'Tera Raasta Chhodoon Na' }],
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
    id: 'book',
    name: 'Book',
    quote: 'I love fiction that leaves you thinking about it long after you’ve finished it reading',
    facts: [
      { label: 'Currently on my reading list', text: 'Kafka on the Shore by Haruki Murakami' },
      { label: 'A book I’ll always recommend', text: 'The Kite Runner by Khaled Hossein' },
    ],
  },
]

export const bagItem = (id: BagItemId) => BAG_ITEMS.find((i) => i.id === id)!

/** Everything that flies out, left to right, with the jar of letters in the middle. */
export type BagSlot = BagItemId | 'jar'
export const BAG_ORDER: BagSlot[] = ['camera', 'bottle', 'passport', 'jar', 'headphones', 'lunchbox', 'book']
