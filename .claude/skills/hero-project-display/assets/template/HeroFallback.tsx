// Shown when the visitor prefers reduced motion or the device has no WebGL2.
// Same content, same dark mood, zero motion.
import type { HeroProject } from './types'

export function HeroFallback({ projects }: { projects: HeroProject[] }) {
  return (
    <section aria-label="Selected projects" className="bg-[#030306] px-[4vw] py-[10vh] text-white">
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-6">
        {projects.map((p) => (
          <li key={p.title}>
            <a href={p.href} className="group block">
              <div
                className="aspect-[4/5] overflow-hidden rounded-2xl border"
                style={{ borderColor: p.accent, boxShadow: `0 0 24px ${p.accent}55` }}
              >
                <img src={p.image} alt="" className="h-full w-full object-cover" loading="lazy" />
              </div>
              <h3 className="mt-3 font-serif text-2xl">{p.title}</h3>
              <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-white/60">{p.subtitle}</p>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
