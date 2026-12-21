import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { PagedSheet } from './PagedSheet'

// jsdom lays nothing out, so this stands in for a laptop: a sheet whose words take
// `columns` columns when its writing area has a fixed height, or `card` px in one
let columns = 1
let card = 400
const size = (name: string, get: (el: HTMLElement) => number) =>
  vi.spyOn(HTMLElement.prototype, name as 'offsetHeight', 'get').mockImplementation(function (this: HTMLElement) { return get(this) })
beforeEach(() => {
  // well after the page opened: a scroll in its first moments is ignored
  vi.spyOn(performance, 'now').mockReturnValue(60_000)
  const box = (el: HTMLElement) => parseFloat(el.style.height) || card - 100
  size('clientWidth', (el) => (el.className === 'paged' ? 1180 : el.className === 'paged-flow' ? 1000 : 0))
  size('clientHeight', (el) => (el.className === 'paged' ? 720 : 0))
  size('offsetWidth', (el) => parseFloat(el.style.width) || 0)
  size('offsetHeight', (el) => (el.className === 'paged-box' ? box(el) : el.className.startsWith('paged-sheet') ? box(el.querySelector<HTMLElement>('.paged-box')!) + 100 : 0))
  vi.spyOn(Element.prototype, 'scrollWidth', 'get').mockImplementation(function (this: Element) { return this.className === 'paged-flow' ? columns * 500 : 0 })
})
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const show = () => render(<div role="dialog"><PagedSheet doodles={['star', 'heart']}><p>Words <a href="#there">and a link</a></p></PagedSheet></div>)
const sheet = () => screen.getByTestId('paged-sheet')
const turned = () => fireEvent.animationEnd(screen.getByTestId('paged-turn'))

describe('PagedSheet', () => {
  it('is an upright card while the words fit on one', () => {
    show()
    expect(sheet().dataset.shape).toBe('portrait')
    expect(sheet().style.width).toBe('680px')
    expect(screen.queryByRole('button')).toBeNull()
  })
  it('turns landscape by itself when they do not, with everything on show', () => {
    card = 1300
    columns = 2
    show()
    expect(sheet().dataset.shape).toBe('landscape')
    expect(sheet().style.width).toBe('1172px')
    expect(screen.queryByRole('button', { name: 'Next page' })).toBeNull()
  })
  it('turns pages instead of scrolling when a spread is not enough', () => {
    card = 3000
    columns = 4
    show()
    const next = screen.getByRole('button', { name: 'Next page' })
    const back = screen.getByRole('button', { name: 'Previous page' })
    expect(screen.getByRole('status')).toHaveTextContent('Page 1 / of 2')
    expect(back).toHaveAttribute('aria-disabled', 'true')
    fireEvent.click(next)
    // one page at a time: a second press while it is in the air does nothing
    fireEvent.click(next)
    turned()
    expect(screen.queryByTestId('paged-turn')).toBeNull()
    expect(screen.getByRole('status')).toHaveTextContent('Page 2 / of 2')
    expect(next).toHaveAttribute('aria-disabled', 'true')
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'ArrowLeft' })
    turned()
    expect(screen.getByRole('status')).toHaveTextContent('Page 1 / of 2')
    fireEvent.wheel(next, { deltaY: 90 })
    turned()
    expect(screen.getByRole('status')).toHaveTextContent('Page 2 / of 2')
    fireEvent.touchStart(next, { touches: [{ clientX: 40, clientY: 100 }] })
    fireEvent.touchEnd(next, { changedTouches: [{ clientX: 220, clientY: 110 }] })
    turned()
    expect(screen.getByRole('status')).toHaveTextContent('Page 1 / of 2')
  })
  it('turns on a tap: the right of the sheet goes on, the left back, and a link stays a link', () => {
    card = 3000
    columns = 4
    show()
    vi.spyOn(sheet(), 'getBoundingClientRect').mockReturnValue(({ left: 0, top: 0, right: 1000, bottom: 600, width: 1000, height: 600, x: 0, y: 0, toJSON() {} }) as DOMRect)
    const status = screen.getByRole('status')
    const words = () => screen.getByText(/^Words/)
    // nothing before the first page
    fireEvent.click(words(), { clientX: 300 })
    expect(screen.queryByTestId('paged-turn')).toBeNull()
    fireEvent.click(words(), { clientX: 800 })
    turned()
    expect(status).toHaveTextContent('Page 2 / of 2')
    fireEvent.click(screen.getByText('and a link'), { clientX: 300 })
    expect(screen.queryByTestId('paged-turn')).toBeNull()
    fireEvent.click(words(), { clientX: 300 })
    turned()
    expect(status).toHaveTextContent('Page 1 / of 2')
  })
  it('keeps its drawings out of the way of screen readers', () => {
    show()
    const drawings = document.querySelectorAll('[data-doodle]')
    expect(drawings.length).toBe(2)
    for (const d of drawings) expect(d).toHaveAttribute('aria-hidden', 'true')
  })
})
