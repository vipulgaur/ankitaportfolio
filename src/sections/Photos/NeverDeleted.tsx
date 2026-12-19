// Chapter 07: Ankita's camera roll. The Camera roll folder on the desktop leads
// here too, so there is only one gallery. No captions and nothing to delete;
// descriptions are for screen readers.
import { lazy, Suspense, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { PHOTOS } from '../../content/site'
import { SectionHead } from '../Section'
import './Photos.css'

const PhotoViewer = lazy(() => import('./PhotoViewer'))

/** A small nudge each picture settles from; the same every time. */
const nudge = (i: number) => ({ x: ((i * 37) % 17) - 8, y: 14 + ((i * 53) % 13), rotate: ((i * 29) % 7) - 3 })

export function NeverDeleted() {
  const still = useReducedMotion()
  const thumbs = useRef<(HTMLButtonElement | null)[]>([])
  const [at, setAt] = useState<number | null>(null)
  return (
    <section id="photos" tabIndex={-1} aria-labelledby="photos-title" className="overflow-x-clip bg-white px-[4vw] py-[clamp(64px,11vh,120px)] text-ink outline-none">
      <SectionHead kicker="07 · Camera roll" title="Never Deleted" titleId="photos-title" />
      <ul className="photo-grid">
        {PHOTOS.map((p, i) => (
          <motion.li
            key={p.id}
            initial={still ? false : { opacity: 0, ...nudge(i) }}
            whileInView={{ opacity: 1, x: 0, y: 0, rotate: 0 }}
            viewport={{ once: true, margin: '0px 0px -6% 0px' }}
            transition={{ type: 'spring', stiffness: 120, damping: 17, delay: (i % 7) * 0.035 }}
          >
            <button type="button" ref={(el) => void (thumbs.current[i] = el)} onClick={() => setAt(i)} aria-label={`Open photo ${i + 1} of ${PHOTOS.length}: ${p.alt}`}>
              <img src={`/media/camera-roll/${p.id}-thumb.webp`} alt="" loading="lazy" decoding="async" draggable={false} />
            </button>
          </motion.li>
        ))}
      </ul>
      {at !== null && (
        <Suspense fallback={null}>
          <PhotoViewer
            at={at}
            onMove={setAt}
            onClose={() => setAt(null)}
            // back to the picture being looked at, not just the one first opened
            onClosed={(i) => {
              thumbs.current[i]?.scrollIntoView({ block: 'nearest' })
              thumbs.current[i]?.focus({ preventScroll: true })
            }}
          />
        </Suspense>
      )}
    </section>
  )
}
