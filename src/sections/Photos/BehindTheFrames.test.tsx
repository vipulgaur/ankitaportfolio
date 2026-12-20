/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { cleanup, createEvent, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import gsap from 'gsap'
import { BehindTheFrames } from './BehindTheFrames'

let frames: ((time: number, ms: number) => void)[] = []
beforeEach(() => {
  frames = []
  vi.stubGlobal('IntersectionObserver', class {
    tell: (entries: object[]) => void
    constructor(tell: (entries: object[]) => void) { this.tell = tell }
    observe(target: Element) { this.tell([{ isIntersecting: true, target }]) }
    disconnect() {}
  })
  vi.spyOn(gsap.ticker, 'add').mockImplementation(((run: (time: number, ms: number) => void) => void frames.push(run)) as never)
  vi.spyOn(gsap.ticker, 'remove').mockImplementation(() => {})
  // a screen 1000 px wide, over a row 5000 px long
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(1000)
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(5000)
})
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})
const row = () => {
  for (let i = 0; i < 200; i++) frames.at(-1)!(0, 16)
  return Math.abs(Number(/translate3d\(([-\d.]+)px/.exec(document.querySelector<HTMLElement>('.frames-track')!.style.transform)![1]))
}

it('is one screen high, and leaves scrolling up and down to the page', () => {
  expect(/^\.frames \{[^}]*height: ([^;]+);/m.exec(readFileSync('src/sections/Photos/Photos.css', 'utf8'))![1]).toBe('100svh')
  render(<BehindTheFrames />)
  const stage = document.querySelector('.frames-stage')!
  const down = createEvent.wheel(stage, { deltaY: 240, deltaX: 12 })
  fireEvent(stage, down)
  expect(down.defaultPrevented).toBe(false)
  expect(row()).toBe(0)
})

it('moves the album sideways by the arrows and a sideways swipe, up to its two ends', () => {
  render(<BehindTheFrames />)
  const [back, on] = [screen.getByRole('button', { name: 'Earlier photos' }), screen.getByRole('button', { name: 'More photos' })]
  expect(back).toBeDisabled()
  fireEvent.click(on)
  expect(row()).toBe(720)
  expect(back).toBeEnabled()
  const stage = document.querySelector('.frames-stage')!
  const across = createEvent.wheel(stage, { deltaX: 100, deltaY: 4 })
  fireEvent(stage, across)
  expect(across.defaultPrevented).toBe(true)
  expect(row()).toBe(820)
  for (let i = 0; i < 6; i++) fireEvent.click(on)
  expect(row()).toBe(4000)
  expect(on).toBeDisabled()
})
