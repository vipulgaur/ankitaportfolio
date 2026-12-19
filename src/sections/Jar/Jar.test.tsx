import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { LETTERS } from '../../content/letters'
import { JarScene } from './JarScene'
import { ToteJar } from './ToteJar'
import { FOOT, footprint, planLetters } from './plan'

// reduced motion: the same steps without the flights in between
vi.hoisted(() => {
  const base = window.matchMedia
  window.matchMedia = (q) => ({ ...base(q), matches: q.includes('reduced-motion') })
})
afterEach(cleanup)
const jar = () => screen.getByRole('button', { name: /Do not open/ })
const letters = () => screen.queryAllByRole('button', { name: /^Open letter/ })
const settled = (phase: string) => waitFor(() => expect(screen.getByTestId('jar-scene')).toHaveAttribute('data-phase', phase))

describe('the jar among the things from the bag', () => {
  const home = { x: 500, y: 200, w: 180 }
  const tote = (patch: object) => <ToteJar home={home} out settled aside={false} onPause={() => {}} {...patch} />
  it('can only be opened once everything is out and nothing else is being looked at', () => {
    const { rerender } = render(tote({ settled: false }))
    expect(jar()).toBeDisabled()
    rerender(tote({ aside: true }))
    expect(jar()).toBeDisabled()
    rerender(tote({}))
    expect(jar()).toBeEnabled()
    expect(screen.queryByTestId('jar-scene')).toBeNull()
  })
  it('lets the letters out on that one tap, holds the bag still meanwhile, and goes back', async () => {
    const onPause = vi.fn()
    render(tote({ onPause }))
    fireEvent.click(jar())
    expect(screen.getByTestId('jar-scene')).toHaveAttribute('data-entry', 'tote')
    expect(letters()).toHaveLength(10)
    expect(onPause).toHaveBeenLastCalledWith(true)
    await settled('open')
    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(onPause).toHaveBeenLastCalledWith(false)
    await waitFor(() => expect(jar()).toHaveFocus())
    expect(screen.queryByTestId('jar-scene')).toBeNull()
  })
})

describe('the jar', () => {
  it.each(['lore', 'tote'] as const)('%s: none out before, ten after, however often it is tapped, and each keeps its line', async (entry) => {
    render(<JarScene entry={entry} />)
    expect(letters()).toHaveLength(0)
    for (let i = 0; i < 6; i++) fireEvent.click(jar())
    expect(letters()).toHaveLength(10)
    await settled('open')
    expect(letters()).toHaveLength(10)
    for (const l of LETTERS) {
      fireEvent.click(screen.getByRole('button', { name: `Open letter ${l.id} of 10` }))
      expect(screen.getByRole('dialog', { name: `Letter ${l.id} of 10` })).toHaveTextContent(l.text)
      fireEvent.keyDown(window, { key: 'Escape' })
      await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    }
    expect(letters()).toHaveLength(10)
    fireEvent.click(screen.getByRole('button', { name: 'Put them back' }))
    await settled('closed')
    expect(letters()).toHaveLength(0)
    expect(jar()).toBeEnabled()
  })

  it.each([[1440, 900], [1178, 704], [1024, 600], [768, 1024], [750, 930], [700, 440], [812, 281], [667, 300], [500, 700], [430, 780], [390, 664], [375, 812], [360, 640], [357, 718], [320, 568], [320, 500]])('lands ten letters clear of each other, the jar and the buttons at %i x %i', (w, h) => {
    const p = planLetters(w, h)
    const size = footprint(p.note.w, p.note.h)
    const boxes = p.spots.map((s) => ({ l: s.x - size.w / 2, r: s.x + size.w / 2, t: s.y - size.h / 2, b: s.y + size.h / 2 }))
    boxes.push({ l: p.open.x, r: p.open.x + p.open.w, t: p.open.y, b: p.open.y + (p.open.w * 4) / 3 })
    for (const [i, a] of boxes.entries()) {
      expect(a.l).toBeGreaterThanOrEqual(0)
      expect(a.r).toBeLessThanOrEqual(w)
      expect(a.t).toBeGreaterThanOrEqual(0)
      expect(a.b).toBeLessThanOrEqual(p.height - FOOT + 1)
      for (const b of boxes.slice(i + 1)) expect(Math.min(a.r, b.r) - Math.max(a.l, b.l) > 1 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 1).toBe(false)
    }
    expect(new Set(p.spots.map((s) => `${s.x},${s.y}`)).size).toBe(10)
    expect(p.note.w).toBeGreaterThan(70)
    // nothing to scroll on any phone, tablet or laptop
    if (h > 500 || w > h) expect(p.height).toBe(h)
  })
})
