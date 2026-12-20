/// <reference types="node" />
// The content check: npm run check:content. Fails when something is missing,
// mismatched, linked twice, or not where it is published.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { LETTERS } from './letters'
import { DECK_INFO, PROJECTS, STRATEGY, deckFolder, deckOf, deckPage, deckPdf, noteOf, type DeckId } from './projects'
import { CHANNELS, EMAIL, EPISODES, IDEAS, INTERVIEW_SERIES, METRICS, NUMBERS_TITLE, PHOTOS, PHOTOS_TITLE, PODCAST_LINK, REELS, REELS_TITLE, RESUME, TEMPLATES, VAULT_TITLE, mailtoHref } from './site'
import { BAG_ITEMS } from '../sections/Bag/bagItems'
import { ABOUT_PAGES } from '../sections/Desktop/AboutBook'
import { DESKTOP_APPS } from '../sections/Desktop/desktopApps'
import { WORK } from '../sections/Work/projects'

const PUBLIC = `${process.cwd()}/public`
const served = (url: string) => existsSync(PUBLIC + url) && statSync(PUBLIC + url).size > 0
const list = (url: string) => readdirSync(PUBLIC + url).sort()
const unique = (values: unknown[]) => expect(new Set(values).size).toBe(values.length)
const DECKS = Object.keys(DECK_INFO) as DeckId[]
const PAGES: Record<DeckId, number> = { reupyog: 22, doodlage: 21, uppercase: 12, 'athena-education': 12, rendvo: 24, 'indian-singles-socials': 15, 'air-india': 44, toothsi: 12, 'creator-portfolio': 29, 'social-media': 12, 'brand-thinking': 23, resume: 2 }

describe('desktop', () => {
  it('has the written folder list, in order, without the four page sections', () => {
    expect(DESKTOP_APPS.map((a) => a.title)).toEqual([
      'About Ankita', 'Brand Thinking', 'Social Media Strategy & Management', 'Communication & Creative Strategy', 'Hosting & Interviews', 'UGC, With Strategy',
      'Podcast Production', 'My Resume', 'Find me online', 'Camera roll', 'The Ankita Lore',
    ])
    for (const left of ['Website Brief', 'By the Numbers', 'The Idea Wall', 'Work with Ankita']) expect(DESKTOP_APPS.map((a) => a.title)).not.toContain(left)
    unique(DESKTOP_APPS.map((a) => a.id))
  })
})

describe('projects', () => {
  it('lists eight projects in order, each with its own colour, note and deck', () => {
    expect(PROJECTS.map((p) => p.name)).toEqual(['ReUpyog', 'Doodlage', 'Uppercase', 'Athena Education', 'Rendvo', 'Indian Singles Socials', 'Air India', 'Toothsi'])
    unique(PROJECTS.map((p) => p.accent))
    for (const p of PROJECTS) {
      const note = noteOf(p.id)
      // ReUpyog is always written the brand's own way; the rest are in capitals
      expect(note.title).toBe(p.id === 'reupyog' ? 'ReUpyog' : p.name.toUpperCase())
      if (note.subtitle) expect(note.subtitle).toBe(p.category)
      expect(note.blocks.filter((b) => b.h).map((b) => b.h)).toEqual(expect.arrayContaining(['THE THOUGHT', 'THE CHALLENGE', 'MY APPROACH']))
      for (const b of note.blocks) expect((b.h ?? b.p ?? '').length).toBeGreaterThan(2)
    }
  })
  it('keeps one look and one note per project wherever it appears', () => {
    expect(WORK).toHaveLength(9)
    unique(WORK.map((w) => w.title))
    // her nine thumbnails, and nothing else in the folder
    expect(list('/media/work')).toEqual(WORK.map((w) => w.image.replace('/media/work/', '')).sort())
    for (const w of WORK) {
      expect(served(w.image), w.image).toBe(true)
      if (w.note) expect(noteOf(w.note)).toBeTruthy()
    }
    // the two podcasts lead straight to their show, and to the right one
    expect(WORK.filter((w) => w.href).map((w) => [w.title, w.href])).toEqual([
      ['That Hit Different', 'https://open.spotify.com/show/1Iyndq8YlsMCb36Cuwldb4?si=oZmPBpv-T9qpOeWM0UpdBw&utm_source=copy-link'],
      ['A Circular Revolution', 'https://open.spotify.com/show/3g7HNIYigYOhiPGVf4x5cz?si=t0fGBRIuSviSqiKzg05rDA&utm_source=copy-link'],
    ])
    // ReUpyog on the ring is the brand case study, with a deck of its own
    expect(WORK[0]).toMatchObject({ title: 'ReUpyog', note: 'brand-thinking' })
  })
  it('writes ReUpyog the brand\'s own way, and the headings as she gave them', () => {
    for (const dir of ['src/content', 'src/content/decks']) for (const f of readdirSync(dir).filter((n) => /\.(json|ts)$/.test(n) && !n.includes('.test.'))) expect(readFileSync(`${dir}/${f}`, 'utf8')).not.toMatch(/Reupyog/)
    expect([NUMBERS_TITLE, PHOTOS_TITLE, VAULT_TITLE, REELS_TITLE]).toEqual(['The Work, in Numbers', 'Behind the Frames', 'Welcome to My Idea Vault', 'RUN THE TALK'])
  })
  it('shows the opening copy once', () => unique([...STRATEGY.copy, STRATEGY.descriptor, STRATEGY.hero]))
  it.each(DECKS)('%s: every page, its text, its PDF and its links are in place', (id) => {
    const { pages, width, height } = deckOf(id)
    expect(pages).toBe(PAGES[id])
    // decks lie on their side; the resume stands up like a book
    expect(width > height).toBe(id !== 'resume')
    expect(list(deckFolder(id))).toHaveLength(pages + 1)
    for (let n = 1; n <= pages; n++) expect(served(deckPage(id, n)), deckPage(id, n)).toBe(true)
    expect(served(deckPdf(id))).toBe(true)
    const extra = JSON.parse(readFileSync(`src/content/decks/${id}.json`, 'utf8')) as { text: string[]; links: { page: number; href: string; box: number[] }[] }
    expect(extra.text).toHaveLength(pages)
    for (const l of extra.links) {
      expect(l.page).toBeGreaterThan(0)
      expect(l.page).toBeLessThanOrEqual(pages)
      expect(l.href).toMatch(/^(https?:\/\/|mailto:)/)
      // the supplied decks linked to editable Canva pages and a private mailbox
      expect(l.href).not.toMatch(/canva\.(com|link)|mail\.google/)
      expect(l.box).toHaveLength(4)
    }
  })
})

