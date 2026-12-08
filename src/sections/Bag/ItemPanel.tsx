// The editorial panel that opens beside (desktop) or under (phone) the object
// the visitor picked. Motion handles the slide, the staggered reveal and the
// sticker's wobble; the words are hers, from bagItems.ts.
import { useEffect, useRef } from 'react'
import { motion, useReducedMotion, type Variants } from 'motion/react'
import type { BagItem } from './bagItems'
import { openDesktopApp } from '../Desktop/desktopApps'
import { smoothScrollTo } from '../../lib/useSmoothScroll'

const STICKY = new Set(['coke', 'notebook'])

const list: Variants = {
  in: { transition: { staggerChildren: 0.06, delayChildren: 0.18 } },
}
const row: Variants = {
  out: { opacity: 0, y: 14 },
  in: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 260, damping: 26 } },
}

export function ItemPanel({ item, onClose }: { item: BagItem; onClose: () => void }) {
  const reduce = useReducedMotion()
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => heading.current?.focus({ preventScroll: true }), [item.id])

  const openFolder = () => {
    onClose()
    openDesktopApp(item.app)
    const world = document.getElementById('world')
    if (world) smoothScrollTo(world, 2.4)
  }

  return (
    <motion.aside
      role="dialog"
      aria-modal="false"
      aria-labelledby="bag-panel-title"
      initial={reduce ? { opacity: 0 } : { opacity: 0, x: 40, y: 0, rotate: 1.5 }}
      animate={{ opacity: 1, x: 0, y: 0, rotate: 0 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, x: 30, rotate: 1 }}
      transition={{ type: 'spring', stiffness: 210, damping: 26 }}
      className="pointer-events-auto absolute inset-x-3 bottom-3 z-20 max-h-[56%] overflow-y-auto overscroll-contain rounded-[28px] bg-cream/95 p-6 text-ink shadow-[0_40px_80px_-30px_rgba(13,80,76,0.5)] ring-1 ring-white md:inset-x-auto md:bottom-auto md:right-[4vw] md:top-1/2 md:max-h-[78%] md:w-[min(440px,38vw)] md:-translate-y-1/2 md:p-8"
      data-lenis-prevent
    >
      <motion.div variants={list} initial="out" animate="in">
        <motion.div variants={row} className="flex items-start justify-between gap-4">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-aqua-deep">{item.aspect}</p>
          <button
            type="button"
            onClick={onClose}
            className="-mr-2 -mt-2 shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] text-ink/60 ring-1 ring-ink/10 transition hover:bg-lemon hover:text-ink focus-visible:outline-2 focus-visible:outline-aqua-deep"
          >
            Put it back ✕
          </button>
        </motion.div>
        <motion.span
          variants={row}
          className="mt-4 inline-block -rotate-2 bg-lemon px-3 py-1 font-hand text-[1.5rem] leading-none shadow-[0_6px_14px_rgba(0,0,0,0.1)]"
        >
          {item.name}
        </motion.span>
        <motion.h3
          variants={row}
          ref={heading}
          tabIndex={-1}
          id="bag-panel-title"
          className="mt-3 font-display text-[clamp(1.7rem,2.6vw,2.4rem)] leading-[1.02] tracking-[-0.015em] outline-none"
          style={{ fontVariationSettings: "'SOFT' 80, 'opsz' 144" }}
        >
          {item.title}
        </motion.h3>
        {item.intro && (
          <motion.p variants={row} className="mt-2 text-[14px] text-ink/60">
            {item.intro}
          </motion.p>
        )}

        <motion.ul variants={list} className={STICKY.has(item.id) ? 'mt-5 grid grid-cols-2 gap-3' : 'mt-5 space-y-2'}>
          {item.lines.map((l) =>
            STICKY.has(item.id) ? (
              <motion.li
                key={l.title}
                variants={row}
                className="rotate-[-1deg] bg-lemon p-4 font-hand text-[1.4rem] leading-[1.05] shadow-[0_8px_18px_rgba(0,0,0,0.1)] even:rotate-[1.5deg]"
              >
                {l.title}
              </motion.li>
            ) : (
              <motion.li key={l.title} variants={row} className="flex items-start justify-between gap-4 rounded-xl bg-white/70 px-4 py-3 ring-1 ring-ink/5">
                <div>
                  <p className="font-medium">{l.title}</p>
                  {l.note && <p className="text-[13px] text-ink/60">{l.note}</p>}
                </div>
                {l.needsInput && (
                  <span className="shrink-0 rounded-full border border-dashed border-aqua-deep/50 px-2 py-0.5 text-[11px] text-aqua-deep">content from Ankita</span>
                )}
              </motion.li>
            ),
          )}
        </motion.ul>

        {item.images && (
          <motion.div variants={row} className="mt-5 flex gap-3">
            {item.images.map((im, i) => (
              <img
                key={im.src}
                src={im.src}
                alt={im.alt}
                loading="lazy"
                decoding="async"
                className={`aspect-[4/5] w-0 flex-1 rounded-2xl object-cover shadow-[0_14px_30px_-14px_rgba(0,0,0,0.35)] ring-4 ring-white ${['-rotate-2', 'rotate-1', '-rotate-1'][i % 3]}`}
              />
            ))}
          </motion.div>
        )}

        <motion.div variants={row} className="mt-6">
          <button
            type="button"
            onClick={openFolder}
            className="rounded-full bg-ink px-5 py-2.5 text-[14px] text-cream transition hover:bg-aqua-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aqua-deep"
          >
            Open the “{item.appLabel}” folder →
          </button>
        </motion.div>
      </motion.div>
    </motion.aside>
  )
}
