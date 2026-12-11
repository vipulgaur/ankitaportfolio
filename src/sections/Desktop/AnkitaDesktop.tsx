// Ankita Desktop: the portfolio the laptop in the hero opens into.
// Folders on the desktop and in the dock open real windows (Motion): focus
// order, drag by the title bar, minimise to the dock, maximise, close, Esc.
// On small screens windows open as full-screen sheets instead.
import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useDragControls, useReducedMotion } from 'motion/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'
import { DESKTOP_APPS, PROFILE, appById, type DesktopApp } from './desktopApps'
import { DesktopMenuBar, DesktopWallpaper, FolderIcon } from './DesktopParts'

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP)

type Win = { id: string; minimized: boolean; maximized: boolean; z: number }

function useIsNarrow() {
  const [narrow, setNarrow] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches)
  useEffect(() => {
    const m = window.matchMedia('(max-width: 767px)')
    const on = () => setNarrow(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  return narrow
}

export function AnkitaDesktop() {
  const [wins, setWins] = useState<Win[]>([])
  const zTop = useRef(10)
  const bounds = useRef<HTMLDivElement>(null)
  const openers = useRef(new Map<string, HTMLElement | null>())
  const narrow = useIsNarrow()
  const reduce = useReducedMotion()
  const section = useRef<HTMLElement>(null)

  // her name writes itself in, the headline rolls in word by word and the line
  // under it fades up, once, as the desktop arrives (it never hides again)
  useGSAP(
    (_ctx, contextSafe) => {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
      const title = section.current!.querySelector('#world-title')!
      const note = section.current!.querySelector('[data-hand]')!
      const sub = section.current!.querySelector('[data-sub]')!
      let split: SplitText | undefined
      // split only after the fonts load, or the word boxes come out wrong;
      // contextSafe keeps these tweens in this hook's cleanup
      const build = contextSafe!(() => {
        split = SplitText.create(title, { type: 'words', mask: 'words' })
        gsap
          .timeline({ scrollTrigger: { trigger: section.current, start: 'top 85%', once: true } })
          .from(note, { clipPath: 'inset(0 100% 0 0)', duration: 1, ease: 'power2.inOut' })
          .from(split.words, { yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: 0.07 }, 0.25)
          .from(sub, { opacity: 0, y: 10, duration: 0.8, ease: 'power2.out' }, 0.8)
      })
      let live = true
      document.fonts.ready.then(() => live && build())
      return () => {
        live = false
        split?.revert()
      }
    },
    { scope: section },
  )

  const focus = useCallback((id: string) => {
    zTop.current += 1
    const z = zTop.current
    setWins((ws) => ws.map((w) => (w.id === id ? { ...w, z, minimized: false } : w)))
  }, [])

  const open = useCallback(
    (id: string) => {
      if (!appById(id)) return
      openers.current.set(id, document.activeElement as HTMLElement | null)
      zTop.current += 1
      const z = zTop.current
      setWins((ws) => (ws.some((w) => w.id === id) ? ws.map((w) => (w.id === id ? { ...w, z, minimized: false } : w)) : [...ws, { id, minimized: false, maximized: false, z }]))
    },
    [],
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

  return (
    // sticky: the desktop holds still, fully on screen, while the project ring
    // slides up over it (the ring section paints above it)
    <section ref={section} id="world" aria-labelledby="world-title" className="sticky top-0 h-svh min-h-[640px] overflow-hidden text-ink">
      <DesktopWallpaper parallax />
      <DesktopMenuBar>
        <nav aria-label="Desktop menu" className="hidden items-center gap-4 sm:flex">
          {[
            ['Work', 'brand-strategy'],
            ['About', 'about'],
            ['Playground', 'playground'],
            ['Let’s talk', 'contact'],
          ].map(([label, id]) => (
            <button key={id} type="button" onClick={() => open(id)} className="rounded px-1.5 py-0.5 hover:bg-ink/5 focus-visible:outline-2 focus-visible:outline-aqua-deep">
              {label}
            </button>
          ))}
        </nav>
      </DesktopMenuBar>

      <div ref={bounds} className="absolute inset-x-0 bottom-0 top-9">
        <div className="pointer-events-none relative px-6 pt-10 md:px-14 md:pt-16">
          <p data-hand className="font-hand text-[clamp(1.5rem,2.4vw,2.2rem)] leading-none text-aqua-deep">Ankita Pahwa</p>
          <h2 id="world-title" className="mt-2 max-w-[15ch] font-display text-[clamp(2rem,4.8vw,4.6rem)] uppercase leading-[0.95] tracking-[-0.01em]" style={{ fontVariationSettings: "'wght' 560, 'SOFT' 60, 'opsz' 144" }}>
            She lives, breathe &amp; build stories.
          </h2>
          <p data-sub className="mt-4 max-w-[44ch] text-[clamp(0.95rem,1.2vw,1.15rem)] leading-snug text-ink/70">
            A creative mind with a strategic head. Building brands, shaping narratives and making ideas happen.
          </p>
        </div>

        <motion.div
          drag={!narrow}
          dragConstraints={bounds}
          dragMomentum={false}
          className="absolute bottom-[22%] left-[6%] hidden w-56 rotate-[-4deg] cursor-grab bg-lemon p-5 font-hand text-[1.8rem] leading-[1.05] shadow-[0_14px_30px_rgba(0,0,0,0.14)] active:cursor-grabbing md:block"
        >
          Wait, I have an idea.
        </motion.div>

        {/* folders */}
        <ul
          aria-label="Folders"
          className="absolute inset-x-4 bottom-28 grid grid-cols-3 gap-x-2 gap-y-4 sm:grid-cols-4 md:inset-x-auto md:bottom-auto md:right-8 md:top-8 md:grid-flow-col md:grid-cols-none md:grid-rows-6 md:gap-x-6 md:gap-y-3"
        >
          {DESKTOP_APPS.map((a, i) => (
            <motion.li
              key={a.id}
              // quick pop-in as soon as the desktop starts to show; never waits on
              // each folder being mostly on screen
              initial={reduce ? false : { opacity: 0, y: 14, scale: 0.9 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 24, delay: 0.05 + i * 0.025 }}
            >
              <button
                type="button"
                onClick={() => open(a.id)}
                className="group flex w-full flex-col items-center gap-1 rounded-xl p-1.5 outline-none focus-visible:bg-aqua/20 md:w-28"
                aria-label={`Open ${a.title}`}
              >
                <motion.span whileHover={{ y: -4, rotate: -3 }} whileTap={{ scale: 0.94 }} className="block">
                  <FolderIcon app={a} size={narrow ? 56 : 64} />
                </motion.span>
                <span className="max-w-full truncate rounded px-1 text-[12px] font-medium group-hover:bg-aqua-deep group-hover:text-cream group-focus-visible:bg-aqua-deep group-focus-visible:text-cream">
                  {a.file}
                </span>
              </button>
            </motion.li>
          ))}
        </ul>

        <AnimatePresence>
          {wins.map((w) => {
            const app = appById(w.id)!
            return w.minimized ? null : (
              <DesktopWindow
                key={w.id}
                app={app}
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

        {/* dock */}
        <nav aria-label="Dock" className="absolute bottom-5 left-1/2 z-[500] max-w-[96vw] -translate-x-1/2">
          <ul className="flex items-end gap-1.5 overflow-x-auto rounded-[22px] border border-white/60 bg-cream/85 px-3 py-2 shadow-[0_18px_40px_rgba(13,70,68,0.18)]">
            {DESKTOP_APPS.map((a) => {
              const running = wins.some((w) => w.id === a.id)
              return (
                <li key={a.id} className="relative flex flex-col items-center">
                  <motion.button
                    type="button"
                    whileHover={{ y: -8, scale: 1.18 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                    onClick={() => open(a.id)}
                    title={a.title}
                    aria-label={`${a.title}${running ? ' (open)' : ''}`}
                    className="rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-aqua-deep"
                  >
                    <FolderIcon app={a} size={narrow ? 34 : 44} />
                  </motion.button>
                  <span aria-hidden className={`mt-0.5 size-1 rounded-full ${running ? 'bg-ink/70' : 'bg-transparent'}`} />
                </li>
              )
            })}
          </ul>
        </nav>
      </div>
      {/* mists the desktop over in aqua as it sinks back behind the project ring */}
      <div data-recede-shade aria-hidden className="pointer-events-none absolute inset-0 z-[900] bg-[#d6efeb] opacity-0" />
    </section>
  )
}

function DesktopWindow({
  app,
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
      style={{ zIndex: z }}
      className={
        maximized
          ? 'absolute inset-2 flex flex-col overflow-hidden rounded-2xl border border-white/70 bg-cream shadow-[0_30px_80px_rgba(13,60,58,0.28)] md:inset-4'
          : 'absolute flex max-h-[72%] w-[min(560px,90vw)] flex-col overflow-hidden rounded-2xl border border-white/70 bg-cream shadow-[0_30px_80px_rgba(13,60,58,0.28)]'
      }
      {...(!maximized && { style: { zIndex: z, left: `calc(18% + ${offset}px)`, top: `calc(10% + ${offset}px)` } })}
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
      <div className="overflow-y-auto px-6 pb-8 pt-6 md:px-8" data-lenis-prevent>
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-aqua-deep">{app.kicker}</p>
        <h3 ref={titleRef} tabIndex={-1} id={`win-${app.id}`} className="mt-1 font-display text-[clamp(1.8rem,3vw,2.6rem)] leading-[1] tracking-[-0.01em] outline-none">
          {app.title}
        </h3>
        {app.id === 'contact' && <p className="mt-4 max-w-[38ch] text-[15px] leading-relaxed text-ink/75">{PROFILE.closingLine}</p>}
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
        {app.id === 'contact' && <ContactBlock />}
      </div>
    </motion.div>
  )
}

function ContactBlock() {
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
      <form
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
      </form>
    </section>
  )
}