describe('letters and tote', () => {
  it('has ten letters, one line each', () => {
    expect(LETTERS.map((l) => l.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
    unique(LETTERS.map((l) => l.text))
  })
  it('keeps the six things', () => expect(BAG_ITEMS).toHaveLength(6))
})

describe('media', () => {
  it('has every photo in both sizes, each described', () => {
    expect(PHOTOS).toHaveLength(21)
    for (const p of PHOTOS) {
      expect(served(`/media/camera-roll/${p.id}.webp`) && served(`/media/camera-roll/${p.id}-thumb.webp`), p.id).toBe(true)
      expect(p.alt.length).toBeGreaterThan(15)
    }
    unique(PHOTOS.map((p) => p.alt))
    expect(list('/media/camera-roll')).toHaveLength(42)
  })
  it('pairs every reel with its poster and its own link', () => {
    expect(REELS.map((r) => r.id)).toEqual([1, 2, 3, 4, 5, 6])
    unique(REELS.map((r) => r.href))
    for (const r of REELS) {
      expect(served(`/media/reels/reel-${r.id}.mp4`) && served(`/media/reels/reel-${r.id}.webp`)).toBe(true)
      expect(r.href).toMatch(/^https:\/\/www\.instagram\.com\/reel\/[\w-]+\//)
    }
  })
  it('has a picture for every page of the About book', () => {
    for (const p of ABOUT_PAGES) expect(served(p.picture), p.picture).toBe(true)
    unique(ABOUT_PAGES.map((p) => p.picture))
  })
  it('has eleven ideas and the resume', () => {
    expect(IDEAS).toHaveLength(11)
    unique(IDEAS)
    expect(served(RESUME.href)).toBe(true)
  })
})

describe('links, figures and templates', () => {
  it('has no duplicate or malformed links', () => {
    const links = [...EPISODES.map((e) => e.href), INTERVIEW_SERIES.href, PODCAST_LINK, ...CHANNELS.map((c) => c.href)]
    unique(links)
    for (const l of links) expect(() => new URL(l)).not.toThrow()
    expect(EPISODES).toHaveLength(9)
    expect(PODCAST_LINK).toBe('https://linktr.ee/ankitapahwa')
  })
  it('shows the six supplied figures', () => {
    expect(METRICS.map((m) => `${m.value}${m.suffix} ${m.label}`)).toEqual([
      '6+ Years of experience', '100+ Podcasts produced', '70+ Interviews hosted', '60M+ Podcast listens', '100+ Brand collaborations', '14K+ Creator community',
    ])
  })
  it('writes mail links that survive punctuation, ampersands and line breaks', () => {
    expect(TEMPLATES).toHaveLength(4)
    for (const t of TEMPLATES) {
      const body = `${t.body}\nQ&A + 100%? #1 “ok” = yes`
      const url = new URL(mailtoHref(t.subject, body))
      expect(url.pathname).toBe(EMAIL)
      const query = new URLSearchParams(url.search)
      expect(query.get('subject')).toBe(t.subject)
      expect(query.get('body')!.replace(/\r\n/g, '\n')).toBe(body)
      expect([...query.keys()]).toEqual(['subject', 'body'])
    }
  })
})
