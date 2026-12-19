import { SHAPES, type DoodleName, type Shape } from './shapes'
import './Doodle.css'

/** One little drawing. Always decoration: the words around it say everything. */
export function Doodle({ name, className = '' }: { name: DoodleName; className?: string }) {
  const { dab, strokes }: Shape = SHAPES[name]
  return (
    <svg viewBox="0 0 48 48" className={`doodle ${className}`} data-doodle={name} aria-hidden focusable="false">
      {dab && <path className="doodle-dab" d={dab.d} fill={dab.fill} />}
      {strokes.map((s) => <path key={s.d} d={s.d} stroke={s.pen} strokeWidth={s.width ?? 2.4} />)}
    </svg>
  )
}
