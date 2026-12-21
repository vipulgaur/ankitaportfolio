import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { PHOTOS } from '../../content/site'
import { Closing } from '../Closing/Closing'
import { ProjectLayer } from '../Projects/ProjectLayer'
import { journey } from '../Projects/journey'
import { AnkitaDesktop } from './AnkitaDesktop'
import { DesktopPreview } from './DesktopPreview'
import { DESKTOP_APPS } from './desktopApps'

const trigger = vi.hoisted(() => ({ leaveBack: () => {} }))
vi.mock('gsap/ScrollTrigger', () => ({ ScrollTrigger: { create: (o: { onLeaveBack: () => void }) => { trigger.leaveBack = o.onLeaveBack; return { kill() {} } }, update() {} } }))
vi.mock('gsap', () => ({ default: { registerPlugin() {} } }))
vi.mock('../../lib/useSmoothScroll', () => ({ getLenis: () => null, layoutTop: () => 1000, setScrollNow: vi.fn(), smoothScrollTo: vi.fn() }))
vi.mock('./AboutBook', () => ({ AboutBook: () => <p>Biography book</p> }))

beforeEach(() => void (HTMLElement.prototype.animate ??= (() => ({ finished: Promise.resolve() })) as never))
afterEach(() => {
  journey.closeDeck()
  journey.closeNote()
  cleanup()
})
const ask = (id: string) => act(() => void window.dispatchEvent(new CustomEvent('desktop:open', { detail: id })))
const held = () => document.documentElement.style.overflow === 'hidden'
const world = () => document.getElementById('world')!

