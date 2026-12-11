// Stage 01 of the bag: Ankita herself, as a die-cut photo sticker with
// hand-drawn doodles around her, asking the visitor in. Clicking her (or the
// question) pops her away and the bag drops in its place.
import { useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'

const PHOTO = '/media/about/ankita-sticker.webp'

/**
 * Doodles drawn around the photo, a content creator's kit, in a box 20% bigger
 * than it (photo at 10..110 x 10..118): a camera viewfinder framing her, a
 * phone mid-reel, a like and a comment popping up, a play button, a hashtag.
 */
type Doodle = { d: string; color: string; width?: number; delay: number; turn?: [number, number, number] }
const INK = '#1d1b17'
const DOODLES: Doodle[] = [
  // the viewfinder's corners, as if she's on camera
  { d: 'M4.5 17 C4.3 12, 4 8, 5 5.5 C8 4.3, 12 4.5, 17 4.3', color: INK, width: 1.2, delay: 0.4 },
  { d: 'M103 4.3 C108 4.5, 112 4.3, 115 5.5 C116 8, 115.7 12, 115.5 17', color: INK, width: 1.2, delay: 0.45 },
  { d: 'M4.5 111.7 C4.3 116.7, 4 120.7, 5 123.2 C8 124.4, 12 124.2, 17 124.4', color: INK, width: 1.2, delay: 0.5 },
  { d: 'M103 124.4 C108 124.2, 112 124.4, 115 123.2 C116 120.7, 115.7 116.7, 115.5 111.7', color: INK, width: 1.2, delay: 0.55 },
  // a phone, mid-reel
  { d: 'M95 11 H103 A2 2 0 0 1 105 13 V28 A2 2 0 0 1 103 30 H95 A2 2 0 0 1 93 28 V13 A2 2 0 0 1 95 11 Z M97.5 13.3 H100.5', color: '#0d6b68', delay: 0.8, turn: [12, 99, 20] },
  { d: 'M97.6 17.4 L101.6 20 L97.6 22.6 Z', color: '#e8775a', width: 1.1, delay: 1.0, turn: [12, 99, 20] },
  // a comment popping up
  { d: 'M4 35 H15 A2.5 2.5 0 0 1 17.5 37.5 V42.5 A2.5 2.5 0 0 1 15 45 H13 L14.5 48.5 L9.5 45 H4 A2.5 2.5 0 0 1 1.5 42.5 V37.5 A2.5 2.5 0 0 1 4 35 Z', color: '#0d6b68', delay: 0.95 },
  { d: 'M6 40 h0.01 M9.5 40 h0.01 M13 40 h0.01', color: '#0d6b68', width: 1.9, delay: 1.15 },
  // and a like
  { d: 'M98 50 H112 A2.5 2.5 0 0 1 114.5 52.5 V58.5 A2.5 2.5 0 0 1 112 61 H102 L98.5 64.5 V61 H98 A2.5 2.5 0 0 1 95.5 58.5 V52.5 A2.5 2.5 0 0 1 98 50 Z', color: '#e8775a', width: 1.1, delay: 1.1 },
  { d: 'M101.5 54.3 C101.5 52.8, 99.3 52.5, 99.3 54.3 C99.3 55.7, 101.5 57, 101.5 58 C101.5 57, 103.7 55.7, 103.7 54.3 C103.7 52.5, 101.5 52.8, 101.5 54.3 Z M106 54 H111 M106 57 H109.5', color: '#e8775a', width: 1.1, delay: 1.3 },
  // a play button
  { d: 'M3 69 A6 6 0 1 0 15 69 A6 6 0 1 0 3 69 Z M7.6 66.3 L11.8 69 L7.6 71.7 Z', color: '#3cc4bf', delay: 1.25 },
  // a hashtag
  { d: 'M109.2 80 L107.6 90.5 M113.2 80 L111.6 90.5 M106 83.4 H115.8 M105.4 87 H115.2', color: '#e0b400', width: 1.3, delay: 1.4 },
  // motion squiggles on the left
  { d: 'M1 92 C 4 90, 6 94, 9 92 C 12 90, 14 94, 17 92', color: '#3cc4bf', delay: 1.5 },
  { d: 'M2 98 C 5 96, 7 100, 10 98', color: '#3cc4bf', delay: 1.6 },
]

export function HelloAnkita({ onOpen, portrait }: { onOpen: () => void; portrait: boolean }) {
  const reduce = useReducedMotion()
  const [popping, setPopping] = useState(false)

  const open = () => {
    if (popping) return
    if (reduce) return onOpen()
    setPopping(true)
    // swell, then vanish as the confetti bursts and the bag drops
    window.setTimeout(onOpen, 140)
  }

  const draw = (delay: number) => (reduce ? { pathLength: 1 } : { pathLength: 1, transition: { delay, duration: 0.6, ease: 'easeInOut' as const } })

  return (
    <motion.div
      className={
        portrait
          ? 'absolute inset-x-0 top-[33%] bottom-[6%] z-20 flex flex-col items-center gap-10'
          : 'absolute left-[36%] right-[3vw] top-[17%] bottom-[12%] z-20 flex items-center gap-[3vw]'
      }
      initial={{ opacity: 1 }}
      animate={popping ? { opacity: 0, transition: { delay: 0.12, duration: 0.12 } } : { opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.15 } }}
    >
      <motion.button
        type="button"
        onClick={open}
        aria-label="Wanna know more about Ankita? Open her bag"
        className={`group relative shrink-0 rounded-[32px] outline-none focus-visible:ring-4 focus-visible:ring-aqua-deep/60 ${portrait ? 'h-[58%]' : 'h-full max-h-[540px]'}`}
        style={{ aspectRatio: '900 / 965' }}
        initial={reduce ? false : { y: 60, scale: 0.6, rotate: -8, opacity: 0 }}
        whileInView={{ y: 0, scale: 1, rotate: -2, opacity: 1 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ type: 'spring', stiffness: 160, damping: 14 }}
        whileHover={reduce ? undefined : { rotate: 1.5, scale: 1.04 }}
        whileTap={reduce ? undefined : { scale: 0.96 }}
        {...(popping && { animate: { scale: 1.18, rotate: 0, transition: { duration: 0.12 } } })}
      >
        {/* a soft lemon glow behind her */}
        <span aria-hidden className="absolute inset-[8%] -z-10 rounded-full bg-lemon/50 blur-3xl transition-opacity duration-500 group-hover:opacity-90" />
        <motion.img
          src={PHOTO}
          alt="Ankita, smiling, chin on her hand"
          draggable={false}
          className="h-full w-full select-none object-contain drop-shadow-[0_24px_30px_rgba(13,80,76,0.28)]"
          animate={reduce ? undefined : { y: [0, -8, 0] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
        />
        <svg aria-hidden viewBox="0 0 120 128.7" className="pointer-events-none absolute -inset-[10%] h-[120%] w-[120%] overflow-visible" fill="none" strokeLinecap="round" strokeLinejoin="round">
          {DOODLES.map((p, i) => (
            <g key={i} transform={p.turn ? `rotate(${p.turn.join(' ')})` : undefined}>
              <motion.path d={p.d} stroke={p.color} strokeWidth={p.width ?? 1.4} initial={{ pathLength: reduce ? 1 : 0 }} whileInView={draw(p.delay)} viewport={{ once: true }} />
            </g>
          ))}
          {/* recording */}
          <motion.g initial={{ opacity: reduce ? 1 : 0 }} whileInView={{ opacity: 1, transition: { delay: reduce ? 0 : 0.65 } }} viewport={{ once: true }}>
            <motion.circle cx="10.4" cy="10.6" r="1.7" fill="#e5484d" animate={reduce ? undefined : { opacity: [1, 1, 0.15, 0.15] }} transition={{ duration: 1.2, repeat: Infinity, times: [0, 0.5, 0.55, 1] }} />
            <text x="13.4" y="12.2" fill={INK} className="font-mono" fontSize="4.4" fontWeight="600" letterSpacing="0.4">
              REC
            </text>
          </motion.g>
        </svg>
      </motion.button>

      {/* the question, as real type so it stays sharp */}
      <motion.div
        className={portrait ? 'px-6 text-center' : 'max-w-[min(380px,28vw)]'}
        initial={reduce ? false : { opacity: 0, x: portrait ? 0 : 24, y: portrait ? 12 : 0 }}
        whileInView={{ opacity: 1, x: 0, y: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ delay: 0.35, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        <button
          type="button"
          onClick={open}
          tabIndex={-1}
          className={`font-display leading-[1.02] tracking-[-0.015em] text-ink ${portrait ? 'text-[clamp(1.7rem,7vw,2.3rem)]' : 'text-left text-[clamp(1.9rem,3.2vw,3.2rem)]'}`}
          style={{ fontVariationSettings: "'SOFT' 80, 'opsz' 144, 'wght' 520" }}
        >
          Wanna know more about <span className="relative whitespace-nowrap">
            <span aria-hidden className="absolute inset-x-[-4%] bottom-[8%] top-[45%] -z-10 -rotate-1 rounded-sm bg-lemon" />
            Ankita?
          </span>
        </button>
        <div className={`mt-3 flex items-center gap-2 text-aqua-deep ${portrait ? 'justify-center' : ''}`}>
          {!portrait && (
            <svg aria-hidden viewBox="0 0 80 40" className="h-9 w-[72px] shrink-0 -scale-x-100" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <motion.path d="M4 30 C 22 36, 44 32, 58 14 M50 12 L59 13 L60 22" initial={{ pathLength: reduce ? 1 : 0 }} whileInView={draw(1.2)} viewport={{ once: true }} />
            </svg>
          )}
          <p className="-rotate-3 font-hand text-[clamp(1.4rem,2vw,1.8rem)] leading-none">psst… click me!</p>
        </div>
      </motion.div>
    </motion.div>
  )
}
