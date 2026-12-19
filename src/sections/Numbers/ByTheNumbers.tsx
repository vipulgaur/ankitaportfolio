// Chapter 06: six figures, exactly as Ankita gave them. They count up once as the
// row arrives; assistive tech and reduced motion get the final figures straight away.
import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { METRICS, NUMBERS_TITLE } from '../../content/site'
import { SectionHead } from '../Section'

gsap.registerPlugin(ScrollTrigger, useGSAP)

export function ByTheNumbers() {
  const root = useRef<HTMLElement>(null)
  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      const counters = gsap.utils.toArray<HTMLElement>('[data-count]', root.current)
      ScrollTrigger.create({
        trigger: root.current!.querySelector('ul'),
        start: 'top 85%',
        once: true,
        onEnter: () =>
          counters.forEach((el, i) => {
            const goal = Number(el.dataset.count)
            const n = { v: goal * 0.4 }
            gsap.to(n, { v: goal, duration: 1.1, delay: i * 0.06, ease: 'power3.out', onUpdate: () => void (el.textContent = String(Math.round(n.v))) })
          }),
      })
    },
    { scope: root },
  )
  return (
    <section ref={root} id="numbers" tabIndex={-1} aria-labelledby="numbers-title" className="bg-cream px-[4vw] py-[clamp(64px,11vh,120px)] text-ink outline-none">
      <SectionHead kicker="06 · By the numbers" title={NUMBERS_TITLE} titleId="numbers-title" />
      <ul className="mt-[clamp(28px,5vh,52px)] grid grid-cols-2 gap-x-5 gap-y-9 border-t border-ink/15 pt-7 md:grid-cols-3 xl:grid-cols-6">
        {METRICS.map((m) => (
          <li key={m.label} className="min-w-0">
            <p className="font-display text-[clamp(2.6rem,4.6vw,4.4rem)] leading-none tabular-nums text-aqua-deep" style={{ fontVariationSettings: "'wght' 560, 'SOFT' 60, 'opsz' 144" }}>
              <span className="sr-only">{m.value}{m.suffix}</span>
              <span aria-hidden><span data-count={m.value}>{m.value}</span>{m.suffix}</span>
            </p>
            <p className="mt-3 text-[16px] font-medium leading-tight">{m.label}</p>
            <p className="mt-1.5 text-[14px] leading-snug text-ink/70">{m.detail}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
