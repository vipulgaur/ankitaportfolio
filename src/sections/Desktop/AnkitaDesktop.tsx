// Ankita Desktop: the portfolio the laptop in the hero opens into. The page only rests
// here for a moment; scrolling carries on down whenever the visitor does.
// A folder opens over wherever it was asked for (the desktop, the header, the
// shortcuts at the end of the page) in the same frame as About Ankita, and closing it
// leaves the visitor exactly there. The Ankita Lore has no sheet: its jar comes out of
// the folder and opens as the one in the tote bag does (JarOverlay). The menus' Playground
// holds that jar and the tote bag together (sections/Playground).
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal, flushSync } from 'react-dom'
import * as Dialog from '@radix-ui/react-dialog'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { RESUME } from '../../content/site'
import type { NoteId } from '../../content/projects'
import { stopFilm } from '../../experience/film'
import { cutTo, jumpTo } from '../../lib/goTo'
import { useLayer } from '../../lib/layers'
import { usePageLock } from '../../lib/pageLock'
import { layoutTop, setScrollNow, smoothScrollTo } from '../../lib/useSmoothScroll'
import { JarOverlay } from '../Jar/JarOverlay'
import { Playground } from '../Playground/Playground'
import { journey } from '../Projects/journey'
import { AboutBook } from './AboutBook'
import { DesktopHome } from './DesktopHome'
import { FolderContent } from './FolderContent'
import { appById, type DesktopApp } from './desktopApps'
import '../../components/reading/BookFrame.css'
import './Desktop.css'

gsap.registerPlugin(ScrollTrigger)

/** Folders that are a note, with or without a deck behind it. */
const NOTE_FOLDERS: Partial<Record<string, NoteId>> = { brand: 'brand-thinking', social: 'social-media', creator: 'creator-portfolio', hosting: 'hosting', podcasts: 'podcasts' }

/** The Ankita Lore's folder, when one is in sight: where its jar comes from. */
function loreFolder() {
  for (const icon of document.querySelectorAll('[data-folder=lore] svg')) {
    const r = icon.getBoundingClientRect()
    // not the one on the laptop's screen in the hero, nor one the visitor can't see
    if (!r.width || r.bottom < 0 || r.top > innerHeight || icon.closest('[inert]') || getComputedStyle(icon).visibility === 'hidden') continue
    // the jar is taller than it is wide: it starts in the middle of the icon
    const w = r.height * 0.6
    return { x: r.left + (r.width - w) / 2, y: r.top + (r.height - (w * 4) / 3) / 2, w }
  }
  return undefined
}

