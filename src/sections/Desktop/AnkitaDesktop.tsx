// Ankita Desktop: the portfolio the laptop in the hero opens into.
// Folders on the desktop and in the dock open real windows (Motion): focus
// order, drag by the title bar, minimise to the dock, maximise, close, Esc.
// On small screens windows open as full-screen sheets instead.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useDragControls } from 'motion/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { PROFILE, appById, type DesktopApp } from './desktopApps'
import { AboutBook } from './AboutBook'
import { BookPopup } from '../Hero/BookPopup'
import { DesktopHome } from './DesktopHome'
import { getLenis, layoutTop, setScrollNow, smoothScrollTo } from '../../lib/useSmoothScroll'
import { stopFilm } from '../../experience/film'

gsap.registerPlugin(ScrollTrigger)

type Win = { id: string; minimized: boolean; maximized: boolean; z: number }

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
  const [active, setActive] = useState(false)
  const activeRef = useRef(false)
  /** Scrolled clear of the spot where the laptop's copy and this one swap. */
  const [clear, setClear] = useState(false)
  const dismissed = useRef(false)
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
    setWins((ws) => ws.map((w) => (w.id === id ? { ...w, z, minimized: false } : w)))
  }, [])

  const open = useCallback(
    (id: string) => {
      if (!appById(id)) return
      dismissed.current = false
      enter()
      openers.current.set(id, document.activeElement as HTMLElement | null)
      zTop.current += 1
      const z = zTop.current
      setWins((ws) => (ws.some((w) => w.id === id) ? ws.map((w) => (w.id === id ? { ...w, z, minimized: false } : w)) : [...ws, { id, minimized: false, maximized: false, z }]))
    },
    [enter],
  )

  const close = useCallback((id: string) => {
    setWins((ws) => ws.filter((w) => w.id !== id))
    const back = openers.current.get(id)
    if (back && document.contains(back)) back.focus({ preventScroll: true })
  }, [])

  const toggle = (id: string, key: 'minimized' | 'maximized') =>
    setWins((ws) => ws.map((w) => (w.id === id ? { ...w, [key]: !w[key] } : w)))

  // the hero, the nav and the laptop preview open apps through this event
  useEffect(() => {
    const onOpen = (e: Event) => open((e as CustomEvent<string>).detail)
    window.addEventListener('desktop:open', onOpen)
    return () => window.removeEventListener('desktop:open', onOpen)
  }, [open])

  // Esc closes the front-most window
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      const visible = wins.filter((w) => !w.minimized)
      if (!visible.length) return
      const front = visible.reduce((a, b) => (a.z > b.z ? a : b))
      close(front.id)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [wins, close])

  const windows = (
        <AnimatePresence>
          {wins.map((w) => {
            const app = appById(w.id)!
            return w.minimized ? null : (
              <DesktopWindow
                key={w.id}
                app={app}
                viewportSheet={narrow}
                index={wins.indexOf(w)}
                z={w.z}
                maximized={w.maximized || narrow}
                draggable={!narrow && !w.maximized}
                bounds={bounds}
                onFocus={() => focus(w.id)}
                onClose={() => close(w.id)}
                onMinimize={() => toggle(w.id, 'minimized')}
                onMaximize={() => toggle(w.id, 'maximized')}
              />
            )
          })}
        </AnimatePresence>

  )

  const bookOpen = wins.some((w) => w.id === 'about' && !w.minimized)
  const content = (
    <div ref={bounds} data-testid="desktop-mode" data-active={active} className={active ? 'fixed inset-0 z-[1000] overflow-hidden text-ink' : 'relative h-full overflow-hidden text-ink'}>
      <DesktopHome open={open} wins={wins} narrow={narrow} locked={active} />
      <AnimatePresence>
        {bookOpen && <motion.div key="book-backdrop" data-testid="desktop-book-blur" aria-hidden initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="absolute inset-0 z-[550] bg-cream/15 backdrop-blur-[8px]" />}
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
    </section>
  )
}

