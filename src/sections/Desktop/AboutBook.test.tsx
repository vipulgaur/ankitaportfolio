import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AboutBook, ABOUT_PAGES } from './AboutBook'
beforeEach(() => vi.stubGlobal('ResizeObserver', class {
  observe() {}
  disconnect() {}
}))
afterEach(() => { cleanup(); vi.unstubAllGlobals() })
function openBook() {
  render(<AboutBook />)
  fireEvent.click(screen.getByRole('button', { name: /^OPEN$/ }))
  fireEvent.animationEnd(screen.getByTestId('about-book-cover'))
}
describe('About Ankita book', () => {
  it('opens only after the greeting and OPEN action', () => {
    render(<AboutBook />)
    expect(screen.getByText('HI BUTTERCUP!')).toBeInTheDocument()
    expect(screen.queryByTestId('about-book')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: /^OPEN$/ }))
    expect(screen.getByTestId('about-book-cover')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Next biography page' })).toBeDisabled()
    fireEvent.animationEnd(screen.getByTestId('about-book-cover'))
    expect(screen.getByRole('button', { name: 'Next biography page' })).toBeEnabled()
  })
  it('keeps all biography pages in order, locks turns and stops at the ends', () => {
    openBook()
    expect(screen.getByRole('button', { name: 'Previous biography page' })).toBeDisabled()
    for (let index = 0; index < ABOUT_PAGES.length; index++) {
      expect(screen.getByRole('status')).toHaveTextContent(`Page ${index + 1} of 6`)
      for (const text of ABOUT_PAGES[index]!.paragraphs) expect(within(screen.getByTestId('about-book')).getByText(text)).toBeInTheDocument()
      if (index < ABOUT_PAGES.length - 1) {
        fireEvent.click(screen.getByRole('button', { name: 'Next biography page' }))
        expect(screen.getByRole('button', { name: 'Next biography page' })).toBeDisabled()
        fireEvent.animationEnd(screen.getByTestId('about-book-turn'))
      }
    }
    expect(screen.getByRole('button', { name: 'Next biography page' })).toBeDisabled()
    expect(screen.getAllByRole('listitem')).toHaveLength(9)
    fireEvent.click(screen.getByRole('button', { name: 'Previous biography page' }))
    fireEvent.animationEnd(screen.getByTestId('about-book-turn'))
    expect(screen.getByRole('status')).toHaveTextContent('Page 5 of 6')
    fireEvent.click(screen.getByRole('button', { name: 'Read from the beginning' }))
    fireEvent.animationEnd(screen.getByTestId('about-book-cover'))
    expect(screen.getByRole('status')).toHaveTextContent('Page 1 of 6')
  })
  it('turns on a tap too: the right page goes on, the left page back', () => {
    openBook()
    const stage = screen.getByTestId('about-book')
    vi.spyOn(stage, 'getBoundingClientRect').mockReturnValue(({ left: 0, top: 0, right: 1000, bottom: 600, width: 1000, height: 600, x: 0, y: 0, toJSON() {} }) as DOMRect)
    const status = screen.getByRole('status')
    // nothing comes before the first page
    fireEvent.click(stage, { clientX: 200 })
    expect(screen.queryByTestId('about-book-turn')).toBeNull()
    expect(stage.querySelector('.tap-arrow-back')).toBeNull()
    expect(stage.querySelector('.tap-arrow-next')).not.toBeNull()
    fireEvent.click(within(stage).getByText(ABOUT_PAGES[0]!.title), { clientX: 800 })
    // one turn at a time
    fireEvent.click(stage, { clientX: 800 })
    fireEvent.animationEnd(screen.getByTestId('about-book-turn'))
    expect(status).toHaveTextContent('Page 2 of 6')
    fireEvent.click(stage, { clientX: 200 })
    expect(screen.getByTestId('about-book-turn')).toHaveClass('paper-turn-back')
    fireEvent.animationEnd(screen.getByTestId('about-book-turn'))
    expect(status).toHaveTextContent('Page 1 of 6')
  })
  it('has a way down to the tote bag', () => {
    const left = vi.fn()
    window.addEventListener('desktop:leave', left)
    openBook()
    fireEvent.click(screen.getByRole('button', { name: 'A little detour' }))
    expect((left.mock.calls[0]![0] as CustomEvent).detail).toBe('bag')
    window.removeEventListener('desktop:leave', left)
  })
})
