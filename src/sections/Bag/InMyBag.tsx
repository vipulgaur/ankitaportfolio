// "A little detour" (a little bit of everything that makes her, her)
//
//   01 curiosity  Ankita's photo sticker, doodled around, asks the visitor in
//   02 the drop   click: she pops into confetti, her denim jhola falls in
//                 (Rapier), bounces, settles; the camera leans in
//   03 emergence  the tote opens and her six things fly out on curved 3D
//                 paths into an arch around it (GSAP), and with them, to its
//                 middle, a glowing jar marked "Do not open"; "Please explore.
//                 Judgement is allowed." pops up
//   04 discovery  hover lifts and spins an object; click brings it to the
//                 camera, the rest recede, and a card gives her words about
//                 it. The jar opens over the bag (sections/Jar). Drag sideways
//                 to turn the whole composition. "Pack my bag again" sends
//                 everything home.
//
// This file is the DOM half: heading, doodles, keyboard access, the object
// chips, the card, the jar. The 3D half (BagScene) loads only as the
// section nears, so a visitor who jumps here can click before it has: the click
// waits for it. If it can't load at all, the bag opens flat, as it does without WebGL.
import { Component, lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'
import { AnimatePresence, motion } from 'motion/react'
import { useDeviceCapabilities } from '../../hooks/useDeviceCapabilities'
import { BAG_ITEMS, bagItem } from './bagItems'
import { bag, bagCommands, useBag } from './bagStore'
import { ItemPanel } from './ItemPanel'
import { HelloAnkita } from './HelloAnkita'
import { ToteJar } from '../Jar/ToteJar'
import { layoutBag } from './bagLayout'
import { jarSpot, type Layout } from './sceneShared'
import { usePortrait } from './usePortrait'

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP)

const BagScene = lazy(() => import('./BagScene'))
/** How long a click waits for the 3D scene before the bag opens without it, in ms. */
const PATIENCE = 12000