function DesktopWindow({
  app,
  viewportSheet,
  index,
  z,
  maximized,
  draggable,
  bounds,
  onFocus,
  onClose,
  onMinimize,
  onMaximize,
}: {
  app: DesktopApp
  viewportSheet: boolean
  index: number
  z: number
  maximized: boolean
  draggable: boolean
  bounds: React.RefObject<HTMLDivElement | null>
  onFocus: () => void
  onClose: () => void
  onMinimize: () => void
  onMaximize: () => void
}) {
  const drag = useDragControls()
  const titleRef = useRef<HTMLHeadingElement>(null)
  // preventScroll: a plain focus() would jump the page to the window, fighting
  // the smooth scroll that brings the visitor here from the hero or the ring
  useEffect(() => titleRef.current?.focus({ preventScroll: true }), [])
  const offset = (index % 5) * 28

  if (app.id === 'about') return (
    <motion.div
      role="dialog"
      aria-modal="false"
      aria-labelledby={`win-${app.id}`}
      data-testid="about-book-cutout"
      onPointerDown={onFocus}
      initial={{ opacity: 0, scale: 0.92, y: 24 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96, y: 16 }}
      transition={{ type: 'spring', stiffness: 320, damping: 30 }}
      style={{ zIndex: 1000 + z }}
      className="about-book-cutout"
    >
      <h3 ref={titleRef} tabIndex={-1} id={`win-${app.id}`} className="sr-only">{app.title}</h3>
      <button type="button" onClick={onClose} aria-label={`Close ${app.title}`} className="about-book-close">×</button>
      <div className="about-book-window min-h-0 flex-1" data-lenis-prevent><AboutBook /></div>
    </motion.div>
  )

  return (
    <motion.div
      role="dialog"
      aria-modal="false"
      aria-labelledby={`win-${app.id}`}
      drag={draggable}
      dragControls={drag}
      dragListener={false}
      dragConstraints={bounds}
      dragMomentum={false}
      onPointerDown={onFocus}
      initial={{ opacity: 0, scale: 0.86, y: 30 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, y: 20, transition: { duration: 0.18 } }}
      transition={{ type: 'spring', stiffness: 320, damping: 30 }}
      style={{ zIndex: viewportSheet ? 1000 + z : app.id === 'about' ? 600 + z : z }}
      className={
        viewportSheet
          ? 'fixed inset-x-2 bottom-2 top-10 flex flex-col overflow-hidden rounded-2xl border border-white/70 bg-cream shadow-[0_30px_80px_rgba(13,60,58,0.28)]'
          : maximized
          ? 'absolute inset-2 flex flex-col overflow-hidden rounded-2xl border border-white/70 bg-cream shadow-[0_30px_80px_rgba(13,60,58,0.28)] md:inset-4'
          : `absolute flex ${app.id === 'about' ? 'h-[86%]' : 'max-h-[72%]'} w-[min(820px,90vw)] flex-col overflow-hidden rounded-2xl border border-white/70 bg-cream shadow-[0_30px_80px_rgba(13,60,58,0.28)]`
      }
      {...(!maximized && { style: { zIndex: app.id === 'about' ? 600 + z : z, left: `calc(18% + ${offset}px)`, top: `calc(10% + ${offset}px)` } })}
    >
      <div
        onPointerDown={(e) => draggable && drag.start(e)}
        className={`flex h-11 shrink-0 items-center gap-3 border-b border-ink/10 bg-white/50 px-4 ${draggable ? 'cursor-grab active:cursor-grabbing' : ''}`}
      >
        <div className="flex gap-2">
          <button type="button" onClick={onClose} aria-label={`Close ${app.title}`} className="size-3.5 rounded-full bg-[#ff6159] outline-none ring-offset-1 focus-visible:ring-2 focus-visible:ring-aqua-deep" />
          <button type="button" onClick={onMinimize} aria-label={`Minimise ${app.title}`} className="size-3.5 rounded-full bg-[#ffbd2e] outline-none ring-offset-1 focus-visible:ring-2 focus-visible:ring-aqua-deep" />
          <button type="button" onClick={onMaximize} aria-label={`${maximized ? 'Restore' : 'Maximise'} ${app.title}`} className="hidden size-3.5 rounded-full bg-[#28c941] outline-none ring-offset-1 focus-visible:ring-2 focus-visible:ring-aqua-deep md:block" />
        </div>
        <span className="truncate text-[13px] font-medium text-ink/60">{app.file}</span>
      </div>
      <div className={app.id === 'about' ? 'about-book-window min-h-0 flex-1' : 'min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pb-8 pt-6 md:px-8'} data-lenis-prevent>
        <p className={app.id === 'about' ? 'sr-only' : 'text-[11px] font-medium uppercase tracking-[0.2em] text-aqua-deep'}>{app.kicker}</p>
        <h3 ref={titleRef} tabIndex={-1} id={`win-${app.id}`} className={app.id === 'about' ? 'sr-only' : 'mt-1 font-display text-[clamp(1.8rem,3vw,2.6rem)] leading-[1] tracking-[-0.01em] outline-none'}>
          {app.title}
        </h3>
        {app.id === 'contact' && <p className="mt-4 max-w-[38ch] text-[15px] leading-relaxed text-ink/75">{PROFILE.closingLine}</p>}
        {app.id === 'about' && <AboutBook />}
        {app.id === 'social' && <div className="mt-6"><BookPopup /></div>}
        {app.sections.map((s) => (
          <section key={s.title} className="mt-7">
            <h4 className="font-display text-xl font-semibold">{s.title}</h4>
            {s.intro && <p className="mt-1 text-[14px] text-ink/60">{s.intro}</p>}
            <ul className={app.id === 'brain' || app.id === 'random-things' ? 'mt-3 grid grid-cols-2 gap-3' : 'mt-3 space-y-2'}>
              {s.items.map((it) =>
                app.id === 'brain' || app.id === 'random-things' ? (
                  <li key={it.title} className="rotate-[-1deg] bg-lemon p-4 font-hand text-[1.45rem] leading-[1.05] shadow-[0_8px_18px_rgba(0,0,0,0.1)] even:rotate-[1.5deg]">
                    {it.title}
                  </li>
                ) : (
                  <li key={it.title} className="flex items-start justify-between gap-4 rounded-xl bg-white/70 px-4 py-3 ring-1 ring-ink/5">
                    <div>
                      <p className="font-medium">{it.title}</p>
                      {it.note && <p className="text-[13px] text-ink/60">{it.note}</p>}
                    </div>
                    {it.needsInput && (
                      <span className="shrink-0 rounded-full border border-dashed border-aqua-deep/50 px-2 py-0.5 text-[11px] text-aqua-deep">content from Ankita</span>
                    )}
                  </li>
                ),
              )}
            </ul>
          </section>
        ))}
        {(app.id === 'contact' || app.id === 'online') && <ContactBlock onlineOnly={app.id === 'online'} />}
      </div>
    </motion.div>
  )
}

