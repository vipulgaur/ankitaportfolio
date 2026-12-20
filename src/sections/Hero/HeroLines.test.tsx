import { cleanup, render } from '@testing-library/react'
import gsap from 'gsap'
import { afterEach, expect, it } from 'vitest'
import { SpeechBubble, TypedLine, typist } from './HeroLines'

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