/** The scene failing must not take the page with it. */
class SceneNet extends Component<{ onFail: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onFail()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

export function InMyBag() {
  const section = useRef<HTMLElement>(null)
  const caps = useDeviceCapabilities()
  const portrait = usePortrait()
  const { stage, focused, hovered } = useBag()
  const [near, setNear] = useState(false)
  const [inView, setInView] = useState(false)
  /** The same arrangement the 3D scene uses, for what stands in it on the page. */
  const [layout, setLayout] = useState<Layout | null>(null)
  const [paused, setPaused] = useState(false)
  /** Ankita's sticker has been clicked. */
  const [asked, setAsked] = useState(false)
  /** The 3D scene isn't coming: everything stands on the page instead. */
  const [flat, setFlat] = useState(false)
  const label = useRef<HTMLParagraphElement>(null)
  const chips = useRef(new Map<string, HTMLButtonElement>())

  // mount the 3D scene a screen early; only render it while on screen
  useEffect(() => {
    const el = section.current!
    const nearIo = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '100% 0px' })
    const viewIo = new IntersectionObserver(([e]) => setInView(e.isIntersecting))
    // stage 01 starts when the section has mostly come in, scrolled or jumped to
    const startIo = new IntersectionObserver(([e]) => e.isIntersecting && bag.get().stage === 'hidden' && bag.set({ stage: 'idle' }), { rootMargin: '0px 0px -45% 0px' })
    const all = [nearIo, viewIo, startIo]
    all.forEach((io) => io.observe(el))
    return () => all.forEach((io) => io.disconnect())
  }, [])

  useLayoutEffect(() => {
    const el = section.current!
    const measure = () => el.clientWidth && el.clientHeight && setLayout(layoutBag(el.clientWidth, el.clientHeight))
    measure()
    const watch = new ResizeObserver(measure)
    watch.observe(el)
    return () => watch.disconnect()
  }, [])

  useGSAP(
    () => {
      const el = section.current!
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      const title = el.querySelector('h2')!
      const split = SplitText.create(title, { type: 'words,chars', mask: 'chars' })
      gsap
        .timeline({ scrollTrigger: { trigger: el, start: 'top 70%', once: true } })
        .from(split.chars, { yPercent: 115, duration: 1, ease: 'expo.out', stagger: 0.022 })
        .from(el.querySelector('[data-sub]'), { clipPath: 'inset(0 100% 0 0)', duration: 1, ease: 'power2.inOut' }, 0.5)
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

  const webgl = caps.webgl && !flat
  const openFlat = useCallback(() => {
    setFlat(true)
    // whatever the scene had done to the jar
    jarSpot.el?.style.removeProperty('transform')
    jarSpot.el?.style.removeProperty('opacity')
    // it was already on its way out of the bag
    if (!['hidden', 'idle'].includes(bag.get().stage)) bag.set({ stage: 'settled', focused: null, hovered: null })
  }, [])
  // clicked, and nothing has come of it yet
  useEffect(() => {
    if (!asked || stage !== 'idle') return
    if (!webgl) {
      bagCommands.forget()
      return bag.set({ stage: 'settled' })
    }
    const id = window.setTimeout(openFlat, PATIENCE)
    return () => window.clearTimeout(id)
  }, [asked, webgl, stage, openFlat])
  const onOpen = useCallback(() => {
    setAsked(true)
    bagCommands.send('open')
  }, [])
  // the Playground's tote brought the visitor here: one look at the sticker, and it opens by itself
  const [wanted, setWanted] = useState(false)
  useEffect(() => {
    const want = () => setWanted(true)
    window.addEventListener('bag:wanted', want)
    return () => window.removeEventListener('bag:wanted', want)
  }, [])
  useEffect(() => {
    if (!wanted || !inView || stage === 'hidden') return
    const id = window.setTimeout(() => {
      setWanted(false)
      if (stage === 'idle' && !asked) onOpen()
      else if (stage === 'packed') bagCommands.send('unpack')
    }, 900)
    return () => window.clearTimeout(id)
  }, [wanted, inView, stage, asked, onOpen])
  const settled = stage === 'settled'
  const item = focused ? bagItem(focused) : null

  return (
    <section
      ref={section}
      id="bag"
      tabIndex={-1}
      aria-labelledby="bag-title"
      className="relative h-[max(100svh,640px)] overflow-hidden outline-none bg-[linear-gradient(180deg,#d6efeb_0%,#e7f5f0_45%,#fbf7ea_100%)] text-ink"
    >
      {/* the 3D stage */}
      <div className="absolute inset-0">
        {near && webgl && (
          <SceneNet onFail={openFlat}>
            <Suspense fallback={null}>
              <BagScene active={inView && !paused} reduced={caps.reducedMotion} lowPower={caps.lowPower} />
            </Suspense>
          </SceneNet>
        )}
      </div>

      <div className={`pointer-events-none relative z-10 px-[4vw] pt-[12svh] transition-opacity duration-500 md:pt-[13svh] ${focused ? 'opacity-0' : ''}`}>
        <h2 id="bag-title" className="max-w-[13ch] font-display text-[clamp(2.2rem,4.6vw,4.4rem)] leading-[0.98] tracking-[-0.015em]" style={{ fontVariationSettings: "'SOFT' 80, 'opsz' 144" }}>
          A little detour
        </h2>
        <p data-sub className="mt-2 font-hand text-[clamp(1.3rem,2vw,1.8rem)] leading-tight text-aqua-deep">
          little bit of everything that makes me, me
        </p>
      </div>

      {/* stage 01: Ankita asks the visitor in (keyboard, touch and no-WebGL too) */}
      <AnimatePresence>
        {stage === 'idle' && <HelloAnkita key="hello" portrait={portrait} onOpen={onOpen} />}
      </AnimatePresence>

      {layout && (
        <ToteJar
          home={layout.jarPx}
          out={stage === 'opening' || stage === 'settled' || stage === 'packing'}
          settled={settled}
          aside={!!focused}
          onPause={setPaused}
        />
      )}

      {/* her line, popping out of the bag once everything is out, under the jar */}
      <AnimatePresence>
        {settled && !focused && layout && (
          <motion.p
            key="explore"
            className="pointer-events-none absolute left-1/2 z-20 -translate-x-1/2 whitespace-nowrap"
            style={{ top: layout.bubbleTopPx }}
            initial={{ opacity: 0, scale: 0.4, y: 40 }}
            animate={{ opacity: 1, scale: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 14, delay: 0.2 } }}
            exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.15 } }}
          >
            <span className="relative block -rotate-3 rounded-[22px] bg-ink px-5 py-3 text-center font-hand text-[clamp(1.15rem,1.9vw,1.75rem)] leading-[1.05] text-lemon shadow-[0_18px_40px_-18px_rgba(0,0,0,0.5)]">
              Please explore.
              <br />
              Judgement is allowed.
              <span aria-hidden className="absolute -bottom-2 left-1/2 h-4 w-4 -translate-x-1/2 rotate-45 rounded-[3px] bg-ink" />
            </span>
          </motion.p>
        )}
      </AnimatePresence>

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
          {((stage === 'idle' && asked) || stage === 'dropping' || stage === 'opening' || stage === 'packing') && (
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
