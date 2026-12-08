// Chapter 06: "What's in Ankita's bag?"
//
//   01 curiosity  a puffy 3D speech bubble scrolls in, floats and asks
//   02 the drop   click: it pops into confetti, her denim tote falls in
//                 (Rapier), bounces, settles; the camera leans in
//   03 emergence  the tote opens and ten objects fly out on curved 3D paths
//                 into an orbit around it (GSAP)
//   04 discovery  hover lifts and spins an object; click brings it to the
//                 camera, the rest recede, and a panel tells that side of her.
//                 Drag sideways to turn the whole composition. "Pack my bag
//                 again" sends everything home.
//
// This file is the DOM half: heading, doodles, keyboard access, the object
// chips, the panel. The 3D half (BagScene) loads only as the section nears.
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'
import { AnimatePresence, motion } from 'motion/react'
import { useDeviceCapabilities } from '../../hooks/useDeviceCapabilities'
import { BAG_ITEMS, bagItem } from './bagItems'
import { bag, bagCommands, useBag } from './bagStore'
import { ItemPanel } from './ItemPanel'

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP)

const BagScene = lazy(() => import('./BagScene'))

function Doodles({ show }: { show: boolean }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-[56%] z-10 w-[min(560px,86vw)] -translate-x-1/2 text-aqua-deep md:top-[60%]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { delay: 0.9 } }}
          exit={{ opacity: 0, transition: { duration: 0.15 } }}
        >
          <svg viewBox="0 0 560 220" className="w-full overflow-visible" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
            {/* a loopy arrow from the note up to the bubble */}
            <motion.path
              d="M430 168 C 470 150, 492 112, 468 92 C 446 74, 420 104, 446 118 C 470 130, 486 96, 474 62"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1, transition: { delay: 1.1, duration: 0.9, ease: 'easeInOut' } }}
            />
            <motion.path d="M462 74 L474 60 L484 77" initial={{ pathLength: 0 }} animate={{ pathLength: 1, transition: { delay: 1.9, duration: 0.25 } }} />
            {/* sparkles */}
            {[
              [520, 30],
              [548, 64],
              [40, 150],
            ].map(([x, y], i) => (
              <motion.path
                key={i}
                d={`M${x} ${y - 10} V${y + 10} M${x - 10} ${y} H${x + 10}`}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1, transition: { delay: 1.4 + i * 0.15, duration: 0.4 } }}
              />
            ))}
          </svg>
          <p className="absolute right-[6%] top-[76%] -rotate-6 font-hand text-[clamp(1.5rem,2.3vw,2rem)] leading-none text-ink">psst… click me!</p>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function InMyBag() {
  const section = useRef<HTMLElement>(null)
  const caps = useDeviceCapabilities()
  const { stage, focused, hovered } = useBag()
  const [near, setNear] = useState(false)
  const [inView, setInView] = useState(false)
  const label = useRef<HTMLParagraphElement>(null)
  const chips = useRef(new Map<string, HTMLButtonElement>())

  // mount the 3D scene a screen early; only render it while on screen
  useEffect(() => {
    const el = section.current!
    const nearIo = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '100% 0px' })
    const viewIo = new IntersectionObserver(([e]) => setInView(e.isIntersecting))
    nearIo.observe(el)
    viewIo.observe(el)
    return () => {
      nearIo.disconnect()
      viewIo.disconnect()
    }
  }, [])

  useGSAP(
    () => {
      const el = section.current!
      // stage 01 starts when the section has mostly scrolled in
      ScrollTrigger.create({
        trigger: el,
        start: 'top 55%',
        once: true,
        onEnter: () => {
          if (bag.get().stage === 'hidden') bag.set({ stage: 'idle' })
        },
      })
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      const title = el.querySelector('h2')!
      const split = SplitText.create(title, { type: 'words,chars', mask: 'chars' })
      gsap
        .timeline({ scrollTrigger: { trigger: el, start: 'top 70%', once: true } })
        .from(el.querySelector('[data-kicker]'), { opacity: 0, y: 8, duration: 0.6 })
        .from(split.chars, { yPercent: 115, duration: 1, ease: 'expo.out', stagger: 0.022 }, 0.1)
      return () => split.revert()
    },
    { scope: section },
  )

  // Esc puts the object back
  useEffect(() => {
    if (!focused) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [focused])

  // the hovered object's name follows the cursor
  useEffect(() => {
    const el = section.current!
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      label.current?.style.setProperty('transform', `translate(${e.clientX - r.left + 18}px, ${e.clientY - r.top + 14}px)`)
    }
    el.addEventListener('pointermove', move)
    return () => el.removeEventListener('pointermove', move)
  }, [])

  // closing from the panel (Esc, "Put it back") hands focus back to that
  // object's chip, once the chips are back on screen
  const returnTo = useRef<string | null>(null)
  function close() {
    returnTo.current = bag.get().focused
    bag.focus(null)
  }
  useEffect(() => {
    if (focused || !returnTo.current) return
    const id = returnTo.current
    returnTo.current = null
    const raf = requestAnimationFrame(() => chips.current.get(id)?.focus({ preventScroll: true }))
    return () => cancelAnimationFrame(raf)
  }, [focused])

  const webgl = caps.webgl
  const settled = stage === 'settled'
  const item = focused ? bagItem(focused) : null

  return (
    <section
      ref={section}
      id="bag"
      aria-labelledby="bag-title"
      className="relative h-[max(100svh,640px)] overflow-hidden bg-[linear-gradient(180deg,#d6efeb_0%,#e7f5f0_45%,#fbf7ea_100%)] text-ink"
    >
      {/* the 3D stage */}
      <div className="absolute inset-0">
        {near && webgl && (
          <Suspense fallback={null}>
            <BagScene active={inView} reduced={caps.reducedMotion} lowPower={caps.lowPower} />
          </Suspense>
        )}
      </div>

      <div className={`pointer-events-none relative z-10 px-[4vw] pt-[12svh] transition-opacity duration-500 md:pt-[13svh] ${focused ? 'max-md:opacity-0' : ''}`}>
        <p data-kicker className="font-mono text-[11px] uppercase tracking-[0.2em] text-aqua-deep">
          06 · In my bag
        </p>
        <h2 id="bag-title" className="mt-3 max-w-[13ch] font-display text-[clamp(2rem,4.2vw,4rem)] leading-[0.95] tracking-[-0.02em]" style={{ fontVariationSettings: "'SOFT' 80, 'opsz' 144" }}>
          What’s in Ankita’s bag?
        </h2>
      </div>

      <Doodles show={stage === 'idle' && webgl} />

      {/* stage 01 for keyboards and screen readers (and the no-WebGL version) */}
      {stage === 'idle' && (
        <button
          type="button"
          onClick={() => (webgl ? bagCommands.send('open') : bag.set({ stage: 'settled' }))}
          className={
            webgl
              ? 'sr-only left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2 rounded-full bg-lemon px-6 py-3 font-display text-xl focus-visible:not-sr-only focus-visible:absolute focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-aqua-deep'
              : 'absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2 rounded-[40px] bg-lemon px-10 py-8 font-display text-[clamp(1.6rem,3vw,2.4rem)] shadow-[0_30px_60px_-20px_rgba(13,80,76,0.4)]'
          }
        >
          Wanna know more about Ankita?
        </button>
      )}

      {/* what the cursor is over */}
      <p
        ref={label}
        aria-hidden
        className={`pointer-events-none absolute left-0 top-0 z-30 -rotate-3 bg-lemon px-2.5 py-1 font-hand text-[1.3rem] leading-none shadow-[0_6px_14px_rgba(0,0,0,0.12)] transition-opacity duration-200 ${hovered && settled && !focused && caps.finePointer ? 'opacity-100' : 'opacity-0'}`}
      >
        {hovered ? bagItem(hovered).name : ''}
      </p>

      {/* every object as a button: touch, keyboard and screen readers */}
      <div className="absolute inset-x-0 bottom-0 z-10 px-[4vw] pb-5 md:pb-7">
        <AnimatePresence mode="wait">
          {settled && !focused && (
            <motion.div
              key="chips"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.35 }}
              className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3"
            >
              <div className="min-w-0 max-md:w-full">
                <p className="mb-2 font-hand text-[1.25rem] leading-none text-aqua-deep">
                  {!webgl ? 'pick anything' : caps.finePointer ? 'click anything · drag to turn' : 'tap anything · swipe sideways to turn'}
                </p>
                {/* one swipeable row on a phone, wrapped on wider screens */}
                <ul
                  aria-label="Things in Ankita’s bag"
                  className="-mx-[4vw] flex max-w-[100vw] gap-1.5 overflow-x-auto px-[4vw] pb-1 [scrollbar-width:none] md:mx-0 md:max-w-[860px] md:flex-wrap md:overflow-visible md:px-0 md:pb-0"
                >
                  {BAG_ITEMS.map((it) => (
                    <li key={it.id}>
                      <button
                        type="button"
                        ref={(b) => {
                          if (b) chips.current.set(it.id, b)
                          else chips.current.delete(it.id)
                        }}
                        onClick={() => bag.focus(it.id)}
                        onPointerEnter={() => bag.set({ hovered: it.id })}
                        onPointerLeave={() => bag.get().hovered === it.id && bag.set({ hovered: null })}
                        onFocus={() => bag.set({ hovered: it.id })}
                        onBlur={() => bag.get().hovered === it.id && bag.set({ hovered: null })}
                        className="relative shrink-0 whitespace-nowrap rounded-full bg-white/70 px-3 py-1.5 text-[13px] ring-1 ring-ink/10 transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-aqua-deep"
                      >
                        {hovered === it.id && <motion.span layoutId="bag-chip-hot" className="absolute inset-0 rounded-full bg-lemon" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
                        <span className="relative">{it.name}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
              {webgl && (
                <motion.button
                  type="button"
                  onClick={() => bagCommands.send('pack')}
                  whileHover={{ rotate: -2, scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  className="rounded-full bg-ink px-5 py-2.5 font-hand text-[1.4rem] leading-none text-lemon shadow-[0_14px_30px_-14px_rgba(0,0,0,0.5)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aqua-deep"
                >
                  Pack my bag again
                </motion.button>
              )}
            </motion.div>
          )}
          {stage === 'packed' && (
            <motion.div key="packed" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex justify-center">
              <motion.button
                type="button"
                onClick={() => bagCommands.send('unpack')}
                whileHover={{ rotate: 2, scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                className="rounded-full bg-lemon px-6 py-3 font-hand text-[1.6rem] leading-none text-ink shadow-[0_14px_30px_-14px_rgba(0,0,0,0.4)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aqua-deep"
              >
                Unpack it again
              </motion.button>
            </motion.div>
          )}
          {(stage === 'dropping' || stage === 'opening' || stage === 'packing') && (
            <motion.p key="busy" aria-live="polite" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center font-hand text-[1.4rem] text-aqua-deep">
              {stage === 'packing' ? 'packing up…' : 'unpacking…'}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>{item && <ItemPanel key={item.id} item={item} onClose={close} />}</AnimatePresence>
    </section>
  )
}
