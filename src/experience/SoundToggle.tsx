// The one sound button for the whole film: top right, always within reach.
// It controls both videos and any effect through the shared audio state, and
// it never restarts what is playing. While the intro plays without sound, a
// small hint offers the full experience.
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { useAudio } from './audio'
import { useExperience } from './ExperienceProvider'
import { PlayFilmButton } from './FilmControls'

function SpeakerIcon({ muted, playing }: { muted: boolean; playing: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M4 9.5h3.2L11.5 6v12l-4.3-3.5H4z" fill="currentColor" fillOpacity="0.14" />
      {muted ? (
        <>
          <path d="M15.5 9.5l5 5" />
          <path d="M20.5 9.5l-5 5" />
        </>
      ) : (
        <>
          {/* sound waves breathe while something is actually playing */}
          <motion.path
            d="M15 9.2a4 4 0 0 1 0 5.6"
            animate={playing ? { opacity: [0.45, 1, 0.45] } : { opacity: 1 }}
            transition={playing ? { duration: 1.1, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.2 }}
          />
          <motion.path
            d="M17.8 6.6a7.6 7.6 0 0 1 0 10.8"
            animate={playing ? { opacity: [0.25, 0.9, 0.25] } : { opacity: 0.9 }}
            transition={playing ? { duration: 1.1, delay: 0.18, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.2 }}
          />
        </>
      )}
    </svg>
  )
}

export function SoundToggle() {
  const audio = useAudio()
  const { phase } = useExperience()
  const muted = audio.effectiveMuted

  // offer sound while her film plays silently, then step aside
  const introPlaying = phase === 'ankita-hero'
  const [hintDone, setHintDone] = useState(false)
  useEffect(() => {
    if (!introPlaying || !muted) return
    const id = setTimeout(() => setHintDone(true), 6500)
    return () => clearTimeout(id)
  }, [introPlaying, muted])
  const hint = introPlaying && muted && !hintDone

  // while the desktop's menu bar is at the top of the screen (and the project
  // ring hasn't slid over it), sit inside the menu bar
  const [inMenuBar, setInMenuBar] = useState(false)
  useEffect(() => {
    let raf = 0
    const check = () => {
      raf = 0
      const world = document.getElementById('world')?.getBoundingClientRect()
      const work = document.getElementById('work')?.getBoundingClientRect()
      const atTop = !!world && world.top <= 4 && world.bottom > 40
      const covered = !!work && work.top <= 40
      setInMenuBar(atTop && !covered)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check)
    }
    check()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <div className={`fixed right-[4vw] z-[70] flex flex-col items-end transition-[top] duration-300 ${inMenuBar ? 'top-[4px]' : 'top-[2.4svh]'}`}>
      <div className="flex items-center gap-2">
      {/* the film's own controls: play the site, and its sound */}
      <PlayFilmButton compact={inMenuBar} />
      <motion.button
        type="button"
        onClick={audio.toggle}
        aria-pressed={!muted}
        aria-label={muted ? 'Turn sound on' : 'Turn sound off'}
        title={muted ? 'Sound on' : 'Sound off'}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.9 }}
        transition={{ type: 'spring', stiffness: 520, damping: 26 }}
        className={`grid place-items-center transition-[width,height,background-color] duration-300 ${inMenuBar ? 'h-7 w-7' : 'h-[38px] w-[38px]'} rounded-full bg-cream/95 text-aqua-deep shadow-[0_6px_18px_rgba(13,107,104,0.16)] ring-1 ring-aqua-deep/10 hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aqua-deep`}
      >
        <SpeakerIcon muted={muted} playing={audio.playing} />
      </motion.button>
      </div>
      <AnimatePresence>
        {hint && (
          <motion.button
            type="button"
            onClick={audio.toggle}
            tabIndex={-1}
            aria-hidden
            initial={{ opacity: 0, y: -6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, transition: { duration: 0.25 } }}
            transition={{ delay: 0.8, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="relative mt-2.5 rounded-full bg-aqua-deep px-3.5 py-1.5 font-sans text-[12px] font-medium text-cream shadow-[0_8px_22px_rgba(13,107,104,0.28)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aqua-deep"
          >
            <span aria-hidden className="absolute -top-1 right-[13px] h-2.5 w-2.5 rotate-45 rounded-[2px] bg-aqua-deep" />
            <motion.span
              aria-hidden
              className="mr-1.5 inline-block"
              animate={{ y: [0, -2, 0] }}
              transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
            >
              ♪
            </motion.span>
            Sound on for the full experience
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  )
}
