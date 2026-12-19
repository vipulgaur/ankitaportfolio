import { cleanup, fireEvent, render, screen, act, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AnkitaDesktop } from './AnkitaDesktop'

vi.mock('gsap/ScrollTrigger', () => ({ ScrollTrigger: { create: () => ({ kill() {} }), update() {} } }))
vi.mock('gsap', () => ({ default: { registerPlugin() {} } }))
vi.mock('../../lib/useSmoothScroll', () => ({ getLenis: () => null, layoutTop: () => 1000, setScrollNow: vi.fn() }))
vi.mock('./AboutBook', () => ({ AboutBook: () => <p>Biography book</p> }))
vi.mock('./DesktopHome', () => ({ DesktopHome: ({ open }: { open: (id: string) => void }) => <button onClick={() => open('about')}>Open About Ankita</button> }))

afterEach(cleanup)
describe('Desktop mode', () => {
  it('locks page scrolling on entry and restores it only on explicit exit', () => {
    render(<AnkitaDesktop />)
    expect(document.body.style.position).not.toBe('fixed')
    act(() => window.dispatchEvent(new Event('desktop:enter')))
    expect(screen.getByTestId('desktop-mode')).toHaveAttribute('data-active', 'true')
    expect(document.body.style.position).toBe('fixed')
    fireEvent.click(screen.getByRole('button', { name: 'Exit desktop mode' }))
    expect(screen.getByTestId('desktop-mode')).toHaveAttribute('data-active', 'false')
    expect(document.body.style.position).not.toBe('fixed')
    act(() => window.dispatchEvent(new Event('desktop:enter')))
    expect(screen.getByTestId('desktop-mode')).toHaveAttribute('data-active', 'false')
  })
  it('lets a chapter button pass by, and locks again once the visitor scrolls by hand', () => {
    render(<AnkitaDesktop />)
    act(() => {
      window.dispatchEvent(new CustomEvent('desktop:pass', { detail: 5000 }))
      window.dispatchEvent(new Event('desktop:enter'))
    })
    expect(screen.getByTestId('desktop-mode')).toHaveAttribute('data-active', 'false')
    act(() => {
      window.dispatchEvent(new Event('wheel'))
      window.dispatchEvent(new Event('desktop:enter'))
    })
    expect(screen.getByTestId('desktop-mode')).toHaveAttribute('data-active', 'true')
  })
  it('blurs behind the biography and restores the desktop when closed', async () => {
    render(<AnkitaDesktop />)
    // out of sight until the visitor gets there
    act(() => window.dispatchEvent(new Event('desktop:enter')))
    fireEvent.click(screen.getByRole('button', { name: 'Open About Ankita' }))
    expect(screen.getByTestId('desktop-book-blur')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Close About Ankita' }))
    await waitFor(() => expect(screen.queryByTestId('desktop-book-blur')).toBeNull())
    expect(screen.getByTestId('desktop-mode')).toHaveAttribute('data-active', 'true')
  })
})