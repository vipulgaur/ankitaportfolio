// DOM overlay, bottom-left: the featured project's title rolls up letter by
// letter through a mask, and the mono subtitle scrambles in. Re-runs whenever
// the featured project changes.
import { useRef } from 'react'
import gsap from 'gsap'
import { SplitText } from 'gsap/SplitText'
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin'
import { useGSAP } from '@gsap/react'
import { useActiveProject } from './store'
import type { HeroProject } from './types'

gsap.registerPlugin(SplitText, ScrambleTextPlugin, useGSAP)

export function ProjectTitle({ projects }: { projects: HeroProject[] }) {
  const active = useActiveProject()
  const project = projects[active]
  const root = useRef<HTMLDivElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const sub = useRef<HTMLParagraphElement>(null)

  useGSAP(
    () => {
      const split = SplitText.create(title.current, { type: 'chars', mask: 'chars' })
      gsap.from(split.chars, { yPercent: 115, duration: 0.9, ease: 'expo.out', stagger: 0.022 })
      gsap.fromTo(
        sub.current,
        { opacity: 0 },
        {
          opacity: 1,
          duration: 1,
          scrambleText: { text: project.subtitle, chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&', speed: 0.7 },
        },
      )
      return () => split.revert()
    },
    { dependencies: [active], scope: root, revertOnUpdate: true },
  )

  return (
    <div
      ref={root}
      aria-live="polite"
      className="pointer-events-none absolute bottom-[8vh] left-[4vw] z-10 max-w-[40ch] text-white"
    >
      {/* key: a fresh element per project, so SplitText's revert never writes the
          previous title's letters back over React's new text. */}
      <div key={active}>
        <h2 ref={title} className="font-serif text-[clamp(2rem,4.2vw,4.5rem)] leading-none tracking-tight">
          <span aria-hidden className="mr-3 opacity-70">
            ↳
          </span>
          {project.title}
        </h2>
        <p ref={sub} className="mt-3 font-mono text-[11px] uppercase tracking-[0.12em] text-white/70">
          {project.subtitle}
        </p>
      </div>
    </div>
  )
}
