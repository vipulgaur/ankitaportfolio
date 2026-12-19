// The "Do not open" jar, up close. One tap: the lid flies off and ten letters come
// out of its mouth to ten planned places, each holding one of Ankita's lines. The
// same scene and the same letters for the tote bag and The Ankita Lore (JarOverlay).
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { RotateCcw, X } from 'lucide-react'
import { LETTERS } from '../../content/letters'
import { useLayer } from '../../lib/layers'
import { MagicJar, type JarState } from './MagicJar'
import { JAR, mouthOf, planLetters, type JarBox, type Plan } from './plan'
import './Jar.css'

const PAPERS = ['#fffdf3', '#fbf0a6', '#d6f1ed']
const LID = 0.35
const FLIGHT = 0.95
const GAP = 0.06
const TOTAL = (LID + FLIGHT + GAP * LETTERS.length) * 1000
const jarPose = (b: JarBox) => ({ x: b.x, y: b.y, scale: b.w / JAR.w })

/** The letter being read, opened out in the middle of the scene. */
type From = { x: number; y: number; scale: number; rotate: number }
function OpenLetter({ letter, from, onClose }: { letter: (typeof LETTERS)[number]; from: From; onClose: () => void }) {
  const still = useReducedMotion()
  useLayer(true, onClose)
  useEffect(() => {
    // before anything else on the page: Esc folds the letter, and only the letter
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' && e.key !== 'Tab') return
      e.preventDefault()
      e.stopPropagation()
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [onClose])
  return (
    <motion.div className="letter-scrim" initial={{ opacity: still ? 1 : 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: still ? 0 : 0.2 } }} onClick={onClose}>
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={`Letter ${letter.id} of ${LETTERS.length}`}
        className="letter-open"
        style={{ backgroundColor: PAPERS[letter.id % PAPERS.length] }}
        initial={still ? false : from}
        animate={{ x: 0, y: 0, scale: 1, rotate: -1.5 }}
        exit={still ? undefined : { ...from, transition: { duration: 0.22, ease: 'easeIn' } }}
        transition={{ type: 'spring', stiffness: 260, damping: 26 }}
        onClick={(e) => e.stopPropagation()}
      >
        <p className="letter-no">{letter.id} / {LETTERS.length}</p>
        <p className="letter-text">{letter.text}</p>
        <button type="button" autoFocus className="letter-close" aria-label="Fold the letter" onClick={onClose}><X size={20} aria-hidden /></button>
      </motion.div>
    </motion.div>
  )
}

