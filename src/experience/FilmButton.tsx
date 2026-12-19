// The film's control, top right and always within reach: play the site like a
// film. (Her films are silent, so there is no sound button.) While the
// desktop's menu bar is at the top of the screen, it sits inside the menu bar.
import { useEffect, useState } from 'react'
import { PlayFilmButton } from './FilmControls'

export function FilmButton() {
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
    <div data-steps-aside className={`fixed right-[4vw] z-[70] flex flex-col items-end transition-[top,opacity] duration-300 ${inMenuBar ? 'top-[4px]' : 'top-[2.4svh]'}`}>
      <PlayFilmButton compact={inMenuBar} />
    </div>
  )
}
