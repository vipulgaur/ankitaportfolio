// The card that opens beside (desktop) or under (phone) the object the
// visitor picked: her line about it, then the facts. Motion handles the slide
// and the staggered reveal; the words are hers, from bagItems.ts.
import { useEffect, useRef } from 'react'
import { motion, useReducedMotion, type Variants } from 'motion/react'
import type { BagItem, Marked } from './bagItems'

const list: Variants = {
  in: { transition: { staggerChildren: 0.06, delayChildren: 0.18 } },
}
const row: Variants = {
  out: { opacity: 0, y: 14 },
  in: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 260, damping: 26 } },
}

/** A hand-drawn tick or cross next to a food. */
function Mark({ mark }: { mark: Marked['mark'] }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={`h-6 w-6 shrink-0 ${mark === 'tick' ? 'text-aqua-deep' : 'text-[#d9573f]'}`} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      {mark === 'tick' ? <path d="M4 13 C 6 15, 8 17, 9.5 19 C 12 13, 16 8, 21 4" /> : <path d="M5 5 C 10 10, 14 14, 19 19 M19 5 C 14 9.5, 10 14, 5 19" />}
    </svg>
  )
}

export function ItemPanel({ item, onClose }: { item: BagItem; onClose: () => void }) {
  const reduce = useReducedMotion()
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => heading.current?.focus({ preventScroll: true }), [item.id])

  return (
    <motion.aside
      role="dialog"
      aria-modal="false"
      aria-labelledby="bag-panel-title"
      initial={reduce ? { opacity: 0 } : { opacity: 0, x: 40, y: 0, rotate: 1.5 }}
      animate={{ opacity: 1, x: 0, y: 0, rotate: 0 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, x: 30, rotate: 1 }}
      transition={{ type: 'spring', stiffness: 210, damping: 26 }}
      className="pointer-events-auto absolute inset-x-3 bottom-3 z-30 max-h-[56%] overflow-y-auto overscroll-contain rounded-[28px] bg-cream/95 p-6 text-ink shadow-[0_40px_80px_-30px_rgba(13,80,76,0.5)] ring-1 ring-white md:inset-x-auto md:bottom-auto md:right-[4vw] md:top-1/2 md:max-h-[78%] md:w-[min(440px,38vw)] md:-translate-y-1/2 md:p-8"
      data-lenis-prevent
    >
      <motion.div variants={list} initial="out" animate="in">
        <motion.div variants={row} className="flex items-start justify-between gap-4">
          <span className="-rotate-2 bg-lemon px-3 py-1 font-hand text-[1.5rem] leading-none shadow-[0_6px_14px_rgba(0,0,0,0.1)]">{item.name}</span>
          <button
            type="button"
            onClick={onClose}
            className="-mr-2 -mt-2 shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] text-ink/60 ring-1 ring-ink/10 transition hover:bg-lemon hover:text-ink focus-visible:outline-2 focus-visible:outline-aqua-deep"
          >
            Put it back ✕
          </button>
        </motion.div>

        <motion.h3
          variants={row}
          ref={heading}
          tabIndex={-1}
          id="bag-panel-title"
          className="mt-5 font-display text-[clamp(1.35rem,2vw,1.85rem)] leading-[1.12] tracking-[-0.01em] outline-none"
          style={{ fontVariationSettings: "'SOFT' 80, 'opsz' 144" }}
        >
          <span aria-hidden className="mr-0.5 text-aqua-deep">“</span>
          {item.quote}
          <span aria-hidden className="text-aqua-deep">”</span>
        </motion.h3>

        {item.facts.length > 0 && (
          <motion.dl variants={list} className="mt-6 space-y-2">
            {item.facts.map((f) => (
              <motion.div key={f.label} variants={row} className="rounded-xl bg-white/70 px-4 py-3 ring-1 ring-ink/5">
                <dt className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-aqua-deep">{f.label}</dt>
                {typeof f.text === 'string' ? (
                  <dd className="mt-1 font-medium leading-snug">{f.text}</dd>
                ) : (
                  <dd className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1">
                    {f.text.map((m) => (
                      <span key={m.text} className="flex items-center gap-1.5 font-medium">
                        {m.text}
                        <Mark mark={m.mark} />
                        <span className="sr-only">{m.mark === 'tick' ? '(ticked)' : '(crossed)'}</span>
                      </span>
                    ))}
                  </dd>
                )}
              </motion.div>
            ))}
          </motion.dl>
        )}

        {item.list && (
          <motion.div variants={row} className="mt-6">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-aqua-deep">{item.list.label}</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {item.list.items.map((t, i) => (
                <li
                  key={t}
                  className={`bg-white px-3 pb-2.5 pt-2 text-[14px] shadow-[0_8px_18px_-8px_rgba(0,0,0,0.25)] ring-1 ring-ink/5 ${['-rotate-2', 'rotate-1', '-rotate-1', 'rotate-2'][i % 4]}`}
                >
                  {t}
                </li>
              ))}
            </ul>
          </motion.div>
        )}

        {item.aside && (
          <motion.p
            variants={row}
            className="mt-6 inline-block -rotate-2 rounded-md border-2 border-dashed border-aqua-deep/60 px-3 py-2 font-hand text-[1.35rem] leading-[1.1] text-aqua-deep"
          >
            *{item.aside}*
          </motion.p>
        )}
      </motion.div>
    </motion.aside>
  )
}
