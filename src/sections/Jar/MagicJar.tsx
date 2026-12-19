// How the jar looks wherever it stands: lit from inside, rays turning behind it,
// a shine crossing the glass, and a fast little tremble, as if the letters can't
// wait. It never opens by itself. Jar.css does the moving; `state` picks the mood.
import { JarArt } from './JarArt'
import './Jar.css'

export type JarState = 'closed' | 'opening' | 'open' | 'closing'

/** Four-pointed sparkles round the glass: left %, top %, size %, seconds late. */
const SPARKS: [number, number, number, number][] = [
  [-13, 30, 13, 0], [104, 20, 16, 0.5], [-5, 74, 9, 1.1], [111, 62, 10, 1.6], [10, 1, 9, 0.8], [93, 91, 8, 2.1], [84, -5, 8, 1.4],
]

export function MagicJar({ state = 'closed' }: { state?: JarState }) {
  return (
    <span className="magic-jar" data-state={state} aria-hidden>
      <span className="jar-glow" />
      <span className="jar-rays" />
      <span className="jar-tremble">
        <JarArt open={state === 'opening' || state === 'open'} empty={state === 'open'} />
      </span>
      {SPARKS.map(([x, y, size, late]) => (
        <svg key={`${x}${y}`} viewBox="0 0 24 24" className="jar-spark" style={{ left: `${x}%`, top: `${y}%`, width: `${size}%`, animationDelay: `${-late}s` }}>
          <path d="M12 0c1 7.4 4.6 11 12 12-7.4 1-11 4.6-12 12-1-7.4-4.6-11-12-12 7.4-1 11-4.6 12-12Z" />
        </svg>
      ))}
    </span>
  )
}
