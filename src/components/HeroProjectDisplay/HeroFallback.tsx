// Shown when the visitor prefers reduced motion or the device has no WebGL2.
// Same content and the same dark room, no motion.
import type { ReactNode } from 'react'
import type { HeroProject } from './types'

function Card({ project, children }: { project: HeroProject; children: ReactNode }) {
  const look = 'group block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-aqua-deep'
  return project.href ? (
    <a href={project.href} target="_blank" rel="noreferrer" className={look}>{children}<span className="sr-only">(opens in a new tab)</span></a>
  ) : (
    <button type="button" onClick={project.onOpen} className={look}>{children}</button>
  )
}

export function HeroFallback({ projects, id, children }: { projects: HeroProject[]; id?: string; children?: ReactNode }) {
  return (
    <section id={id} aria-label="Selected projects" className="relative bg-[#d6efeb] px-[4vw] pb-[10vh] pt-[22vh] text-ink">
      {children}
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-6">
        {projects.map((p) => (
          <li key={p.title}>
            <Card project={p}>
              <div
                className="aspect-[4/5] overflow-hidden rounded-2xl border"
                style={{ borderColor: p.accent, boxShadow: '0 18px 40px rgba(13,80,76,0.18)' }}
              >
                <img src={p.image} alt="" className="h-full w-full object-cover" loading="lazy" />
              </div>
              <h3 className="mt-3 font-serif text-2xl">{p.title}</h3>
              <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink/60">{p.subtitle}</p>
            </Card>
          </li>
        ))}
      </ul>
    </section>
  )
}
