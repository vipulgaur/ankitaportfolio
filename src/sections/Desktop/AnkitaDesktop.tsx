// Ankita Desktop: the portfolio the laptop in the hero opens into.
// Every folder floats in the same frame as About Ankita, on a sheet or in a book,
// with the desktop soft behind it. The Ankita Lore has no sheet: its jar comes out
// of the folder and opens exactly as the one in the tote bag does (JarOverlay).
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal, flushSync } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { appById, type DesktopApp } from './desktopApps'
import { AboutBook } from './AboutBook'
import { FolderContent } from './FolderContent'
import { RESUME } from '../../content/site'
import type { NoteId } from '../../content/projects'
import { journey } from '../Projects/journey'
import { JarOverlay } from '../Jar/JarOverlay'
import '../../components/reading/BookFrame.css'
import { cutTo, jumpTo } from '../../lib/goTo'
import { useLayer } from '../../lib/layers'
import { DesktopHome } from './DesktopHome'
import { getLenis, layoutTop, setScrollNow, smoothScrollTo } from '../../lib/useSmoothScroll'
import { stopFilm } from '../../experience/film'

gsap.registerPlugin(ScrollTrigger)

/** Folders that are a note, with or without a deck behind it. */
const NOTE_FOLDERS: Partial<Record<string, NoteId>> = { social: 'social-media', creator: 'creator-portfolio', hosting: 'hosting', podcasts: 'podcasts' }

type Win = { id: string; z: number }

/** The Ankita Lore's folder, when it's in sight: where its jar comes from. */
function loreFolder() {
  const icon = document.querySelector('[data-testid=desktop-mode] [data-folder=lore] svg')
  const r = icon?.getBoundingClientRect()
  if (!r?.width || r.bottom < 0 || r.top > innerHeight) return undefined
  // the jar is taller than it is wide: it starts in the middle of the icon
  const w = r.height * 0.6
  return { x: r.left + (r.width - w) / 2, y: r.top + (r.height - (w * 4) / 3) / 2, w }
}

