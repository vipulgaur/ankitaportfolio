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
})
afterEach(() => {
  journey.closeDeck()
  journey.closeNote()
  cleanup()
  vi.unstubAllGlobals()
})

const index = () => render(<><ProjectLayer />{PROJECTS.map((p, i) => <ProjectCover key={p.id} project={p} number={i + 1} />)}</>)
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
    const view = screen.getByRole('button', { name: 'View Project' })
    // View Project comes straight after her last paragraph
    expect(view.previousElementSibling).toHaveTextContent(last.replace(/\s+/g, ' '))
    expect(asked).toEqual([])
    fireEvent.click(view)
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(`Page 1 of ${deckOf(p.id).pages}`), { timeout: 3000 })
    await waitFor(() => expect(asked).toEqual([`/media/decks/${p.id}/01.webp`, `/media/decks/${p.id}/02.webp`]))
    fireEvent.click(screen.getByRole('button', { name: 'Close project' }))
    await waitFor(() => expect(screen.getByRole('button', { name: 'View Project' })).toHaveFocus())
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