export function AnkitaDesktop() {
  const section = useRef<HTMLElement>(null)
  const [folder, setFolder] = useState<string | null>(null)
  const [jar, setJar] = useState(false)
  const [playing, setPlaying] = useState(false)
  /** What gets the focus back once a folder closes. */
  const opener = useRef<HTMLElement | null>(null)
  /** The visitor went from the desktop to a section further down, and can come
   *  straight back to the folder they left from. */
  const [away, setAway] = useState(false)
  const leftFrom = useRef<string | null>(null)
  /** It has taken the laptop screen's place, so its folders can be opened (always, without the zoom). */
  const [ready, setReady] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  /** The colours have just come in: "All set! Pick a folder" stands under them for a moment. */
  const [hello, setHello] = useState(false)

  // The section starts exactly where the hero's dive ends, showing the same picture as
  // the laptop screen does there, so swapping one for the other can't be seen, in
  // either direction. The hero says when its zoom has settled (landed), and when the
  // laptop has visibly pulled back from the window again (leaving). Between the two
  // is a buffer: a small scroll at the edge swaps the copies but changes neither.
  useEffect(() => {
    const el = section.current
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const html = document.documentElement
    let on = false
    let quiet = 0
    const show = (shown: boolean) => {
      el.style.visibility = shown ? '' : 'hidden'
      html.toggleAttribute('data-at-desktop', shown)
    }
    const onLanded = () => {
      show(true)
      if (on) return
      on = true
      setReady(true)
      setHello(true)
      window.clearTimeout(quiet)
      quiet = window.setTimeout(() => setHello(false), 3000)
    }
    const onLeaving = () => {
      on = false
      window.clearTimeout(quiet)
      setReady(false)
      setHello(false)
    }
    show(false)
    const trigger = ScrollTrigger.create({ trigger: el, start: 'top top+=1', onLeaveBack: () => show(false) })
    window.addEventListener('desktop:landed', onLanded)
    window.addEventListener('desktop:leaving', onLeaving)
    return () => {
      trigger.kill()
      window.clearTimeout(quiet)
      el.style.visibility = ''
      html.removeAttribute('data-at-desktop')
      window.removeEventListener('desktop:landed', onLanded)
      window.removeEventListener('desktop:leaving', onLeaving)
    }
  }, [])

  // One mark on the page for both copies, this desktop and the laptop's picture of it:
  // they take their colours and the line under the folders from it, so they always
  // look the same (Desktop.css).
  useLayoutEffect(() => {
    const html = document.documentElement
    html.toggleAttribute('data-desk-ready', ready)
    html.toggleAttribute('data-desk-hello', ready && hello)
  }, [ready, hello])
  useEffect(() => () => {
    document.documentElement.removeAttribute('data-desk-ready')
    document.documentElement.removeAttribute('data-desk-hello')
  }, [])

  const close = useCallback(() => {
    setFolder(null)
    setPlaying(false)
  }, [])

  /** On to a section further down the page (the tote bag, the contact desk). */
  const leave = useCallback((id: string) => {
    stopFilm()
    const at = document.activeElement
    const from = at?.closest<HTMLElement>('[data-folder]')?.dataset.folder ?? at?.closest<HTMLElement>('[data-window]')?.dataset.window ?? null
    const desk = section.current?.getBoundingClientRect()
    const fromDesktop = !!desk && desk.top <= 4 && desk.bottom > innerHeight / 2
    cutTo(() => {
      leftFrom.current = from
      opener.current = null
      // whatever is open lets go of the page before it is moved
      flushSync(close)
      jumpTo(id)
      document.getElementById(id)?.focus({ preventScroll: true })
      setAway(fromDesktop)
    })
  }, [close])

  const comeBack = () =>
    cutTo(() => {
      const el = section.current!
      setAway(false)
      setScrollNow(layoutTop(el) + 2)
      el.querySelector<HTMLElement>(`[data-folder='${leftFrom.current ?? ''}']`)?.focus({ preventScroll: true })
    })
  // the browser's Back button does the same as the button on screen
  useLayer(away, comeBack)
  // scrolled back up by hand
  useEffect(() => {
    if (!away) return
    const onScroll = () => {
      const el = section.current
      if (el && window.scrollY < layoutTop(el) + el.offsetHeight / 2) setAway(false)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [away])

  const open = useCallback(
    (id: string) => {
      if (id === 'contact') return leave('contact')
      if (id !== 'playground' && !appById(id)) return
      stopFilm()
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
      opener.current = document.activeElement as HTMLElement | null
      if (id === 'playground') setPlaying(true)
      else if (id === 'lore') setJar(true)
      else setFolder(id)
    },
    [leave],
  )

  // the header, the shortcuts and the folders themselves all ask through these
  useEffect(() => {
    const onOpen = (e: Event) => open((e as CustomEvent<string>).detail)
    const onLeave = (e: Event) => leave((e as CustomEvent<string>).detail)
    window.addEventListener('desktop:open', onOpen)
    window.addEventListener('desktop:leave', onLeave)
    return () => {
      window.removeEventListener('desktop:open', onOpen)
      window.removeEventListener('desktop:leave', onLeave)
    }
  }, [open, leave])

  const refocus = () => {
    const back = opener.current
    if (back && document.contains(back)) back.focus({ preventScroll: true })
  }
  const explore = () => {
    const work = document.getElementById('work')
    if (work) smoothScrollTo(work, 2.2)
  }

  const app = folder ? appById(folder) : undefined
  return (
    <section ref={section} id="world" aria-label="Ankita Desktop" className="world">
      <div data-desk-stage className="desk-stage">
        <DesktopHome open={open} onExplore={explore} ready={ready} hello={ready && hello} onPoint={() => setHello(false)} />
      </div>
      <Dialog.Root open={!!app} onOpenChange={(on) => !on && close()}>
        <Dialog.Portal>{app && <FolderWindow app={app} close={close} onClosed={refocus} />}</Dialog.Portal>
      </Dialog.Root>
      {jar && <JarOverlay entry="lore" spot={loreFolder} onClosed={() => setJar(false)} takeFocus={refocus} />}
      {playing && <Playground close={close} onClosed={refocus} />}
      {away && createPortal(
        <button type="button" className="desktop-return" onClick={comeBack}>
          <span aria-hidden>←</span> Back to my desktop
        </button>,
        document.body,
      )}
    </section>
  )
}

/** A folder, floating over the page in the About book's frame. */
function FolderWindow({ app, close, onClosed }: { app: DesktopApp; close: () => void; onClosed: () => void }) {
  useLayer(true, close)
  usePageLock()
  const closer = <Dialog.Close className="book-close" aria-label={`Close ${app.title}`}>×</Dialog.Close>
  return (
    <>
      <div className="book-backdrop folder-backdrop" data-testid="desktop-book-blur" aria-hidden />
      <Dialog.Content
        className="book-frame folder-window"
        data-window={app.id}
        data-testid={`${app.id}-cutout`}
        aria-describedby={undefined}
        onOpenAutoFocus={(e) => {
          e.preventDefault()
          ;(e.currentTarget as HTMLElement | null)?.focus({ preventScroll: true })
        }}
        onCloseAutoFocus={(e) => {
          e.preventDefault()
          onClosed()
        }}
      >
        <Dialog.Title className="sr-only">{app.title}</Dialog.Title>
        {app.id === 'about' ? (
          <>
            {closer}
            <div className="book-window" data-lenis-prevent><AboutBook /></div>
          </>
        ) : <FolderContent id={app.id} close={closer} />}
      </Dialog.Content>
    </>
  )
}
