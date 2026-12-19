// Shared pieces of Ankita Desktop, used both full-size (AnkitaDesktop) and as
// the tiny preview mapped onto the laptop screen inside the hero video.
import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import type { AppIcon, DesktopApp } from './desktopApps'

const TINTS = {
  aqua: { back: '#2ea8a4', front: '#3cc4bf', glyph: '#fbf7ea' },
  lemon: { back: '#e3cd2e', front: '#f7e34b', glyph: '#1d1b17' },
  cream: { back: '#e6dcc0', front: '#f4ecd6', glyph: '#0d6b68' },
  ink: { back: '#0a4f4d', front: '#0d6b68', glyph: '#f7e34b' },
}

const GLYPHS: Record<AppIcon, string> = {
  person: 'M50 44a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm-14 20c0-8 6-13 14-13s14 5 14 13',
  bulb: 'M50 26c-8 0-13 6-13 12 0 5 3 8 5 10v5h16v-5c2-2 5-5 5-10 0-6-5-12-13-12Zm-6 32h12',
  star: 'M50 26l4.5 10.5L66 38l-8.5 7.5L60 57l-10-6-10 6 2.5-11.5L34 38l11.5-1.5Z',
  phone: 'M42 24h16a3 3 0 0 1 3 3v34a3 3 0 0 1-3 3H42a3 3 0 0 1-3-3V27a3 3 0 0 1 3-3Zm6 34h4',
  mic: 'M50 24a6 6 0 0 0-6 6v12a6 6 0 0 0 12 0V30a6 6 0 0 0-6-6Zm-11 17a11 11 0 0 0 22 0M50 52v9m-6 0h12',
  chat: 'M32 30h36v20H46l-8 7v-7h-6Z',
  heart: 'M50 59C40 52 35 46 35 38a7.5 7.5 0 0 1 15-2 7.5 7.5 0 0 1 15 2c0 8-5 14-15 21Z',
  page: 'M38 24h16l9 9v28H38Zm16 0v9h9M44 42h13M44 49h13',
  globe: 'M50 25a18 18 0 1 0 0 36 18 18 0 0 0 0-36Zm-18 18h36M50 25c-6 5-8 11-8 18s2 13 8 18c6-5 8-11 8-18s-2-13-8-18Z',
  camera: 'M33 33h8l4-5h10l4 5h8v24H33Zm17 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16Z',
  jar: 'M41 25h18v5H41Zm2 5c0 4-6 4-6 10v16a4 4 0 0 0 4 4h18a4 4 0 0 0 4-4V40c0-6-6-6-6-10M44 45h12v7H44Z',
}

export function FolderIcon({ app, size = 72 }: { app: DesktopApp; size?: number }) {
  const t = TINTS[app.tint]
  return (
    <svg viewBox="0 0 100 84" width={size} height={(size * 84) / 100} aria-hidden className="drop-shadow-[0_6px_10px_rgba(13,70,68,0.18)]">
      <path d="M6 14a6 6 0 0 1 6-6h24l8 8h44a6 6 0 0 1 6 6v8H6Z" fill={t.back} />
      <rect x="6" y="20" width="88" height="58" rx="7" fill={t.front} />
      {GLYPHS[app.icon] && (
        <path
          d={GLYPHS[app.icon]}
          transform="translate(0 6)"
          fill="none"
          stroke={t.glyph}
          strokeWidth="3.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  )
}

/** Pointer parallax: each layer marked data-depth drifts against the pointer by that many px. */
function usePointerParallax(root: React.RefObject<HTMLDivElement | null>, enabled: boolean) {
  useEffect(() => {
    const el = root.current
    if (!enabled || !el) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(pointer: fine)').matches) return
    const layers = [...el.querySelectorAll<HTMLElement>('[data-depth]')].map((l) => ({
      depth: Number(l.dataset.depth),
      x: gsap.quickTo(l, 'x', { duration: 1.2, ease: 'power3.out' }),
      y: gsap.quickTo(l, 'y', { duration: 1.2, ease: 'power3.out' }),
    }))
    const onMove = (e: PointerEvent) => {
      const nx = e.clientX / innerWidth - 0.5
      const ny = e.clientY / innerHeight - 0.5
      layers.forEach((l) => {
        l.x(-nx * l.depth)
        l.y(-ny * l.depth)
      })
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      // back to rest, where it matches the laptop screen's copy
      layers.forEach((l) => {
        l.x(0)
        l.y(0)
      })
    }
  }, [root, enabled])
}

/** Cream-to-aqua wallpaper with a lemon glow and a few hand-drawn marks. */
export function DesktopWallpaper({ parallax = false }: { parallax?: boolean }) {
  const root = useRef<HTMLDivElement>(null)
  usePointerParallax(root, parallax)
  return (
    <div ref={root} aria-hidden className="absolute inset-0 overflow-hidden bg-[linear-gradient(135deg,#fbf7ea_0%,#eaf3ea_45%,#bfe8e3_100%)]">
      <div data-depth="46" className="absolute -right-[8%] -top-[18%] aspect-square w-[46%] rounded-full bg-[radial-gradient(closest-side,rgba(247,227,75,0.55),transparent)]" />
      <div data-depth="30" className="absolute -bottom-[30%] -left-[10%] aspect-square w-[55%] rounded-full bg-[radial-gradient(closest-side,rgba(60,196,191,0.35),transparent)]" />
      <svg data-depth="18" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" className="absolute -inset-[3%] h-[106%] w-[106%] opacity-60" fill="none">
        <path d="M120 820c60-40 120-40 180 0s120 40 180 0" stroke="#0d6b68" strokeWidth="3" strokeLinecap="round" />
        <path d="M1450 600l9 22 22 9-22 9-9 22-9-22-22-9 22-9Z" fill="#f7e34b" />
        <path d="M1250 860a40 40 0 1 0 80 0 40 40 0 1 0-80 0" stroke="#3cc4bf" strokeWidth="3" strokeDasharray="6 10" />
      </svg>
    </div>
  )
}

function useClock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30_000)
    return () => window.clearInterval(id)
  }, [])
  return now
}

export function DesktopMenuBar({ compact = false, children }: { compact?: boolean; children?: React.ReactNode }) {
  const now = useClock()
  return (
    <div
      className={`relative z-10 flex items-center justify-between bg-cream/80 text-ink ${compact ? 'h-[44px] px-6 text-[22px]' : 'h-9 px-4 text-[13px]'}`}
    >
      <div className="flex items-center gap-5">
        <span className="flex items-center gap-2 font-display font-semibold">
          <span className="inline-block size-[0.7em] rounded-full bg-lemon ring-2 ring-aqua-deep/60" />
          ankita
        </span>
        {children}
      </div>
      <span className={`tabular-nums text-ink/70 ${compact ? '' : 'mr-[170px] max-sm:hidden'}`}>
        {now.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })}{' '}
        {now.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}
      </span>
    </div>
  )
}