describe('Ankita Desktop', () => {
  it('takes the laptop screen\'s place once the zoom has settled, and never holds the page', () => {
    render(<AnkitaDesktop />)
    expect(world().style.visibility).toBe('hidden')
    act(() => void window.dispatchEvent(new Event('desktop:landed')))
    expect(world().style.visibility).toBe('')
    expect(document.documentElement).toHaveAttribute('data-at-desktop')
    expect(held()).toBe(false)
    expect(document.body.style.position).not.toBe('fixed')
    expect(screen.queryByRole('button', { name: /desktop mode/i })).toBeNull()
    act(() => trigger.leaveBack())
    expect(world().style.visibility).toBe('hidden')
    expect(document.documentElement).not.toHaveAttribute('data-at-desktop')
  })
  it('keeps its folders grey, and says why, until they can be opened, and says so when they can', () => {
    vi.useFakeTimers()
    try {
      const WAIT = 'Hold on, we’re filling in the colours…'
      const HELLO = 'All set! Pick a folder ✦'
      const html = document.documentElement
      // the copy on the laptop's screen is never for clicking
      const { unmount } = render(<DesktopPreview />)
      expect(screen.getByTestId('desktop-home')).not.toHaveAttribute('data-ready')
      expect(screen.getByText(WAIT)).toBeInTheDocument()
      unmount()
      render(<AnkitaDesktop />)
      const desk = screen.getByTestId('desktop-home')
      const note = screen.getByText(WAIT)
      const hello = screen.getByText(HELLO)
      const onward = screen.getByText('Keep exploring').closest('button')!
      expect(desk).not.toHaveAttribute('data-ready')
      expect(html).not.toHaveAttribute('data-desk-ready')
      expect(note).not.toHaveAttribute('aria-hidden')
      expect(hello).toHaveAttribute('aria-hidden', 'true')
      expect(onward).toHaveAttribute('inert')
      // the real desktop has taken the laptop screen's place: in come the colours,
      // on both copies at once (they read the page's one mark), and "All set"
      act(() => void window.dispatchEvent(new Event('desktop:landed')))
      expect(desk).toHaveAttribute('data-ready')
      expect(html).toHaveAttribute('data-desk-ready')
      expect(html).toHaveAttribute('data-desk-hello')
      expect(note).toHaveAttribute('aria-hidden', 'true')
      expect(hello).not.toHaveAttribute('aria-hidden')
      expect(onward).not.toHaveAttribute('inert')
      expect(document.querySelectorAll('[data-folder] .folder-front')).toHaveLength(DESKTOP_APPS.length)
      // after a moment, "Keep exploring"
      act(() => void vi.advanceTimersByTime(3000))
      expect(html).not.toHaveAttribute('data-desk-hello')
      expect(hello).toHaveAttribute('aria-hidden', 'true')
      // a small scroll up swaps back to the laptop's copy, but inside the buffer
      // nothing changes: no flicker, and no second "All set" on the way back down
      act(() => trigger.leaveBack())
      expect(desk).toHaveAttribute('data-ready')
      expect(html).toHaveAttribute('data-desk-ready')
      act(() => void window.dispatchEvent(new Event('desktop:landed')))
      expect(html).not.toHaveAttribute('data-desk-hello')
      // the laptop has visibly pulled back: grey again, and "Hold on"
      act(() => trigger.leaveBack())
      act(() => void window.dispatchEvent(new Event('desktop:leaving')))
      expect(desk).not.toHaveAttribute('data-ready')
      expect(html).not.toHaveAttribute('data-desk-ready')
      expect(note).not.toHaveAttribute('aria-hidden')
      expect(onward).toHaveAttribute('inert')
      // back down: colours and "All set" once more, until the pointer finds the folders
      act(() => void window.dispatchEvent(new Event('desktop:landed')))
      expect(html).toHaveAttribute('data-desk-hello')
      fireEvent.pointerEnter(screen.getByRole('list', { name: 'Folders' }))
      expect(html).not.toHaveAttribute('data-desk-hello')
      expect(html).toHaveAttribute('data-desk-ready')
    } finally {
      vi.useRealTimers()
    }
  })
  it('leaves no mark on the page once gone', () => {
    const { unmount } = render(<AnkitaDesktop />)
    act(() => void window.dispatchEvent(new Event('desktop:landed')))
    unmount()
    expect(document.documentElement).not.toHaveAttribute('data-desk-ready')
    expect(document.documentElement).not.toHaveAttribute('data-desk-hello')
  })
  it('has its folders ready from the start without the zoom into the laptop', () => {
    const plain = window.matchMedia
    window.matchMedia = (q) => ({ ...plain(q), matches: q.includes('reduce') })
    try {
      render(<AnkitaDesktop />)
      expect(screen.getByTestId('desktop-home')).toHaveAttribute('data-ready')
    } finally {
      window.matchMedia = plain
    }
  })
  it('is kept to her roles as the headline, her introduction and the folders', () => {
    render(<AnkitaDesktop />)
    act(() => void window.dispatchEvent(new Event('desktop:landed')))
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Brand & Content Strategist | Creative Producer | Storyteller')
    expect(world()).toHaveTextContent("I'm Ankita Pahwa. I work at the intersection of strategy, creativity and culture — building brands, developing content and bringing ideas to life across platforms and formats.")
    expect(world()).not.toHaveTextContent('She lives')
    expect(screen.getByRole('img', { name: 'Ankita Pahwa' })).toHaveAttribute('data-logo')
    expect(world()).not.toHaveTextContent('Hi buttercup')
    expect(document.querySelectorAll('[data-folder]')).toHaveLength(DESKTOP_APPS.length)
    expect(document.querySelector('[aria-label=Dock]')).toBeNull()
  })
  it('opens a folder over the page where it was asked for, and gives everything back', async () => {
    render(<AnkitaDesktop />)
    act(() => void window.dispatchEvent(new Event('desktop:landed')))
    const folder = screen.getByRole('button', { name: 'Open About Ankita' })
    folder.focus()
    fireEvent.click(folder)
    expect(screen.getByTestId('desktop-book-blur')).toBeInTheDocument()
    expect(screen.getByRole('dialog')).toHaveTextContent('Biography book')
    expect(held()).toBe(true)
    fireEvent.click(screen.getByRole('button', { name: 'Close About Ankita' }))
    expect(screen.queryByTestId('desktop-book-blur')).toBeNull()
    expect(held()).toBe(false)
    await waitFor(() => expect(folder).toHaveFocus())
  })
  it.each([['strategy', 'Communication & Creative Strategy'], ['online', 'Find me online'], ['roll', 'Camera roll']])('shows the %s folder in the About book\'s frame, and closes it with Esc', (id, title) => {
    render(<AnkitaDesktop />)
    ask(id)
    expect(screen.getByTestId(`${id}-cutout`)).toHaveClass('book-frame')
    expect(screen.getByRole('button', { name: `Close ${title}` })).toBeInTheDocument()
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
    expect(screen.queryByRole('dialog')).toBeNull()
  })
  it('keeps the camera roll in its folder: a pile to flick through, one print at a time', async () => {
    render(<AnkitaDesktop />)
    ask('roll')
    const front = () => screen.getByRole('button', { name: /^Open photo/ })
    expect(front()).toHaveAccessibleName(`Open photo 1 of ${PHOTOS.length}: ${PHOTOS[0]!.alt}`)
    // prints on both sides from the first one on, and the roll goes round
    const sides = () => ['-1', '1'].map((side) => screen.getByTestId('photo-pile').querySelectorAll(`[data-side='${side}']:not([data-under])`).length)
    expect(sides()).toEqual([4, 4])
    fireEvent.click(screen.getByRole('button', { name: 'Previous photo' }))
    expect(front()).toHaveAccessibleName(new RegExp(`^Open photo ${PHOTOS.length} of`))
    expect(sides()).toEqual([4, 4])
    fireEvent.click(screen.getByRole('button', { name: 'Next photo' }))
    fireEvent.click(screen.getByRole('button', { name: 'Next photo' }))
    expect(front()).toHaveAccessibleName(`Open photo 2 of ${PHOTOS.length}: ${PHOTOS[1]!.alt}`)
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'End' })
    expect(front()).toHaveAccessibleName(new RegExp(`^Open photo ${PHOTOS.length} of`))
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'ArrowLeft' })
    expect(screen.getByRole('status')).toHaveAccessibleName(`Photo ${PHOTOS.length - 1} of ${PHOTOS.length}`)
    fireEvent.click(front())
    expect(await screen.findByTestId('photo-stage')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Close photo' }))
    await waitFor(() => expect(screen.queryByTestId('photo-stage')).toBeNull())
    expect(screen.getByTestId('photo-pile')).toBeInTheDocument()
  })
  it.each([['brand', 'ReUpyog was one of those experiences'], ['social', "I’m Ankita. I’m a social media strategist"], ['creator', "I'm a content creator and sustainability"]])('opens the %s folder on its note, and the note on its deck', async (id, words) => {
    render(<><AnkitaDesktop /><ProjectLayer /></>)
    ask(id)
    expect(screen.getByRole('dialog')).toHaveTextContent(words)
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }))
    expect(await screen.findByTestId('deck-stage')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Close project' }))
    await waitFor(() => expect(screen.getByRole('button', { name: 'Continue' })).toHaveFocus())
    fireEvent.click(screen.getByRole('button', { name: 'Close note' }))
    expect(screen.queryByRole('dialog')).toBeNull()
  })
  it.each([['hosting', "I've always loved asking questions", 'Explore the full interview series'], ['podcasts', "I've spent a good part of my career", 'Explore my podcast work']])('opens the %s folder on the same sheet, with its links', (id, words, link) => {
    render(<><AnkitaDesktop /><ProjectLayer /></>)
    ask(id)
    expect(screen.getByRole('dialog')).toHaveTextContent(words)
    expect(screen.getByRole('link', { name: new RegExp(link) })).toHaveAttribute('target', '_blank')
    expect(screen.getByRole('dialog').querySelectorAll('[data-doodle]').length).toBeGreaterThan(3)
    fireEvent.click(screen.getByRole('button', { name: 'Close note' }))
    expect(screen.queryByRole('dialog')).toBeNull()
  })
  it('brings the jar out of The Ankita Lore, opens it on a tap, and gives the desktop back', async () => {
    render(<AnkitaDesktop />)
    act(() => void window.dispatchEvent(new Event('desktop:landed')))
    const opener = screen.getByRole('button', { name: 'Open The Ankita Lore' })
    opener.focus()
    fireEvent.click(opener)
    const scene = screen.getByTestId('jar-scene')
    expect(scene).toHaveAttribute('data-phase', 'closed')
    expect(screen.queryAllByRole('button', { name: /^Open letter/ })).toHaveLength(0)
    const jar = screen.getByRole('button', { name: /Do not open/ })
    expect(jar).toHaveFocus()
    fireEvent.click(jar)
    expect(scene).toHaveAttribute('data-phase', 'opening')
    expect(screen.getAllByRole('button', { name: /^Open letter/ })).toHaveLength(10)
    fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' })
    await waitFor(() => expect(screen.queryByTestId('jar-scene')).toBeNull())
    await waitFor(() => expect(opener).toHaveFocus())
  })
  it('holds the jar and the tote bag in the Playground, and comes back to it from the jar', async () => {
    render(<AnkitaDesktop />)
    act(() => void window.dispatchEvent(new Event('desktop:landed')))
    const opener = screen.getByRole('button', { name: 'Playground' })
    opener.focus()
    fireEvent.click(opener)
    expect(screen.getByRole('dialog', { name: 'Playground' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^A little detour/ })).toBeInTheDocument()
    expect(held()).toBe(true)
    const jar = screen.getByRole('button', { name: /^The Ankita Lore/ })
    fireEvent.click(jar)
    expect(screen.getByTestId('jar-scene')).toHaveAttribute('data-phase', 'opening')
    fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' })
    await waitFor(() => expect(screen.queryByTestId('jar-scene')).toBeNull())
    expect(screen.getByTestId('playground')).toBeInTheDocument()
    await waitFor(() => expect(jar).toHaveFocus())
    fireEvent.click(screen.getByRole('button', { name: 'Close Playground' }))
    expect(screen.queryByTestId('playground')).toBeNull()
    expect(held()).toBe(false)
    await waitFor(() => expect(opener).toHaveFocus())
  })
  it('goes from the Playground\'s tote to the detour, and has the bag unpack there', async () => {
    const want = vi.fn()
    window.addEventListener('bag:wanted', want)
    render(<><AnkitaDesktop /><section id="bag" tabIndex={-1} /></>)
    ask('playground')
    fireEvent.click(screen.getByRole('button', { name: /^A little detour/ }))
    expect(want).toHaveBeenCalledTimes(1)
    await waitFor(() => expect(screen.queryByTestId('playground')).toBeNull())
    await waitFor(() => expect(document.getElementById('bag')).toHaveFocus())
    expect(held()).toBe(false)
    window.removeEventListener('bag:wanted', want)
  })
  it('saves the resume and opens it', async () => {
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    render(<><AnkitaDesktop /><ProjectLayer /></>)
    ask('resume')
    expect(await screen.findByTestId('deck-stage')).toBeInTheDocument()
    expect(click).toHaveBeenCalledTimes(1)
    click.mockRestore()
    fireEvent.click(screen.getByRole('button', { name: 'Close project' }))
  })
})

