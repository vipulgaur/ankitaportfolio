import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { PROJECTS, deckOf, noteOf } from '../../content/projects'
import { ProjectCover } from './ProjectCover'
import { ProjectLayer } from './ProjectLayer'
import { journey } from './journey'

/** Every picture asked for, so a test can tell when a deck starts to load. */
let asked: string[] = []
beforeEach(() => {
  asked = []
  vi.stubGlobal('Image', class {
    onload: (() => void) | null = null
    set src(url: string) {
      asked.push(url)
      queueMicrotask(() => this.onload?.())
    }
  })
  // jsdom has no pointer events: a mouse event that says where it was is enough here
  vi.stubGlobal('PointerEvent', class extends MouseEvent {
    pointerId: number
    pointerType: string
    constructor(type: string, init: PointerEventInit = {}) {
      super(type, init)
      this.pointerId = init.pointerId ?? 1
      this.pointerType = init.pointerType ?? 'mouse'
    }
  })
})
afterEach(() => {
  journey.closeDeck()
  journey.closeNote()
  cleanup()
  vi.unstubAllGlobals()
})

const index = () => render(<><ProjectLayer />{PROJECTS.map((p) => <ProjectCover key={p.id} project={p} />)}</>)
const cover = (name: string) => screen.getAllByRole('button', { hidden: true }).find((b) => b.className === 'project-cover' && b.textContent!.includes(name))!

