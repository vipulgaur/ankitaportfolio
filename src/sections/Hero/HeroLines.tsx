// The two things she says while she looks for her laptop, placed where she is in the
// picture: one line typed out beside her bag, and a speech bubble at her face. Both
// are real text; sizes are in em, so the caller sets one font size for the whole.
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

/** Her speech bubble; the tail ends at her mouth. */
export function SpeechBubble({ fontSize }: { fontSize: number }) {
  return (
    <div data-laptop-note className="hero-bubble" style={{ fontSize }}>
      <svg aria-hidden viewBox="0 0 60 44" className="hero-bubble-tail"><path d="M60 2C44 20 24 31 1 34C23 43 46 42 60 36Z" /></svg>
      <p>WAIT, let me find <span>my laptop &amp; show you</span></p>
    </div>
  )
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