export function JarScene({ entry, origin, autoOpen = false, leaving = null, onClose }: {
  entry: 'lore' | 'tote'
  /** Where the jar was on the page, so it carries on from there. */
  origin?: JarBox
  autoOpen?: boolean
  /** On its way out: the jar goes back to this place, or just fades. */
  leaving?: JarBox | true | null
  onClose?: () => void
}) {
  const still = useReducedMotion()
  const scene = useRef<HTMLDivElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const jar = useRef<HTMLButtonElement>(null)
  const notes = useRef(new Map<number, HTMLButtonElement>())
  const [size, setSize] = useState<{ w: number; h: number } | null>(null)
  const [phase, setPhase] = useState<JarState>(autoOpen ? 'opening' : 'closed')
  /** The open letter, and the spot it was picked up from. */
  const [reading, setReading] = useState<{ id: number; from: From } | null>(null)

  useLayoutEffect(() => {
    const el = scene.current!
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight })
    measure()
    const watch = new ResizeObserver(measure)
    watch.observe(el)
    return () => watch.disconnect()
  }, [])
  const plan = useMemo<Plan | null>(() => (size ? planLetters(size.w, size.h) : null), [size])

  // the flight has landed, or everything is back inside
  useEffect(() => {
    if (leaving || (phase !== 'opening' && phase !== 'closing')) return
    const id = window.setTimeout(() => {
      setPhase(phase === 'opening' ? 'open' : 'closed')
      // keyboard users carry on from where the action is
      requestAnimationFrame(() => {
        if (phase === 'opening') notes.current.get(1)?.focus({ preventScroll: true })
        else jar.current?.focus({ preventScroll: true })
      })
    }, still ? 0 : TOTAL)
    return () => window.clearTimeout(id)
  }, [phase, still, leaving])

  // the jar leaves from where it is seen
  useLayoutEffect(() => {
    if (leaving && scroller.current) scroller.current.scrollTop = 0
  }, [leaving])

  const fold = useCallback(() => {
    setReading((r) => {
      if (r) requestAnimationFrame(() => notes.current.get(r.id)?.focus({ preventScroll: true }))
      return null
    })
  }, [])
  const putBack = () => {
    if (scroller.current) scroller.current.scrollTop = 0
    setPhase('closing')
  }

  const out = phase !== 'closed'
  const box = plan && (leaving && leaving !== true ? leaving : out ? plan.open : plan.closed)
  const mouth = plan && mouthOf(plan.open)
  const letter = LETTERS.find((l) => l.id === reading?.id)
  const read = (id: number) => {
    if (phase !== 'open') return
    const s = plan!.spots[id - 1]!
    const from = { x: s.x - size!.w / 2, y: s.y - (scroller.current?.scrollTop ?? 0) - size!.h / 2, scale: plan!.note.w / Math.min(460, size!.w - 32), rotate: s.r }
    setReading({ id, from })
  }

  return (
    <div ref={scene} className="jar-scene" data-testid="jar-scene" data-entry={entry} data-phase={phase} data-leaving={!!leaving}>
      <div className="jar-veil" aria-hidden />
      <div ref={scroller} className="jar-scroll" data-lenis-prevent>
        {plan && box && mouth && (
          <div className="jar-stage" style={{ height: out ? plan.height : '100%' }}>
            <motion.button
              ref={jar}
              type="button"
              className="jar-button jar-tap"
              aria-label="Jar of letters, labelled Do not open"
              disabled={out || !!leaving}
              style={{ width: JAR.w, height: JAR.h }}
              initial={still ? false : origin ? jarPose(origin) : { ...jarPose(autoOpen ? plan.open : plan.closed), opacity: 0 }}
              animate={{ ...jarPose(box), opacity: leaving === true ? 0 : 1 }}
              transition={still ? { duration: 0 } : { duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              onClick={() => setPhase((p) => (p === 'closed' ? 'opening' : p))}
            >
              <MagicJar state={leaving ? 'closed' : phase} />
            </motion.button>
            {out && (
              <ul aria-label="Letters" className="jar-letters">
                {LETTERS.map((l, i) => {
                  const s = plan.spots[i]!
                  const at = { x: s.x - plan.note.w / 2, y: s.y - plan.note.h / 2 }
                  const inJar = { x: mouth.x - plan.note.w / 2, y: mouth.y - plan.note.h / 2 }
                  const lift = { x: (inJar.x * 2 + at.x) / 3, y: Math.min(inJar.y, at.y) - 70 }
                  const spin = (i % 2 ? 1 : -1) * 150
                  const flying = { times: [0, 0.4, 1], duration: FLIGHT, ease: ['easeOut', 'easeInOut'] as ['easeOut', 'easeInOut'] }
                  return (
                    <li key={l.id}>
                      <motion.button
                        ref={(el) => {
                          if (el) notes.current.set(l.id, el)
                          else notes.current.delete(l.id)
                        }}
                        type="button"
                        className="jar-letter"
                        aria-label={`Open letter ${l.id} of ${LETTERS.length}`}
                        aria-disabled={phase !== 'open'}
                        style={{ width: plan.note.w, height: plan.note.h, backgroundColor: PAPERS[l.id % PAPERS.length], visibility: reading?.id === l.id ? 'hidden' : undefined }}
                        initial={still ? false : { ...inJar, scale: 0.12, rotate: spin, opacity: 0 }}
                        animate={
                          still || phase === 'open'
                            ? { ...at, scale: 1, rotate: s.r, opacity: 1 }
                            : phase === 'opening'
                              ? { x: [inJar.x, lift.x, at.x], y: [inJar.y, lift.y, at.y], scale: [0.12, 0.7, 1], rotate: [spin, spin * 0.35, s.r], opacity: [0, 1, 1] }
                              : { x: [at.x, lift.x, inJar.x], y: [at.y, lift.y, inJar.y], scale: [1, 0.6, 0.1], rotate: [s.r, spin * 0.35, spin], opacity: [1, 1, 0] }
                        }
                        transition={still ? { duration: 0 } : phase === 'open' ? { type: 'spring', stiffness: 240, damping: 26 } : { ...flying, delay: (phase === 'opening' ? LID : 0) + i * GAP }}
                        whileHover={phase === 'open' && !still ? { scale: 1.07 } : undefined}
                        onClick={() => read(l.id)}
                      >
                        <span aria-hidden className="jar-letter-fold" />
                        <span aria-hidden className="jar-letter-no">{l.id}</span>
                      </motion.button>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        )}
      </div>
      <div className="jar-foot">
        {phase === 'open' && <button type="button" onClick={putBack}><RotateCcw size={16} aria-hidden /> Put them back</button>}
        {onClose && <button type="button" onClick={onClose}><X size={16} aria-hidden /> Close</button>}
      </div>
      <p role="status" className="sr-only">{phase === 'open' ? 'Ten letters are out of the jar.' : ''}</p>
      <AnimatePresence>{letter && reading && <OpenLetter key={letter.id} letter={letter} from={reading.from} onClose={fold} />}</AnimatePresence>
    </div>
  )
}
