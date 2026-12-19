// The opening every section below the project ring shares: chapter line, then title.
import type { ReactNode } from 'react'

export function SectionHead({ kicker, title, titleId, children }: { kicker: string; title: string; titleId: string; children?: ReactNode }) {
  return (
    <header>
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] opacity-85">{kicker}</p>
      <h2 id={titleId} className="mt-3 font-display text-[clamp(2rem,4.2vw,4rem)] uppercase leading-[0.95] tracking-[-0.01em] text-balance" style={{ fontVariationSettings: "'SOFT' 80, 'opsz' 144" }}>
        {title}
      </h2>
      {children}
    </header>
  )
}
