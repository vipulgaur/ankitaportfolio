// Hand-drawn layer over the video (stage px): the note and arrow into the bag,
// question marks while she searches, the tripod's trail, stars, and two small
// annotations. Strokes are revealed with DrawSVG on the video timeline.
import { TRIPOD_PATH, pathAt } from './heroCoordinates'

const INK = 'var(--color-aqua-deep)'

/** A smooth path through the tripod's measured flight. */
const tripodTrail = (() => {
  const pts = []
  for (let t = 5.0; t <= 5.62; t += 0.03) pts.push(pathAt(TRIPOD_PATH, t))
  return 'M ' + pts.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' L ')
})()

const QUESTION = 'M -12 -14 C -12 -30, 14 -30, 14 -14 C 14 -2, 0 0, 0 12'
const STAR = 'M 0 -16 L 3.5 -3.5 L 16 0 L 3.5 3.5 L 0 16 L -3.5 3.5 L -16 0 L -3.5 -3.5 Z'

export function HeroDoodles() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <svg viewBox="0 0 1920 1080" className="absolute inset-0 h-full w-full overflow-visible" fill="none">
        {/* Act I: arrow from the note into the tote */}
        <g data-doodle-note>
          <path data-draw="note" d="M 872 690 C 822 694, 770 708, 724 738" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
          <path data-draw="note" d="M 746 720 L 722 740 L 750 744" stroke={INK} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        </g>
        {/* Act I: question marks around her head */}
        <g data-doodle-search>
          {[
            [646, 262, 1.15, -8],
            [722, 330, 0.8, 12],
            [596, 200, 0.7, -16],
          ].map(([x, y, s, r], i) => (
            <g key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
              <path data-draw="search" d={QUESTION} stroke={INK} strokeWidth={3.4 / s} strokeLinecap="round" />
              <circle data-pop="search" cx="0" cy="26" r={3.4 / s} fill={INK} />
            </g>
          ))}
          <path data-pop="search" d={STAR} transform="translate(470 214) scale(0.7)" fill="var(--color-lemon)" />
        </g>
        {/* Act III: the tripod's trail and the stars it leaves */}
        <path data-draw="trail" d={tripodTrail} stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeDasharray="0" opacity="0.55" />
        <g data-doodle-stars>
          {[
            [1650, 236, 0.6, INK],
            [1886, 262, 0.85, 'var(--color-lemon)'],
            [1660, 524, 0.55, INK],
            [1890, 462, 0.7, 'var(--color-lemon)'],
          ].map(([x, y, s, c], i) => (
            <path key={i} data-pop="stars" d={STAR} transform={`translate(${x} ${y}) scale(${s})`} fill={c as string} />
          ))}
        </g>
        {/* Act V: arrow from the annotation up to the screen */}
        <path data-draw="laptop" d="M 1652 690 C 1632 668, 1608 654, 1570 644" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
        <path data-draw="laptop" d="M 1590 632 L 1568 644 L 1590 658" stroke={INK} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>

      <p
        data-note
        className="absolute w-[330px] -rotate-6 font-hand leading-[1.05] text-aqua-deep"
        style={{ left: 884, top: 610, fontSize: 40 }}
      >
        currently looking for my next big idea…
      </p>
      <p data-note-name className="absolute rotate-[-5deg] font-hand text-aqua-deep" style={{ left: 594, top: 300, fontSize: 36 }}>
        hi, that's me!
      </p>
      <p
        data-note-laptop
        className="absolute w-[170px] rotate-[-4deg] font-hand leading-[1.05] text-aqua-deep"
        style={{ left: 1600, top: 690, fontSize: 34 }}
      >
        my whole world is in here
      </p>
    </div>
  )
}
