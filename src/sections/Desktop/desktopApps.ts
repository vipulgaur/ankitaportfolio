// Ankita Desktop: one "app" (folder) per area of her work.
//
// Everything here comes from Ankita's own brief ("THE ANKITA DESKTOP"). Nothing
// is invented: no clients, metrics, dates or descriptions beyond what she
// listed. Where her brief names a thing but the material (case study, link,
// copy) still has to come from her, the item is marked `needsInput` and the
// UI says so plainly.

export type AppItem = { title: string; note?: string; needsInput?: boolean; href?: string }
export type AppSection = { title: string; intro?: string; items: AppItem[] }
export type AppIcon = 'folder' | 'mic' | 'note' | 'chat' | 'star' | 'person' | 'mail' | 'timeline' | 'phone' | 'bulb'

export type DesktopApp = {
  id: string
  /** The folder name on the desktop, Mac-style. */
  file: string
  title: string
  kicker: string
  icon: AppIcon
  tint: 'aqua' | 'lemon' | 'cream' | 'ink'
  sections: AppSection[]
}

/** Contact details: still to be supplied by Ankita. Fill these in to switch them on. */
export const PROFILE = {
  name: 'Ankita Pahwa',
  roles: ['Strategist', 'Creator', 'Producer', 'Storyteller'],
  email: null as string | null,
  linkedin: null as string | null,
  instagram: null as string | null,
  resumeUrl: null as string | null,
  closingLine:
    'Got a brand to build, a story to tell or an interesting problem to solve? Let’s make something worth talking about.',
}

const needs = (title: string, note?: string): AppItem => ({ title, note, needsInput: true })

const ORIGINAL_APPS: DesktopApp[] = [
  {
    id: 'about',
    file: 'about_me',
    title: 'About Me',
    kicker: '01 · Who is Ankita Pahwa?',
    icon: 'person',
    tint: 'aqua',
    sections: [
      {
        title: 'The story so far',
        items: [
          needs('The introduction'),
          needs('My story', 'How I entered media, content, startups and brand building'),
          needs('Career timeline'),
          needs('Education', 'Degree, institution, courses and certifications'),
        ],
      },
      {
        title: 'How I think',
        items: [needs('My philosophy'), needs('My superpowers'), needs('Beyond work'), needs('What I’m looking for')],
      },
      { title: 'Resume', items: [needs('Download resume')] },
    ],
  },
  {
    id: 'brand-strategy',
    file: 'brand_strategy',
    title: 'Brand Strategy',
    kicker: '02 · The brand builder',
    icon: 'bulb',
    tint: 'lemon',
    sections: [
      {
        title: 'Brand building',
        items: [{ title: 'ReUpyog', note: 'Building a brand from zero. Case study to come.', needsInput: true }],
      },
      {
        title: 'Independent campaign ideas',
        intro: 'Each opens into its own case study: the problem, my thinking, approach, execution and outcomes.',
        items: [needs('Doodlage'), needs('Uppercase'), needs('Air India')],
      },
    ],
  },
  {
    id: 'campaigns',
    file: 'idea_factory',
    title: 'Creative Strategy & Campaigns',
    kicker: '03 · The idea factory',
    icon: 'star',
    tint: 'aqua',
    sections: [
      {
        title: 'Ideas people want to engage with',
        intro: 'Source: reels on @ankitareimagines',
        items: [needs('Campaign concepts'), needs('Campaign strategies'), needs('Creative briefs')],
      },
    ],
  },
  {
    id: 'social',
    file: 'content_brain',
    title: 'Social & Content',
    kicker: '04 · The content brain',
    icon: 'phone',
    tint: 'lemon',
    sections: [{ title: 'Content strategy & lead', items: [needs('My UGC deck portfolio'), needs('Rendvo — social media case study')] }],
  },
  {
    id: 'podcasts',
    file: 'podcasts',
    title: 'Podcasts & Audio',
    kicker: '05 · The producer',
    icon: 'mic',
    tint: 'ink',
    sections: [
      { title: 'Highlights', items: [needs('That Hit Different'), needs('A Circular Revolution', 'Executed end to end and hosted')] },
      { title: 'Everything else', items: [needs('My podcast portfolio')] },
    ],
  },
  {
    id: 'interviews',
    file: 'conversations',
    title: 'Interviews & Conversations',
    kicker: '06 · Asking good questions',
    icon: 'chat',
    tint: 'cream',
    sections: [
      {
        title: 'Telling people’s stories',
        items: [needs('Prajakta Koli interview'), needs('Interview with Shashi Sinha'), needs('follow.us / startups')],
      },
    ],
  },
  {
    id: 'creator',
    file: 'creator_world',
    title: 'My Creator World',
    kicker: '07 · The creator',
    icon: 'phone',
    tint: 'aqua',
    sections: [
      {
        title: 'My social media journey',
        items: [needs('My Instagram'), needs('Niche & positioning'), needs('Audience growth'), needs('Creator milestones'), needs('Community')],
      },
      { title: 'Sustainable fashion', items: [needs('Shopping Therapist series'), needs('Branded work featured')] },
      { title: 'Clean beauty', items: [needs('Clean Beauty Shelf'), needs('Product reviews')] },
      { title: 'Brand collaborations', items: [needs('UGC reels'), needs('Paid collaborations'), needs('My UGC deck')] },
    ],
  },
  {
    id: 'timeline',
    file: 'work_timeline',
    title: 'Work Timeline',
    kicker: '08 · The journey',
    icon: 'timeline',
    tint: 'lemon',
    sections: [
      {
        title: 'Where I’ve been',
        intro: 'Roles, dates and highlights to be added by Ankita.',
        items: [needs('HT Smartcast'), needs('follow.us'), needs('ReUpyog'), needs('Rendvo'), needs('Creator work')],
      },
    ],
  },
  {
    id: 'playground',
    file: 'playground',
    title: 'The Playground',
    kicker: '09 · The human side',
    icon: 'star',
    tint: 'cream',
    sections: [
      {
        title: 'Like opening my creative notebook',
        items: [
          needs('Random facts about me'),
          needs('Things I love', 'Films, books, music, creators, art'),
          needs('Things that inspire me'),
          needs('My internet brain'),
          needs('Unpopular opinions'),
          needs('Currently obsessed with'),
          needs('Things I would love to create'),
          needs('My camera roll'),
          needs('A few things I’ve learned'),
        ],
      },
    ],
  },
  {
    id: 'random-things',
    file: 'random_things',
    title: 'Important things you should know about me',
    kicker: '10 · random_things',
    icon: 'folder',
    tint: 'lemon',
    sections: [
      {
        title: 'Very specific Ankita preferences',
        items: [
          { title: 'Dal chawal' },
          { title: 'Two sabzis on the plate' },
          { title: 'Diet Coke' },
          { title: 'Dairy Milk Fruit & Nut' },
          { title: 'Bandanas' },
        ],
      },
    ],
  },
  {
    id: 'brain',
    file: 'brand_thoughts',
    title: 'The Creative Brain',
    kicker: '11 · Sticky notes',
    icon: 'note',
    tint: 'lemon',
    sections: [
      {
        title: 'Things on my mind',
        items: [
          { title: 'Wait, I have an idea.' },
          { title: 'I collect ideas.' },
          { title: 'I ask too many questions.' },
          { title: 'I will absolutely stop to read an interesting billboard.' },
        ],
      },
    ],
  },
  {
    id: 'contact',
    file: 'lets_talk',
    title: 'Let’s Talk',
    kicker: '12 · Say hello',
    icon: 'mail',
    tint: 'aqua',
    sections: [
      {
        title: 'I’m open to',
        items: [{ title: 'Collaboration enquiries' }, { title: 'Hiring opportunities' }, { title: 'Brand partnerships' }],
      },
    ],
  },
]