describe('project journey', () => {
  it.each(PROJECTS)('$name: cover, note, deck and back', async (p) => {
    index()
    const opener = cover(p.name)
    fireEvent.focus(opener)
    fireEvent.mouseEnter(opener)
    expect(screen.queryByRole('dialog')).toBeNull()
    opener.focus()
    fireEvent.click(opener)
    const last = noteOf(p.id).blocks.at(-1)!.p!
    const view = screen.getByRole('button', { name: 'Continue' })
    // Continue comes straight after her last paragraph
    expect(view.previousElementSibling).toHaveTextContent(last.replace(/\s+/g, ' '))
    // while the note is read, only its deck's first page is fetched
    expect(asked).toEqual([`/media/decks/${p.id}/01.webp`])
    fireEvent.click(view)
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(`Page 1 of ${deckOf(p.id).pages}`), { timeout: 3000 })
    // the deck opens on that page without fetching it again, and gets the next two ready
    await waitFor(() => expect(asked).toEqual([1, 2, 3].map((n) => `/media/decks/${p.id}/0${n}.webp`)))
    fireEvent.click(screen.getByRole('button', { name: 'Close project' }))
    await waitFor(() => expect(screen.getByRole('button', { name: 'Continue' })).toHaveFocus())
    fireEvent.click(screen.getByRole('button', { name: 'Close note' }))
    await waitFor(() => expect(opener).toHaveFocus())
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('reads a deck to its end and stops there', async () => {
    index()
    journey.openDeck('uppercase')
    const next = await screen.findByRole('button', { name: 'Next page' })
    expect(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled()
    for (let n = 2; n <= 12; n++) {
      fireEvent.click(next)
      await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(`Page ${n} of 12`))
    }
    expect(next).toBeDisabled()
    fireEvent.change(screen.getByRole('combobox'), { target: { value: '5' } })
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Page 5 of 12'))
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'ArrowLeft' })
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Page 4 of 12'))
  })

  it('turns one page per scroll gesture, and none while a page is in the air', async () => {
    index()
    act(() => journey.openDeck('toothsi'))
    const stage = await screen.findByTestId('deck-stage')
    for (let i = 0; i < 6; i++) fireEvent.wheel(stage, { deltaY: 60 })
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Page 2 of 12'))
    // pinching a trackpad zooms; it must not turn anything
    fireEvent.wheel(stage, { deltaY: 400, ctrlKey: true })
    expect(screen.getByRole('status')).toHaveTextContent('Page 2 of 12')
  })

  it('turns forward with a tap on the right of the page, back with a tap on the left', async () => {
    index()
    act(() => journey.openDeck('athena-education'))
    const stage = await screen.findByTestId('deck-stage')
    const page = stage.querySelector<HTMLElement>('.deck-fit')!
    vi.spyOn(page, 'getBoundingClientRect').mockReturnValue({ left: 100, right: 1100, top: 50, bottom: 613, width: 1000, height: 563, x: 100, y: 50, toJSON() {} })
    const status = () => screen.getByRole('status')
    const back = () => stage.querySelector('.deck-tap-back')!
    const next = () => stage.querySelector('.deck-tap-next')!
    const tap = (on: Element, x: number, y = 300) => {
      fireEvent.pointerDown(on, { clientX: x, clientY: y })
      fireEvent.pointerUp(on, { clientX: x, clientY: y })
    }
    // nothing to go back to yet
    expect(back()).toHaveAttribute('data-off')
    tap(back(), 300)
    expect(status()).toHaveTextContent('Page 1 of 12')
    tap(next(), 900)
    await waitFor(() => expect(status()).toHaveTextContent('Page 2 of 12'))
    tap(next(), 1000)
    await waitFor(() => expect(status()).toHaveTextContent('Page 3 of 12'))
    tap(back(), 200)
    await waitFor(() => expect(status()).toHaveTextContent('Page 2 of 12'))
    // beside the page is not on it
    tap(stage, 40)
    // a swipe turns once, never once more for the tap it ended on
    fireEvent.pointerDown(next(), { clientX: 900, clientY: 300 })
    fireEvent.pointerMove(next(), { clientX: 800, clientY: 300 })
    fireEvent.pointerUp(next(), { clientX: 700, clientY: 300 })
    await waitFor(() => expect(status()).toHaveTextContent('Page 3 of 12'))
    await new Promise((r) => setTimeout(r, 50))
    expect(status()).toHaveTextContent('Page 3 of 12')
    // scrolling still turns it too
    fireEvent.wheel(stage, { deltaY: 120 })
    await waitFor(() => expect(status()).toHaveTextContent('Page 4 of 12'))
  })

  it('in the open book, lifts the right-hand page over to the left, and the left-hand page back to the right', async () => {
    const plain = window.matchMedia
    window.matchMedia = (q) => ({ ...plain(q), matches: q.includes('aspect-ratio') })
    try {
      index()
      act(() => journey.openDeck('toothsi'))
      fireEvent.animationEnd(await screen.findByTestId('deck-cover'))
      const stage = screen.getByTestId('deck-stage')
      const page = stage.querySelector<HTMLElement>('.deck-fit')!
      vi.spyOn(page, 'getBoundingClientRect').mockReturnValue({ left: 0, right: 1200, top: 0, bottom: 675, width: 1200, height: 675, x: 0, y: 0, toJSON() {} })
      const tap = (x: number) => {
        fireEvent.pointerDown(page, { clientX: x, clientY: 300 })
        fireEvent.pointerUp(page, { clientX: x, clientY: 300 })
      }
      tap(1000)
      const forward = await screen.findByTestId('deck-turn')
      expect(forward).not.toHaveClass('paper-turn-back')
      fireEvent.animationEnd(forward)
      await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Page 2 of 12'))
      tap(200)
      const backward = await screen.findByTestId('deck-turn')
      expect(backward).toHaveClass('paper-turn-back')
      fireEvent.animationEnd(backward)
      await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Page 1 of 12'))
    } finally {
      window.matchMedia = plain
    }
  })

  it('keeps the visitor\'s place when they tap beside the deck', async () => {
    index()
    act(() => journey.openDeck('rendvo'))
    await screen.findByTestId('deck-stage')
    fireEvent.pointerDown(document.querySelector('.deck-backdrop')!)
    expect(screen.getByTestId('deck-stage')).toBeInTheDocument()
  })

  it('lays the resume open as a book, both pages side by side', async () => {
    const plain = window.matchMedia
    window.matchMedia = (q) => ({ ...plain(q), matches: q.includes('aspect-ratio') })
    try {
      index()
      act(() => journey.openDeck('resume'))
      fireEvent.animationEnd(await screen.findByTestId('deck-cover'))
      const stage = screen.getByTestId('deck-stage')
      expect([...stage.querySelectorAll('img')].map((i) => i.getAttribute('src'))).toEqual(['/media/resume/01.webp', '/media/resume/02.webp'])
      expect(screen.getByRole('status')).toHaveTextContent('2 pages · My Resume')
      expect(screen.queryByRole('button', { name: 'Next page' })).toBeNull()
      expect(screen.getByRole('link', { name: 'Save the PDF' })).toHaveAttribute('download', 'Ankita-Pahwa-Resume-2026.pdf')
      fireEvent.click(screen.getByRole('button', { name: 'Close project' }))
      // a deck on the same screen keeps its landscape slide, across both halves
      act(() => journey.openDeck('uppercase'))
      fireEvent.animationEnd(await screen.findByTestId('deck-cover'))
      expect(screen.getByTestId('deck-stage').style.aspectRatio).toBe(String(2200 / 1238))
      expect([...screen.getByTestId('deck-stage').querySelectorAll('img')].map((i) => i.getAttribute('src'))).toEqual(['/media/decks/uppercase/01.webp', '/media/decks/uppercase/01.webp'])
    } finally {
      window.matchMedia = plain
    }
  })
})
