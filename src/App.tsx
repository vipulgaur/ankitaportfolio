import { useEffect } from 'react'
import { useSmoothScroll, smoothScrollTo } from './lib/useSmoothScroll'
import { goToSection } from './lib/goTo'
import { ExperienceProvider, useExperience } from './experience/ExperienceProvider'
import { FilmButton } from './experience/FilmButton'
import { FilmTimeline } from './experience/FilmControls'
import { Hero } from './sections/Hero/Hero'
import { AnkitaDesktop } from './sections/Desktop/AnkitaDesktop'
import { openDesktopApp } from './sections/Desktop/desktopApps'
import { SelectedWork } from './sections/Work/SelectedWork'
import { ByTheNumbers } from './sections/Numbers/ByTheNumbers'
import { BehindTheFrames } from './sections/Photos/BehindTheFrames'
import { IdeaWall } from './sections/Ideas/IdeaWall'
import { InMyBag } from './sections/Bag/InMyBag'
import { WorkWithAnkita } from './sections/Contact/WorkWithAnkita'
import { Closing } from './sections/Closing/Closing'
import { Logo } from './components/Logo'
import { ProjectLayer } from './sections/Projects/ProjectLayer'
import { loadDeckReader } from './sections/Projects/deckPages'
import { loadPhotoViewer } from './sections/Photos/loadPhotoViewer'
import { prefetchWhenIdle } from './lib/whenIdle'

/** Site navigation: a section of the page, or a folder opened right where you are. */
const NAV: { label: string; app: string }[] = [
  { label: 'Work', app: 'work' },
  { label: 'About', app: 'about' },
  { label: 'Playground', app: 'playground' },
]

function go(app: string) {
  if (app === 'work') {
    const work = document.getElementById('work')
    if (work) smoothScrollTo(work, 2.8)
    return
  }
  if (app === 'contact') return goToSection('contact')
  openDesktopApp(app)
}

function SiteHeader() {
  return (
    <header className="pointer-events-none absolute inset-x-0 top-0 z-50 flex items-center justify-between px-[4vw] pt-[2.4svh]">
      <a
        href="#top"
        aria-label="Ankita Pahwa, back to the top"
        className="pointer-events-auto grid min-h-11 min-w-11 place-items-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-aqua-deep"
        onClick={(e) => {
          e.preventDefault()
          smoothScrollTo(0)
        }}
      >
        {/* straight on the picture: a thin light edge keeps her teal off the aqua wall */}
        <Logo label="" className="block h-10 w-auto drop-shadow-[0_0_1.5px_rgba(251,247,234,0.75)] sm:h-12" />
      </a>
      {/* room on the right for the play button */}
      <nav aria-label="Main" className="pointer-events-auto mr-[52px]">
        <ul className="flex items-center gap-1 rounded-full bg-cream/90 p-1 text-[13px] font-medium text-ink shadow-[0_6px_20px_rgba(29,27,23,0.08)]">
          {NAV.map((n) => (
            <li key={n.label} className="max-sm:hidden">
              <button type="button" onClick={() => go(n.app)} className="rounded-full px-3 py-1.5 hover:bg-ink/5 focus-visible:outline-2 focus-visible:outline-aqua-deep">
                {n.label}
              </button>
            </li>
          ))}
          <li>
            <button
              type="button"
              onClick={() => go('contact')}
              className="rounded-full bg-ink px-3.5 py-1.5 text-cream hover:bg-aqua-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aqua-deep"
            >
              Let’s talk
            </button>
          </li>
        </ul>
      </nav>
    </header>
  )
}

function Site() {
  const { phase, setPhase } = useExperience()

  // once her film has played (or been skipped), the readers for decks and photos are
  // fetched in a quiet moment, so the first one opened needn't wait for its code
  const heroDone = phase !== 'ankita-hero'
  useEffect(() => {
    if (heroDone) return prefetchWhenIdle(loadDeckReader, loadPhotoViewer)
  }, [heroDone])

  // Chapter 04: the visitor has reached Ankita Desktop
  useEffect(() => {
    const desk = document.querySelector('[data-desk-stage]')
    if (!desk) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setPhase('portfolio'), { threshold: 0.5 })
    io.observe(desk)
    return () => io.disconnect()
  }, [setPhase])

  return (
    <div id="top" className="relative">
      <SiteHeader />
      <FilmButton />
      <FilmTimeline />
      <main>
        <Hero />
        {/* the aqua room the desktop sinks into as the project ring rises */}
        <div className="bg-[#d6efeb]">
          <AnkitaDesktop />
          <SelectedWork />
        </div>
        <ByTheNumbers />
        <BehindTheFrames />
        <IdeaWall />
        <InMyBag />
        <WorkWithAnkita />
      </main>
      <Closing />
      <ProjectLayer />
    </div>
  )
}

export default function App() {
  useSmoothScroll()
  return (
    <ExperienceProvider>
      <Site />
    </ExperienceProvider>
  )
}
