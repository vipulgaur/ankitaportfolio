// The projects on the ring. Every name and category comes from Ankita's brief
// (the same items the desktop apps list); nothing here is invented. Covers are
// collages made from her mood board photos (public/media/work, built by the
// cover script described in docs/hero-prompt.md); swap in real project art by
// changing `cover`. Without a cover, `covers.ts` draws a typographic stand-in.
/** Extra scroll (svh) the ring stays pinned for. */
export const SCROLL_LENGTH = 320

export type WorkProject = {
  title: string
  /** Category line, shown in mono under the title. */
  subtitle: string
  /** Small label on the generated cover. */
  kicker: string
  /** Aqua or lemon: the room's light re-tints to it when the card is featured. */
  accent: string
  /** Desktop app that holds this project; clicking the card opens it. */
  app: string
  /** Real cover art, portrait about 4:5. Leave out to use the generated cover. */
  cover?: string
}

export const WORK: WorkProject[] = [
  { title: 'ReUpyog', subtitle: 'Brand building · from zero', kicker: 'Brand strategy', accent: '#3cc4bf', app: 'brand-strategy', cover: '/media/work/reupyog.webp' },
  { title: 'Doodlage', subtitle: 'Independent campaign idea', kicker: 'Campaign idea', accent: '#f5c518', app: 'brand-strategy', cover: '/media/work/doodlage.webp' },
  { title: 'Uppercase', subtitle: 'Independent campaign idea', kicker: 'Campaign idea', accent: '#3cc4bf', app: 'brand-strategy', cover: '/media/work/uppercase.webp' },
  { title: 'Air India', subtitle: 'Independent campaign idea', kicker: 'Campaign idea', accent: '#f5c518', app: 'brand-strategy', cover: '/media/work/air-india.webp' },
  { title: 'Rendvo', subtitle: 'Social media case study', kicker: 'Social & content', accent: '#3cc4bf', app: 'social', cover: '/media/work/rendvo.webp' },
  { title: 'That Hit Different', subtitle: 'Podcast', kicker: 'Podcasts & audio', accent: '#f5c518', app: 'podcasts', cover: '/media/work/that-hit-different.webp' },
  { title: 'A Circular Revolution', subtitle: 'Podcast · executed end to end and hosted', kicker: 'Podcasts & audio', accent: '#3cc4bf', app: 'podcasts', cover: '/media/work/a-circular-revolution.webp' },
  { title: 'Shopping Therapist', subtitle: 'Creator series · sustainable fashion', kicker: 'Creator world', accent: '#f5c518', app: 'creator', cover: '/media/work/shopping-therapist.webp' },
  { title: 'Clean Beauty Shelf', subtitle: 'Creator series · clean beauty', kicker: 'Creator world', accent: '#3cc4bf', app: 'creator', cover: '/media/work/clean-beauty-shelf.webp' },
]