function ContactBlock({ onlineOnly = false }: { onlineOnly?: boolean }) {
  const links = [
    ['Email', PROFILE.email && `mailto:${PROFILE.email}`],
    ['LinkedIn', PROFILE.linkedin],
    ['Instagram', PROFILE.instagram],
    ['Resume', PROFILE.resumeUrl],
  ] as const
  return (
    <section className="mt-7">
      <h4 className="font-display text-xl font-semibold">Find me</h4>
      <ul className="mt-3 flex flex-wrap gap-2">
        {links.map(([label, href]) =>
          href ? (
            <li key={label}>
              <a href={href} className="inline-block rounded-full bg-ink px-4 py-2 text-[14px] text-cream" target={label === 'Email' ? undefined : '_blank'} rel="noreferrer">
                {label}
              </a>
            </li>
          ) : (
            <li key={label} className="rounded-full border border-dashed border-aqua-deep/50 px-4 py-2 text-[14px] text-aqua-deep">
              {label} · content from Ankita
            </li>
          ),
        )}
      </ul>
      {!onlineOnly && <form
        className="mt-6 grid gap-3"
        onSubmit={(e) => {
          e.preventDefault()
          if (!PROFILE.email) return
          const f = new FormData(e.currentTarget)
          const body = `${f.get('message') ?? ''}\n\n— ${f.get('name') ?? ''}`
          window.location.href = `mailto:${PROFILE.email}?subject=${encodeURIComponent(`Hello from ${f.get('name') ?? 'your website'}`)}&body=${encodeURIComponent(body)}`
        }}
      >
        <label className="grid gap-1 text-[13px] font-medium">
          Your name
          <input name="name" required className="rounded-lg bg-white/80 px-3 py-2 text-[15px] font-normal ring-1 ring-ink/10 focus:outline-2 focus:outline-aqua-deep" />
        </label>
        <label className="grid gap-1 text-[13px] font-medium">
          What should we make?
          <textarea name="message" required rows={3} className="rounded-lg bg-white/80 px-3 py-2 text-[15px] font-normal ring-1 ring-ink/10 focus:outline-2 focus:outline-aqua-deep" />
        </label>
        <button type="submit" disabled={!PROFILE.email} className="justify-self-start rounded-full bg-aqua-deep px-5 py-2.5 text-[14px] font-medium text-cream disabled:opacity-50">
          Send it
        </button>
        {!PROFILE.email && <p className="text-[12px] text-ink/55">The form goes live once Ankita’s email address is added.</p>}
      </form>}
    </section>
  )
}