describe('shortcuts at the end of the page', () => {
  it('folds its three lists away on a small screen, one open at a time', () => {
    render(<Closing />)
    const head = (name: string) => screen.getByRole('button', { name })
    for (const name of ['Quick Links', 'Folders', 'Contact Me']) expect(head(name)).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(head('Quick Links'))
    expect(head('Quick Links')).toHaveAttribute('aria-expanded', 'true')
    fireEvent.click(head('Contact Me'))
    expect(head('Quick Links')).toHaveAttribute('aria-expanded', 'false')
    const end = screen.getByRole('contentinfo')
    expect(end.querySelector('.closing-mark')).toHaveTextContent('Ankita Pahwa')
    expect(end.querySelector('.closing-mark [data-logo]')).not.toBeNull()
    const [copyright, credit] = end.querySelectorAll('.closing-bar > p')
    expect(copyright).toHaveTextContent(/^Copyright © \d{4} Ankita Pahwa\. All rights reserved\.$/)
    expect(credit).toHaveTextContent('Built with ❤️ by @beingdheet')
    const maker = screen.getByRole('link', { name: '@beingdheet' })
    expect(maker).toHaveAttribute('href', 'https://www.instagram.com/beingdheet')
    expect(maker).toHaveAttribute('target', '_blank')
  })
  it('leads to every section, and opens every folder right there', async () => {
    const plain = window.matchMedia
    window.matchMedia = (q) => ({ ...plain(q), matches: q.includes('900px') })
    const left = vi.fn()
    window.addEventListener('desktop:leave', left)
    try {
      const alone = render(<Closing />)
      fireEvent.click(screen.getByRole('button', { name: 'Behind the Frames' }))
      expect((left.mock.calls[0]![0] as CustomEvent).detail).toBe('photos')
      alone.unmount()
      render(<><AnkitaDesktop /><Closing /></>)
      const end = screen.getByRole('contentinfo')
      expect(end.querySelectorAll('[data-folder]')).toHaveLength(DESKTOP_APPS.length)
      const about = end.querySelector<HTMLElement>('[data-folder=about]')!
      about.focus()
      fireEvent.click(about)
      fireEvent.click(await screen.findByRole('button', { name: 'Close About Ankita' }))
      await waitFor(() => expect(about).toHaveFocus())
    } finally {
      window.removeEventListener('desktop:leave', left)
      window.matchMedia = plain
    }
  })
})
