// Ten folded envelopes tucked around the unpacked bag, each holding one of
// Ankita's handwritten notes (LETTERS in bagItems.ts). Click one: it comes
// forward, the flap lifts, the note slides out. Opened ones stay open.
import { useEffect, useRef } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { LETTERS } from './bagItems'
import { usePortrait } from './usePortrait'

/** Where each envelope sits around the bag on a wide screen: left %, top %, tilt. */
const SPOTS_WIDE: [number, number, number][] = [
  [5, 42, -8],
  [11, 58, 6],
  [4, 74, -4],
  [32, 82, 7],
  [50, 10, -5],
  [70, 11, 8],
  [90, 21, -6],
  [92, 44, 5],
  [66, 58, -7],
  [89, 70, 4],
]

/** ...and on a tall one, in the gaps of the tall orbit. */
const SPOTS_TALL: [number, number, number][] = [
  [53, 10.5, -8],
  [73, 9.5, 6],
  [62, 16.5, -3],
  [4, 37.5, -6],
  [30, 38, -5],
  [58, 37.5, 6],
  [84, 37, 7],
  [4, 59.5, 5],
  [86, 59, -5],
  [86, 79.5, -4],
]

const PAPER = '#fbf7ea'
const ENVELOPE = '#efe2c4'

function EnvelopeIcon({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 76 52" className="h-full w-full overflow-visible drop-shadow-[0_6px_10px_rgba(13,80,76,0.22)]" aria-hidden>
      <rect x="1" y="1" width="74" height="50" rx="4" fill={ENVELOPE} stroke="#d6c39b" />
      <path d="M1.5 49 L30 26 M74.5 49 L46 26" stroke="#d6c39b" fill="none" />
      {open ? (
        <path d="M1.5 3 L38 -20 L74.5 3" fill="#f6ecd6" stroke="#d6c39b" />
      ) : (
        <>
          <path d="M1.5 3 L38 30 L74.5 3" fill="#f6ecd6" stroke="#d6c39b" />
          <circle cx="38" cy="29" r="5.5" fill="#0d6b68" />
        </>
      )}
    </svg>
  )
}

export function Envelopes({ show, opened, onOpen, register }: { show: boolean; opened: Set<number>; onOpen: (i: number) => void; register: (i: number, el: HTMLButtonElement | null) => void }) {
  const reduce = useReducedMotion()
  const spots = usePortrait() ? SPOTS_TALL : SPOTS_WIDE
  return (
    <AnimatePresence>
      {show && (
        <motion.ul key="letters" aria-label="Notes from Ankita" className="pointer-events-none absolute inset-0 z-20" exit={{ opacity: 0, transition: { duration: 0.2 } }}>
          {spots.map(([x, y, r], i) => (
            <motion.li
              key={i}
              className="absolute"
              style={{ left: `${x}%`, top: `${y}%` }}
              initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.3, rotate: r * 3, y: 20 }}
              animate={{ opacity: 1, scale: 1, rotate: r, y: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 16, delay: 0.5 + i * 0.07 }}
            >
              <motion.button
                ref={(el) => register(i, el)}
                type="button"
                onClick={() => onOpen(i)}
                whileHover={reduce ? undefined : { y: -4, rotate: r > 0 ? -4 : 4, scale: 1.08 }}
                whileTap={{ scale: 0.94 }}
                aria-label={`Open note ${i + 1}${opened.has(i) ? ' (read)' : ''}`}
                className="pointer-events-auto relative block h-[clamp(30px,3.6vw,52px)] w-[clamp(44px,5.2vw,76px)] rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-aqua-deep"
              >
                <EnvelopeIcon open={opened.has(i)} />
                <span aria-hidden className="absolute -bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap font-hand text-[0.95rem] md:-bottom-5 md:text-[1.05rem] leading-none text-aqua-deep">
                  {opened.has(i) ? 'read' : `no. ${i + 1}`}
                </span>
              </motion.button>
            </motion.li>
          ))}
        </motion.ul>
      )}
    </AnimatePresence>
  )
}