// Preserve supplied folder material while presenting the owner's new taxonomy.
const original = (id: string) => ORIGINAL_APPS.find((app) => app.id === id)!
const renamed = (id: string, title: string, number: number): DesktopApp => ({
  ...original(id), title, file: title, kicker: `${String(number).padStart(2, '0')} · ${title}`,
})
export const DESKTOP_APPS: DesktopApp[] = [
  { ...renamed('about', 'About Ankita', 1), sections: [] },
  renamed('brand-strategy', 'Brand Thinking', 2),
  renamed('social', 'Social Media Strategy & Management', 3),
  renamed('campaigns', 'Communication & Creative Strategy', 4),
  renamed('interviews', 'Hosting & Interviews', 5),
  renamed('creator', 'Creator Portfolio', 6),
  renamed('podcasts', 'Podcast Production', 7),
  renamed('contact', 'Hire me', 8),
  { id: 'online', file: 'Find me online', title: 'Find me online', kicker: '09 · Find me online', icon: 'phone', tint: 'aqua', sections: [] },
  { ...renamed('playground', 'TMI *wink*', 10), sections: [...original('playground').sections, ...original('random-things').sections, ...original('brain').sections] },
]

export const appById = (id: string) => DESKTOP_APPS.find((a) => a.id === ({ timeline: 'about', 'random-things': 'playground', brain: 'playground' }[id] ?? id))

/** The four role pills in the hero are entry points into the matching folder. */
export const ROLE_TO_APP: Record<string, string> = {
  Strategist: 'brand-strategy',
  Creator: 'creator',
  Producer: 'podcasts',
  Storyteller: 'interviews',
}

/** Ask the desktop to open an app (from the hero, the nav or the laptop preview). */
export function openDesktopApp(id: string) {
  window.dispatchEvent(new CustomEvent('desktop:open', { detail: id }))
}