function useIsNarrow() {
  const [narrow, setNarrow] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 1023px)').matches)
  useEffect(() => {
    const m = window.matchMedia('(max-width: 1023px)')
    const on = () => setNarrow(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  return narrow
}

export function AnkitaDesktop() {
  const [wins, setWins] = useState<Win[]>([])
  const [jar, setJar] = useState(false)
  const [active, setActive] = useState(false)
  const activeRef = useRef(false)
  /** Scrolled clear of the spot where the laptop's copy and this one swap. */
  const [clear, setClear] = useState(false)
  const dismissed = useRef(false)
  /** The visitor left the desktop for a section below, and can come straight back
   *  to the folder they left from. */
  const [away, setAway] = useState(false)
  const leftFrom = useRef<string | null>(null)
  /** Where a chapter button is taking the visitor, past the desktop without stopping. */
  const passingTo = useRef<number | null>(null)
  const zTop = useRef(10)
  const bounds = useRef<HTMLDivElement>(null)
  const openers = useRef(new Map<string, HTMLElement | null>())
  const narrow = useIsNarrow()
  const section = useRef<HTMLElement>(null)

  /** The page has reached the desktop and waits for the dive to finish landing. */
  const landing = useRef(0)

  const enter = useCallback(() => {
    if (activeRef.current) return
    window.clearTimeout(landing.current)
    landing.current = 0
    passingTo.current = null
    stopFilm()
    activeRef.current = true
    window.dispatchEvent(new CustomEvent('desktop:mode', { detail: true }))
    setAway(false)
    setActive(true)
  }, [])

  // The section starts exactly where the hero's dive ends, showing the same
  // picture as the laptop screen does there, so swapping one for the other can't
  // be seen, in either direction.
  useEffect(() => {
    const el = section.current
    if (!el) return
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const top = () => layoutTop(el)
    const show = (on: boolean) => {
      if (still) return
      el.style.visibility = on ? '' : 'hidden'
      document.documentElement.toggleAttribute('data-at-desktop', on)
    }
    // stop the page here, let the zoom glide to its end, then lock
    const land = () => {
      if (landing.current || activeRef.current) return
      stopFilm()
      getLenis()?.stop()
      setScrollNow(top())
      landing.current = window.setTimeout(enter, 1400)
    }
    show(false)
    const trigger = ScrollTrigger.create({
      trigger: el,
      start: 'top top+=1',
      onEnter: () => {
        const within = window.scrollY < top() + el.offsetHeight
        if (dismissed.current || passingTo.current !== null || !within) return show(true)
        if (still) enter()
        else land()
      },
      onLeaveBack: () => {
        // coming up from below without having been here: stop once it fills the screen
        // (an instant jump to the top passes here too, without stopping)
        if (!activeRef.current && !dismissed.current && passingTo.current === null && !landing.current && window.scrollY > top() - innerHeight * 0.5) {
          setScrollNow(top())
          return enter()
        }
        if (!activeRef.current) show(false)
      },
    })
    const onEnter = () => { if (!dismissed.current && passingTo.current === null) enter() }
    const onUnlocked = () => show(true)
    const onPass = (e: Event) => { passingTo.current = (e as CustomEvent<number | null>).detail }
    // scrolling by hand on the way: back to the normal rules from here
    const onTakeover = () => {
      if (passingTo.current === null) return
      passingTo.current = null
      dismissed.current = window.scrollY >= top() + el.offsetHeight
    }
    const onScroll = () => {
      if (activeRef.current) return
      if (passingTo.current !== null && window.scrollY >= passingTo.current - 4) {
        // arrived below the desktop: same as having pressed Exit
        passingTo.current = null
        dismissed.current = true
      }
      setClear(window.scrollY > top() + 24)
      if (window.scrollY < top() + el.offsetHeight) setAway(false)
      if (window.scrollY < top() - innerHeight * 0.5) dismissed.current = false
    }
    window.addEventListener('desktop:enter', onEnter)
    window.addEventListener('desktop:unlocked', onUnlocked)
    window.addEventListener('desktop:pass', onPass)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('wheel', onTakeover, { passive: true })
    window.addEventListener('touchstart', onTakeover, { passive: true })
    return () => {
      trigger.kill()
      window.clearTimeout(landing.current)
      landing.current = 0
      document.documentElement.removeAttribute('data-at-desktop')
      window.removeEventListener('desktop:enter', onEnter)
      window.removeEventListener('desktop:unlocked', onUnlocked)
      window.removeEventListener('desktop:pass', onPass)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('wheel', onTakeover)
      window.removeEventListener('touchstart', onTakeover)
    }
  }, [enter])

  // layout effect: pinning and letting go must happen before the browser paints
  useLayoutEffect(() => {
    if (!active) return
    const y = window.scrollY
    const body = document.body
    const html = document.documentElement
    const old = { position: body.style.position, top: body.style.top, width: body.style.width, overflow: body.style.overflow, htmlOverflow: html.style.overflow }
    getLenis()?.stop()
    Object.assign(body.style, { position: 'fixed', top: `${-y}px`, width: '100%', overflow: 'hidden' })
    html.style.overflow = 'hidden'
    return () => {
      Object.assign(body.style, { position: old.position, top: old.top, width: old.width, overflow: old.overflow })
      html.style.overflow = old.htmlOverflow
      getLenis()?.start()
      getLenis()?.resize()
      // the page's own copy of the desktop takes over in the same place
      if (section.current) setScrollNow(layoutTop(section.current))
      window.dispatchEvent(new Event('desktop:unlocked'))
    }
  }, [active])

  const exit = () => {
    dismissed.current = true
    activeRef.current = false
    window.dispatchEvent(new CustomEvent('desktop:mode', { detail: false }))
    setWins([])
    setActive(false)
    // the project ring is set up again first, then slides up over the desktop
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (!section.current) return
      // unlocking first restores the old position, which can count as "well above"
      dismissed.current = true
      smoothScrollTo(layoutTop(section.current) + section.current.offsetHeight, 1.8)
    }))
  }

  const focus = useCallback((id: string) => {
    zTop.current += 1
    const z = zTop.current
    setWins((ws) => ws.map((w) => (w.id === id ? { ...w, z } : w)))
  }, [])

  /** Leave for a section further down (the gallery, the tote bag, the contact desk). */
  const leave = useCallback((id: string) => {
    const fromDesktop = activeRef.current
    // the folder just opened, or the one whose window the visitor was in
    const at = document.activeElement
    leftFrom.current = at?.closest<HTMLElement>('[data-folder]')?.dataset.folder ?? at?.closest('[role=dialog]')?.getAttribute('aria-labelledby')?.replace(/^win-/, '') ?? null
    cutTo(() => {
      dismissed.current = true
      if (fromDesktop) {
        activeRef.current = false
        window.dispatchEvent(new CustomEvent('desktop:mode', { detail: false }))
        // the page must be unlocked before it can be moved
        flushSync(() => {
          setWins([])
          setActive(false)
        })
        dismissed.current = true
      } else {
        const target = document.getElementById(id)
        if (target) window.dispatchEvent(new CustomEvent('desktop:pass', { detail: layoutTop(target) }))
      }
      jumpTo(id)
      document.getElementById(id)?.focus({ preventScroll: true })
      setAway(fromDesktop)
    })
  }, [])
  useEffect(() => {
    const onLeave = (e: Event) => leave((e as CustomEvent<string>).detail)
    window.addEventListener('desktop:leave', onLeave)
    return () => window.removeEventListener('desktop:leave', onLeave)
  }, [leave])

  const comeBack = () =>
    cutTo(() => {
      dismissed.current = false
      flushSync(enter)
      bounds.current?.querySelector<HTMLElement>(`[data-folder='${leftFrom.current ?? ''}']`)?.focus({ preventScroll: true })
    })
  // the browser's Back button does the same as the button on screen
  useLayer(away, comeBack)

  const open = useCallback(
    (id: string) => {
      // these two live on the page itself, not in a window
      if (id === 'roll') return leave('photos')
      if (id === 'contact') return leave('contact')
      if (!appById(id)) return
      dismissed.current = false
      enter()
      // a folder that is one note opens straight onto it
      const note = NOTE_FOLDERS[id]
      if (note) return journey.openNote(note)
      if (id === 'resume') {
        const link = document.createElement('a')
        link.href = RESUME.href
        link.download = RESUME.filename
        link.click()
        return journey.openDeck('resume')
      }
      openers.current.set(id, document.activeElement as HTMLElement | null)
      if (id === 'lore') return setJar(true)
      zTop.current += 1
      const z = zTop.current
      setWins((ws) => (ws.some((w) => w.id === id) ? ws.map((w) => (w.id === id ? { ...w, z } : w)) : [...ws, { id, z }]))
    },
    [enter, leave],
  )

  const refocus = (id: string) => {
    const back = openers.current.get(id)
    if (back && document.contains(back)) back.focus({ preventScroll: true })
  }
  const close = useCallback((id: string) => {
    setWins((ws) => ws.filter((w) => w.id !== id))
    refocus(id)
  }, [])
  const closeJar = () => {
    setJar(false)
    // once its dialog has let go of the focus
    requestAnimationFrame(() => refocus('lore'))
  }

  // the hero, the nav and the laptop preview open apps through this event
  useEffect(() => {
    const onOpen = (e: Event) => open((e as CustomEvent<string>).detail)
    window.addEventListener('desktop:open', onOpen)
    return () => window.removeEventListener('desktop:open', onOpen)
  }, [open])

  // Esc closes the front-most window
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // a dialog above the desktop has already used this Escape
      if (e.key !== 'Escape' || e.defaultPrevented) return
      if (!wins.length) return
      const front = wins.reduce((a, b) => (a.z > b.z ? a : b))
      close(front.id)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [wins, close])

  const windows = (
    <AnimatePresence>
      {wins.map((w) => <FolderSheet key={w.id} app={appById(w.id)!} z={w.z} onFocus={() => focus(w.id)} onClose={() => close(w.id)} />)}
    </AnimatePresence>
  )

  const content = (
    <div ref={bounds} data-testid="desktop-mode" data-active={active} className={active ? 'fixed inset-0 z-[1000] overflow-hidden text-ink' : 'relative h-full overflow-hidden text-ink'}>
      <DesktopHome open={open} wins={wins} narrow={narrow} locked={active} />
      <AnimatePresence>
        {wins.length > 0 && <motion.div key="book-backdrop" data-testid="desktop-book-blur" aria-hidden initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="absolute inset-0 z-[550] bg-cream/15 backdrop-blur-[8px]" />}
      </AnimatePresence>
      {windows}
      <button type="button" onClick={active ? exit : () => { dismissed.current = false; enter() }} style={{ opacity: active || clear ? 1 : 0 }} className="absolute right-3 top-1 z-[950] transition-opacity duration-300 starting:opacity-0 rounded-full bg-aqua-deep px-3 py-1.5 text-[12px] font-medium text-cream shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream">
        {active ? 'Exit desktop mode' : 'Enter desktop mode'}
      </button>
    </div>
  )
  return (
    <section ref={section} id="world" aria-label="Ankita Desktop" className="relative h-svh motion-safe:-mt-[max(100svh,640px)]">
      {active ? createPortal(content, document.body) : content}
      {jar && <JarOverlay entry="lore" spot={loreFolder} onClosed={closeJar} />}
      {away && createPortal(
        <button type="button" className="desktop-return" onClick={comeBack}>
          <span aria-hidden>←</span> Back to my desktop
        </button>,
        document.body,
      )}
    </section>
  )
}

