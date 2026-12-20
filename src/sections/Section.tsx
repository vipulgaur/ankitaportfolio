// The opening every section below the project ring shares. Titles are set exactly as
// Ankita capitalises them: no chapter numbers, no all-caps.
import type { ReactNode } from 'react'

export function SectionHead({ title, titleId, children }: { title: string; titleId: string; children?: ReactNode }) {
  return (
    <header>
      <h2 id={titleId} className="font-display text-[clamp(2.2rem,4.6vw,4.4rem)] leading-[0.98] tracking-[-0.015em] text-balance" style={{ fontVariationSettings: "'SOFT' 80, 'opsz' 144" }}>
        {title}
      </h2>
      {children}
    </header>
  )
}
