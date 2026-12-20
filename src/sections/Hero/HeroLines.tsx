// The two things she says while she looks for her laptop, placed where she is in the
// picture: one line typed out beside her bag, and a small handwritten one at her face.
// Both are real text; sizes are in em, so the caller sets one font size for the whole.
import { HERO_CUES } from './heroCues'
import './HeroLines.css'

const IDEAS = ['I make ideas happen', 'and stories matter.']
/** How long the caret stays after the last letter, in letters. */
const REST = 14

export function TypedLine({ fontSize }: { fontSize: number | string }) {
  return (
    <p data-typed className="typed-line" style={{ fontSize }}>
      <span className="sr-only">{IDEAS.join(' ')}</span>
      <span aria-hidden>
        {IDEAS.map((line) => (
          <span key={line} className="typed-row">
            {[...line].map((c, i) => <span key={i} data-type-char>{c}</span>)}
          </span>
        ))}
      </span>
    </p>
  )
}

/** What she says while she searches: plain handwriting, nothing behind it. */
export function SpeechBubble({ fontSize }: { fontSize: number }) {
  return (
    <div data-laptop-note className="hero-laptop-note" style={{ fontSize }}>
      <p>WAIT, let me find <span>my laptop &amp; show you</span></p>
    </div>
  )
}

/** The laptop note's whole life on the film's timeline: in as she starts to search,
 *  out as the laptop leaves her hands. */
export function animateLaptopNote(timeline: gsap.core.Timeline, note: gsap.TweenTarget) {
  return timeline
    .fromTo(note, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out' }, HERO_CUES.laptopSearchNote)
    .to(note, { opacity: 0, duration: 0.25, ease: 'power1.out' }, HERO_CUES.laptopThrow)
}

/** Types a TypedLine: `n` is how many letters are out, so a timeline can run it
 *  forwards, backwards or straight to the end. Every letter keeps its place. */
export function typist(line: Element) {
  const chars = [...line.querySelectorAll('[data-type-char]')]
  const end = chars.length + REST
  let shown = end
  return {
    end,
    get n() {
      return shown
    },
    set n(v: number) {
      const next = Math.round(v)
      if (next === shown) return
      shown = next
      const last = Math.min(next, chars.length) - 1
      chars.forEach((c, i) => {
        c.toggleAttribute('data-off', i > last)
        c.toggleAttribute('data-caret', i === last && next < end)
      })
    },
  }
}