/** A folder, floating over the desktop in the About book's frame. */
function FolderSheet({ app, z, onFocus, onClose }: { app: DesktopApp; z: number; onFocus: () => void; onClose: () => void }) {
  const titleRef = useRef<HTMLHeadingElement>(null)
  // preventScroll: a plain focus() would jump the page to the window, fighting
  // the smooth scroll that brings the visitor here from the hero or the ring
  useEffect(() => titleRef.current?.focus({ preventScroll: true }), [])
  // the browser's Back button closes the front window
  useLayer(true, onClose)

  const closer = <button type="button" onClick={onClose} aria-label={`Close ${app.title}`} className="book-close">×</button>
  return (
    <motion.div
      role="dialog"
      aria-modal="false"
      aria-labelledby={`win-${app.id}`}
      data-testid={`${app.id}-cutout`}
      onPointerDown={onFocus}
      initial={{ opacity: 0, scale: 0.92, y: 24 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96, y: 16 }}
      transition={{ type: 'spring', stiffness: 320, damping: 30 }}
      style={{ zIndex: 1000 + z }}
      className={`book-frame absolute ${app.id === 'about' ? '' : 'desk-sheet'}`}
    >
      <h3 ref={titleRef} tabIndex={-1} id={`win-${app.id}`} className="sr-only">{app.title}</h3>
      {app.id === 'about' ? (
        <>
          {closer}
          <div className="book-window" data-lenis-prevent><AboutBook /></div>
        </>
      ) : <FolderContent id={app.id} close={closer} />}
    </motion.div>
  )
}