/** The opened envelope, centred over the bag, with its note out. */
export function LetterView({ index, onClose }: { index: number; onClose: () => void }) {
  const reduce = useReducedMotion()
  const closeBtn = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    closeBtn.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const t = (delay: number, duration = 0.45) => (reduce ? { duration: 0 } : { delay, duration, ease: [0.22, 1, 0.36, 1] as const })

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="letter-title"
      className="absolute inset-0 z-40 grid place-items-center bg-ink/25 px-4 backdrop-blur-[2px]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.2 } }}
      onClick={onClose}
      data-lenis-prevent
    >
      <motion.div
        className="relative mt-[22svh] h-[clamp(170px,26vw,230px)] w-[min(360px,86vw)]"
        style={{ perspective: 900 }}
        initial={reduce ? false : { y: 60, scale: 0.85, rotate: -4 }}
        animate={{ y: 0, scale: 1, rotate: 0 }}
        transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 220, damping: 22 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* back of the envelope */}
        <div className="absolute inset-0 rounded-lg shadow-[0_40px_80px_-30px_rgba(13,80,76,0.6)]" style={{ background: ENVELOPE }} />
        {/* the flap lifts... */}
        <motion.svg
          viewBox="0 0 100 60"
          preserveAspectRatio="none"
          aria-hidden
          className="absolute inset-x-0 top-0 h-[60%] w-full origin-top"
          initial={{ rotateX: 0 }}
          animate={{ rotateX: 180 }}
          transition={t(0.15, 0.5)}
        >
          <path d="M0 0 L50 58 L100 0 Z" fill="#f6ecd6" stroke="#d6c39b" strokeWidth="0.6" />
        </motion.svg>
        {/* ...and the note slides out */}
        <motion.div
          className="absolute inset-x-[6%] top-[6%] flex h-[130%] flex-col rounded-md px-6 pb-6 pt-5 shadow-[0_10px_30px_-12px_rgba(0,0,0,0.3)]"
          style={{
            background: PAPER,
            backgroundImage: 'repeating-linear-gradient(180deg, transparent 0 33px, rgba(13,107,104,0.13) 33px 34px)',
            backgroundPositionY: '22px',
          }}
          initial={{ opacity: 0, y: 0 }}
          animate={{ opacity: 1, y: '-66%' }}
          transition={reduce ? { duration: 0 } : { opacity: { delay: 0.45, duration: 0.1 }, y: { delay: 0.5, duration: 0.7, ease: [0.22, 1, 0.36, 1] } }}
        >
          <p id="letter-title" className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-aqua-deep">
            Note no. {index + 1}
          </p>
          <p className="mt-2 font-hand text-[clamp(1.6rem,2.4vw,2.1rem)] leading-[34px] text-ink">{LETTERS[index]}</p>
          <p aria-hidden className="mt-auto self-end font-hand text-[1.3rem] text-aqua-deep">
            — Ankita
          </p>
        </motion.div>
        {/* front pocket of the envelope, over the bottom of the note */}
        <svg viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden className="absolute inset-0 h-full w-full">
          <path d="M0 18 L50 40 L100 18 L100 60 L0 60 Z" fill={ENVELOPE} />
          <path d="M0 60 L44 36 M100 60 L56 36" stroke="#d6c39b" strokeWidth="0.5" fill="none" />
        </svg>
        <motion.button
          ref={closeBtn}
          type="button"
          onClick={onClose}
          className="absolute -bottom-14 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-ink px-5 py-2.5 font-hand text-[1.35rem] leading-none text-lemon shadow-[0_14px_30px_-14px_rgba(0,0,0,0.5)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lemon"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={t(0.9, 0.3)}
        >
          Fold it back ✕
        </motion.button>
      </motion.div>
    </motion.div>
  )
}
