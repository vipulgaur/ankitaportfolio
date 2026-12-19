import type { ReactNode } from 'react'
import './PaperTurn.css'

/** The sheet is cut into strips, each hinged on the one before, so it bends like paper. */
const STRIPS = 10

function Strip({ at, front, back }: { at: number; front: ReactNode; back: ReactNode }) {
  const left = (n: number) => `calc(${-100 * n}% + ${0.7 * n}px)`
  return (
    <div className="paper-strip">
      <div className="paper-face"><div style={{ left: left(at) }}>{front}</div></div>
      <div className="paper-face paper-face-back"><div style={{ left: left(STRIPS - 1 - at) }}>{back}</div></div>
      {at < STRIPS - 1 && <Strip at={at + 1} front={front} back={back} />}
    </div>
  )
}

/**
 * One turning page: `front` is the right-hand page being lifted, `back` the
 * left-hand page it becomes. Going back plays the same sheet in reverse.
 */
export function PaperTurn({ front, back, backwards, testId, onDone }: { front: ReactNode; back: ReactNode; backwards: boolean; testId?: string; onDone: () => void }) {
  return (
    <div
      className={`paper-turn ${backwards ? 'paper-turn-back' : ''}`}
      data-testid={testId}
      aria-hidden="true"
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) onDone()
      }}
    >
      <Strip at={0} front={front} back={back} />
    </div>
  )
}
