import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AboutBook, ABOUT_PAGES } from './AboutBook'
import { DESKTOP_APPS, appById } from './desktopApps'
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
  it('exposes exactly the ten requested folders and preserves legacy entry points', () => {
    expect(DESKTOP_APPS.map((app) => app.title)).toEqual(['About Ankita', 'Brand Thinking', 'Social Media Strategy & Management', 'Communication & Creative Strategy', 'Hosting & Interviews', 'Creator Portfolio', 'Podcast Production', 'Hire me', 'Find me online', 'TMI *wink*'])
    expect(appById('timeline')?.id).toBe('about')
    expect(appById('random-things')?.id).toBe('playground')
    expect(appById('brain')?.id).toBe('playground')
  })
})
