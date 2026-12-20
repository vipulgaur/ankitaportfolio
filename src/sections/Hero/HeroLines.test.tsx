/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { cleanup, render } from '@testing-library/react'
import gsap from 'gsap'
import { afterEach, describe, expect, it } from 'vitest'
import { HERO_CUES, VIDEO } from './heroCues'
import { HeroDoodles } from './HeroDoodles'
import { SpeechBubble, TypedLine, animateLaptopNote, typist } from './HeroLines'

afterEach(cleanup)
const out = () => [...document.querySelectorAll('[data-type-char]:not([data-off])')].map((c) => c.textContent).join('')

it('types her line letter by letter, and follows the film to any moment of it', () => {
  render(<TypedLine fontSize={40} />)
  const all = 'I make ideas happenand stories matter.'
  expect(out()).toBe(all)
  const line = typist(document.querySelector('[data-typed]')!)
  const film = gsap.timeline({ paused: true }).fromTo(line, { n: 0 }, { n: line.end, duration: line.end / 10, ease: 'none' }, 1)
  film.totalTime(0.5)
  expect(out()).toBe('')
  film.totalTime(1.6)
  expect(out()).toBe('I make')
  expect(document.querySelectorAll('[data-caret]')).toHaveLength(1)
  // skipped to the end, then played again from the start
  film.totalTime(film.duration())
  expect(out()).toBe(all)
  expect(document.querySelector('[data-caret]')).toBeNull()
  film.totalTime(0)
  expect(out()).toBe('')
})

it('keeps both lines readable as whole sentences', () => {
  render(<><TypedLine fontSize={40} /><SpeechBubble fontSize={30} /></>)
  expect(document.querySelector('[data-typed] .sr-only')).toHaveTextContent('I make ideas happen and stories matter.')
  expect(document.querySelector('[data-laptop-note]')).toHaveTextContent('WAIT, let me find my laptop & show you')
})

describe('what she says while she searches', () => {
  /** The film's timeline with only this on it, and how visible it is at a moment of the film. */
  const film = () => {
    render(<SpeechBubble fontSize={22} />)
    const note = document.querySelector<HTMLElement>('[data-laptop-note]')!
    const tl = animateLaptopNote(gsap.timeline({ paused: true }), note).to({}, { duration: 0.01 }, VIDEO.duration)
    return (t: number) => {
      tl.totalTime(t)
      return Number(note.style.opacity)
    }
  }
  it('comes in as the search starts, and goes as the laptop leaves her hands', () => {
    expect([HERO_CUES.laptopSearchNote, HERO_CUES.laptopThrow]).toEqual([1.2, 7.54])
    const at = film()
    expect(at(0)).toBe(0)
    expect(at(1.19)).toBe(0)
    expect(gsap.getProperty('[data-laptop-note]', 'y')).toBe(8)
    expect(at(1.55)).toBe(1)
    expect(gsap.getProperty('[data-laptop-note]', 'y')).toBe(0)
    expect(at(HERO_CUES.laptopFound)).toBe(1)
    expect(at(7.5)).toBe(1)
    expect(at(7.65)).toBeGreaterThan(0)
    expect(at(7.65)).toBeLessThan(1)
    expect(at(7.79)).toBe(0)
    expect(at(9)).toBe(0)
    expect(at(VIDEO.duration)).toBe(0)
  })
  it('does the same on a replay', () => {
    const at = film()
    at(VIDEO.duration)
    expect(at(0)).toBe(0)
    expect(at(3)).toBe(1)
    expect(at(8)).toBe(0)
  })
  it('stays hidden when the film is skipped, or never played', () => {
    expect(film()(VIDEO.duration)).toBe(0)
    // before there is a timeline at all
    expect(readFileSync('src/sections/Hero/HeroLines.css', 'utf8')).toMatch(/\.hero-laptop-note \{[^}]*opacity: 0;/)
  })
  it('is plain handwriting, in the place of the question marks', () => {
    render(<><SpeechBubble fontSize={22} /><HeroDoodles /></>)
    expect(document.querySelector('[data-laptop-note] svg')).toBeNull()
    expect(document.querySelector('[data-doodle-search], [data-draw="search"], [data-pop="search"]')).toBeNull()
    // the other drawings are still there
    for (const kept of ['[data-draw="trail"]', '[data-pop="stars"]', '[data-draw="laptop"]', '[data-note-laptop]']) expect(document.querySelector(kept)).not.toBeNull()
  })
})
